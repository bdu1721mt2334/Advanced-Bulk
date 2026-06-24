import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cron from "node-cron";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bulkmail")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

const MailSchema = new mongoose.Schema({
  to: String,
  subject: String,
  body: String,
  type: { type: String, default: "SINGLE" },
  userEmail: String,
  status: { type: String, default: "sent" },
  createdAt: { type: Date, default: Date.now },
});

const Mail = mongoose.model("Mail", MailSchema);

const ScheduledSchema = new mongoose.Schema({
  to: String,
  subject: String,
  body: String,
  token: String,
  userEmail: String,
  scheduleTime: Date,
  sent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const ScheduledMail = mongoose.model("ScheduledMail", ScheduledSchema);


const convertToHtml = (text) => {
  return `
    <div style="font-family: Arial, sans-serif; font-size: 15px; line-height: 1.8; color: #222;">
      ${text
        .split("\n")
        .map((line) =>
          line.trim() === ""
            ? "<br>"
            : `<p style="margin: 0 0 6px 0;">${line}</p>`
        )
        .join("")}
    </div>
  `;
};


const sendGmail = async (to, subject, body, token) => {
  const htmlBody = convertToHtml(body);

  const message = [
    `To: ${to}`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=utf-8",
    `Subject: ${subject}`,
    "",
    htmlBody,
  ].join("\n");

  const encodedMessage = Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const response = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: encodedMessage }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  return response.json();
};


app.post("/send-mail", async (req, res) => {
  const { to, subject, body, token, userEmail } = req.body;

  if (!to || !subject || !body || !token) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    await sendGmail(to, subject, body, token);

    await Mail.create({
      to,
      subject,
      body,
      type: "SINGLE",
      userEmail,
      status: "sent",
    });

    console.log(`✅ Mail sent to ${to}`);
    res.json({ success: true, message: `Mail sent to ${to}` });
  } catch (err) {
    console.log("❌ Mail Error:", err.message);
    res.status(500).json({ error: "Mail failed", details: err.message });
  }
});


app.post("/send-bulk", async (req, res) => {
  const { emails, subject, body, token, userEmail } = req.body;

  if (!emails || !emails.length || !subject || !body || !token) {
    return res.status(400).json({ error: "Missing fields" });
  }

  res.json({ success: true, message: `Sending to ${emails.length} emails...` });

  const batchSize = 10;
  const failed = [];
  const passed = [];

  for (let i = 0; i < emails.length; i += batchSize) {
    const batch = emails.slice(i, i + batchSize);

    await Promise.all(
      batch.map(async (email) => {
        try {
          await sendGmail(email, subject, body, token);
          passed.push(email);
          console.log(`✅ Bulk sent to ${email}`);
        } catch (err) {
          failed.push(email);
          console.log(`❌ Failed: ${email} — ${err.message}`);
        }
      })
    );

    await new Promise((r) => setTimeout(r, 500));
  }

  await Mail.create({
    to: emails.join(", "),
    subject,
    body,
    type: "BULK",
    userEmail,
    status: failed.length === 0 ? "sent" : "partial",
  });

  console.log(`📊 Bulk done — Sent: ${passed.length}, Failed: ${failed.length}`);
  if (failed.length > 0) {
    console.log("! Failed emails:", failed);
  }
});


app.post("/schedule-mail", async (req, res) => {
  const { to, subject, body, token, userEmail, scheduleTime } = req.body;

  if (!to || !subject || !body || !token || !scheduleTime) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    await ScheduledMail.create({
      to,
      subject,
      body,
      token,
      userEmail,
      scheduleTime: new Date(scheduleTime),
    });

    console.log(`⏰ Mail scheduled for ${scheduleTime} → ${to}`);
    res.json({ success: true, message: "Mail scheduled!" });
  } catch (err) {
    res.status(500).json({ error: "Schedule failed", details: err.message });
  }
});


cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();
    const pending = await ScheduledMail.find({
      sent: false,
      scheduleTime: { $lte: now },
    });

    if (pending.length === 0) return;

    console.log(`⏰ Cron: ${pending.length} scheduled mail(s) found`);

    for (const mail of pending) {
      try {
        await sendGmail(mail.to, mail.subject, mail.body, mail.token);

        mail.sent = true;
        await mail.save();

        await Mail.create({
          to: mail.to,
          subject: mail.subject,
          body: mail.body,
          type: "SINGLE",
          userEmail: mail.userEmail,
          status: "sent",
        });

        console.log(`✅ Scheduled mail sent to ${mail.to}`);
      } catch (err) {
        console.log(`❌ Scheduled mail failed: ${mail.to} — ${err.message}`);
      }
    }
  } catch (err) {
    console.log("Cron error:", err.message);
  }
});


app.get("/history/:email", async (req, res) => {
  try {
    const mails = await Mail.find({ userEmail: req.params.email })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(mails);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
});


app.get("/dashboard/:email", async (req, res) => {
  try {
    const email = req.params.email;
    const total = await Mail.countDocuments({ userEmail: email });
    const single = await Mail.countDocuments({ type: "SINGLE", userEmail: email });
    const bulk = await Mail.countDocuments({ type: "BULK", userEmail: email });
    res.json({ total, single, bulk });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});


app.get("/", (req, res) => {
  res.json({ status: "🚀 Server running!", time: new Date() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`⏰ Cron scheduler active — checks every 1 minute`);
});