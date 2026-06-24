import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const defaultTemplates = [
  {
    id: 1,
    name: "Promotion Offer",
    subject: "Exclusive Offer Just for You",
    body: `Dear {{name}},

We are pleased to bring you an exclusive limited-time offer.

Offer Details:
- Flat {{discount}}% discount
- Valid Till: {{expiry_date}}

Visit:
{{link}}

Thank you for choosing us.

Regards,
{{company_name}}
{{support_email}}`
  },

  {
    id: 2,
    name: "Product Launch",
    subject: "Introducing Our New Product {{product_name}}",
    body: `Dear {{name}},

We are excited to announce our latest product {{product_name}}.

Key Features:
- {{feature1}}
- {{feature2}}
- {{feature3}}

Learn more:
{{link}}

Regards,
{{company_name}}`
  },

  {
    id: 3,
    name: "Monthly Newsletter",
    subject: "{{month}} Updates from {{company_name}}",
    body: `Dear {{name}},

Here are our latest updates:

- {{news1}}
- {{news2}}
- {{news3}}

Read more:
{{link}}

Regards,
{{company_name}}`
  },

  {
    id: 4,
    name: "Event Invitation",
    subject: "Invitation for {{event_name}}",
    body: `Dear {{name}},

You are invited to attend:

Event: {{event_name}}
Location: {{location}}
Time: {{time}}

Confirm here:
{{link}}

Regards,
{{company_name}}`
  },

  {
    id: 5,
    name: "Festival Greetings",
    subject: "Warm Wishes for {{festival_name}}",
    body: `Dear {{name}},

Wishing you and your family happiness and prosperity on {{festival_name}}.

Best Wishes,
{{company_name}}`
  },

  {
    id: 6,
    name: "Feedback Request",
    subject: "We Value Your Feedback",
    body: `Dear {{name}},

We would appreciate your feedback.

Share your feedback here:
{{link}}

Thank you.

Regards,
{{company_name}}`
  },

  {
    id: 7,
    name: "Payment Reminder",
    subject: "Payment Reminder Invoice {{invoice_id}}",
    body: `Dear {{name}},

This is a reminder regarding your pending payment.

Invoice ID: {{invoice_id}}
Due Date: {{due_date}}
Amount: {{amount}}

Payment Link:
{{payment_link}}

Regards,
{{company_name}}`
  },

  {
    id: 8,
    name: "Welcome Email",
    subject: "Welcome to {{company_name}}",
    body: `Dear {{name}},

Welcome to our platform.

Get started here:
{{link}}

We are happy to have you with us.

Regards,
{{company_name}}`
  },

  {
    id: 9,
    name: "Survey Request",
    subject: "Participate in Our Survey",
    body: `Dear {{name}},

Please take a moment to complete our survey.

Survey Link:
{{link}}

Thank you.

Regards,
{{company_name}}`
  },

  {
    id: 10,
    name: "Special Announcement",
    subject: "Important Announcement",
    body: `Dear {{name}},

We would like to inform you:

{{announcement}}

More Details:
{{link}}

Regards,
{{company_name}}`
  },

  {
    id: 11,
    name: "Account Verification",
    subject: "Verify Your Account",
    body: `Dear {{name}},

Please verify your account using the link below:

{{verification_link}}

Regards,
{{company_name}}`
  },

  {
    id: 12,
    name: "Password Reset",
    subject: "Reset Your Password",
    body: `Dear {{name}},

You requested a password reset.

Reset Link:
{{reset_link}}

If not requested, ignore this email.

Regards,
{{company_name}}`
  },

  {
    id: 13,
    name: "Order Confirmation",
    subject: "Order Confirmation {{order_id}}",
    body: `Dear {{name}},

Your order has been confirmed.

Order ID: {{order_id}}
Amount: {{amount}}

Track Order:
{{tracking_link}}

Thank you.

Regards,
{{company_name}}`
  },

  {
    id: 14,
    name: "Shipping Update",
    subject: "Shipping Update for Your Order",
    body: `Dear {{name}},

Your order has been shipped.

Tracking ID:
{{tracking_id}}

Track Here:
{{tracking_link}}

Regards,
{{company_name}}`
  },

  {
    id: 15,
    name: "Re-engagement Email",
    subject: "We Miss You",
    body: `Dear {{name}},

It has been a while since we connected.

Special Offer:
{{offer}}

Visit:
{{link}}

Regards,
{{company_name}}`
  }
,
{
id:16,
name:"Job Offer Letter",
subject:"Offer Letter for {{position}}",
body:`Dear {{candidate_name}},

We are pleased to offer you the position of {{position}} at {{company_name}}.

Your joining date will be {{joining_date}}.
Annual Compensation: {{salary}}

Please find the offer details attached and confirm your acceptance.

We look forward to welcoming you to our organization.

Regards,
HR Team
{{company_name}}`
},

{
id:17,
name:"Joining Confirmation",
subject:"Confirmation of Joining Date",
body:`Dear {{candidate_name}},

Congratulations and welcome to {{company_name}}.

This is to confirm your joining date as {{joining_date}}.

Reporting Time: {{reporting_time}}
Reporting Location: {{location}}

Please carry all required documents during onboarding.

Regards,
HR Team
{{company_name}}`
},

{
id:18,
name:"Interview Invitation",
subject:"Interview Invitation for {{position}}",
body:`Dear {{candidate_name}},

We are pleased to invite you for an interview for the role of {{position}}.

Interview Date: {{date}}
Time: {{time}}
Mode: {{mode}}

Please confirm your availability.

Regards,
HR Team
{{company_name}}`
},

{
id:19,
name:"Document Submission Request",
subject:"Request for Document Submission",
body:`Dear {{candidate_name}},

Please submit the following documents for verification:

- Resume
- Educational Certificates
- ID Proof
- Passport Size Photo

Submission Deadline: {{deadline}}

Regards,
HR Team
{{company_name}}`
},

{
id:20,
name:"Employee Onboarding",
subject:"Welcome Onboard",
body:`Dear {{employee_name}},

Welcome to {{company_name}}.

We are excited to have you join our team.

Employee ID: {{employee_id}}
Department: {{department}}
Joining Date: {{joining_date}}

We wish you a successful journey with us.

Regards,
HR Team
{{company_name}}`
},

{
id:21,
name:"Internship Offer",
subject:"Internship Offer Letter",
body:`Dear {{student_name}},

We are pleased to offer you an internship as {{role}} at {{company_name}}.

Duration: {{duration}}
Start Date: {{start_date}}
Stipend: {{stipend}}

Please confirm acceptance.

Regards,
HR Team
{{company_name}}`
},

{
id:22,
name:"Probation Confirmation",
subject:"Confirmation of Employment",
body:`Dear {{employee_name}},

We are pleased to confirm successful completion of your probation period.

You are now confirmed as a permanent employee in the position of {{designation}}.

Congratulations.

Regards,
HR Team
{{company_name}}`
},

{
id:23,
name:"Meeting Invitation",
subject:"Invitation for Team Meeting",
body:`Dear {{employee_name}},

You are invited for a meeting.

Topic: {{meeting_topic}}
Date: {{date}}
Time: {{time}}

Please attend without fail.

Regards,
{{company_name}}`
},

{
id:24,
name:"Training Session Invitation",
subject:"Training Program Invitation",
body:`Dear {{employee_name}},

You are invited to attend a training session.

Training Topic: {{topic}}
Date: {{date}}
Venue: {{venue}}

Regards,
HR Team
{{company_name}}`
},

{
id:25,
name:"Appreciation Letter",
subject:"Letter of Appreciation",
body:`Dear {{employee_name}},

We appreciate your outstanding contribution towards {{project_name}}.

Your dedication and hard work are truly valued.

Congratulations and keep up the good work.

Regards,
Management
{{company_name}}`
}

  
];

const BulkSend = () => {
  const [contacts, setContacts] = useState([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [listening, setListening] = useState(false);
  const [emailCount, setEmailCount] = useState(0);
  const [logs, setLogs] = useState([]);
  const [sending, setSending] = useState(false);
  const [timeTaken, setTimeTaken] = useState(0);

  const user = JSON.parse(localStorage.getItem("user"));

  const generateSubject = (text) => {
    const t = text.toLowerCase();

    // Promotional / Sales
    if (t.includes("offer") || t.includes("discount") || t.includes("sale") || t.includes("deal"))
      return "Exclusive Offer Just for You!";
    if (t.includes("promo") || t.includes("coupon") || t.includes("voucher"))
      return "Special Promotion — Limited Time Only!";
    if (t.includes("free") || t.includes("gift") || t.includes("giveaway"))
      return "You Have a Free Gift Waiting!";

    // Product / Launch
    if (t.includes("launch") || t.includes("new product") || t.includes("introducing"))
      return "Introducing Our Brand New Product!";
    if (t.includes("update") || t.includes("upgrade") || t.includes("version"))
      return "Important Product Update";
    if (t.includes("feature") || t.includes("release"))
      return "Exciting New Features Released!";

    // Event
    if (t.includes("event") || t.includes("invite") || t.includes("invitation"))
      return "You're Invited to Our Exclusive Event!";
    if (t.includes("webinar") || t.includes("seminar") || t.includes("workshop"))
      return "Join Us for an Upcoming Webinar!";
    if (t.includes("conference") || t.includes("meetup"))
      return "Join Our Conference — Register Now!";

    // Newsletter / Announcement
    if (t.includes("newsletter") || t.includes("weekly") || t.includes("monthly"))
      return "Your Monthly Newsletter is Here!";
    if (t.includes("news") || t.includes("announcement"))
      return "Important Announcement from Us";
    if (t.includes("blog") || t.includes("article") || t.includes("post"))
      return "Check Out Our Latest Blog Post!";

    // Follow-up / Reminder
    if (t.includes("follow up") || t.includes("follow-up") || t.includes("checking in"))
      return "Follow-up on Our Previous Discussion";
    if (t.includes("remind") || t.includes("reminder") || t.includes("don't forget"))
      return "Friendly Reminder from Us";
    if (t.includes("last chance") || t.includes("expir") || t.includes("deadline"))
      return "Last Chance — Don't Miss Out!";

    // Customer / Feedback
    if (t.includes("feedback") || t.includes("review") || t.includes("rating"))
      return "We'd Love Your Feedback!";
    if (t.includes("survey") || t.includes("opinion") || t.includes("thoughts"))
      return "Share Your Thoughts with Us";
    if (t.includes("satisfaction") || t.includes("experience"))
      return "How Was Your Experience?";

    // Thank You / Welcome
    if (t.includes("thank") || t.includes("appreciate") || t.includes("grateful"))
      return "Thank You for Your Support!";
    if (t.includes("welcome") || t.includes("onboard") || t.includes("joining"))
      return "Welcome Aboard!";
    if (t.includes("congratu") || t.includes("well done") || t.includes("achiev"))
      return "Congratulations!";

    // Business / Partnership
    if (t.includes("partner") || t.includes("collaborat") || t.includes("together"))
      return "Exciting Partnership Opportunity";
    if (t.includes("proposal") || t.includes("quote") || t.includes("bid"))
      return "Our Proposal for You";
    if (t.includes("contract") || t.includes("agreement") || t.includes("terms"))
      return "Important: Contract Details Inside";

    // Payment / Invoice
    if (t.includes("invoice") || t.includes("bill") || t.includes("payment due"))
      return "Invoice / Payment Due";
    if (t.includes("receipt") || t.includes("paid") || t.includes("transaction"))
      return "Payment Confirmation";
    if (t.includes("refund") || t.includes("return") || t.includes("money back"))
      return "Regarding Your Refund";

    // Support / Help
    if (t.includes("support") || t.includes("help") || t.includes("assist"))
      return "We're Here to Help You";
    if (t.includes("complaint") || t.includes("issue") || t.includes("problem"))
      return "Regarding Your Concern";
    if (t.includes("resolv") || t.includes("fix") || t.includes("solution"))
      return "Update on Your Issue Resolution";

    // Job Joining / Career
    if (t.includes("joined") || t.includes("joining") || t.includes("new job") || t.includes("new role"))
      return "Excited to Join the Team!";
    if (t.includes("promoted") || t.includes("promotion") || t.includes("new position"))
      return "Thrilled to Share My New Role!";
    if (t.includes("started") || t.includes("first day") || t.includes("new company"))
      return "I Have Joined a New Organization!";
    if (t.includes("hired") || t.includes("selected") || t.includes("got the job"))
      return "Great News — I Got the Job!";
    if (t.includes("resign") || t.includes("quit") || t.includes("leaving"))
      return "Thank You — Moving On to a New Chapter";
    if (t.includes("internship started") || t.includes("intern joined"))
      return "Excited to Start My Internship!";

    // Promotional / Sales
    if (t.includes("offer") || t.includes("discount") || t.includes("sale") || t.includes("deal"))
      return "Exclusive Offer Just for You!";
    if (t.includes("promo") || t.includes("coupon") || t.includes("voucher"))
      return "Special Promotion — Limited Time Only!";
    if (t.includes("free") || t.includes("gift") || t.includes("giveaway"))
      return "You Have a Free Gift Waiting!";

    // Product / Launch
    if (t.includes("launch") || t.includes("new product") || t.includes("introducing"))
      return "Introducing Our Brand New Product!";
    if (t.includes("update") || t.includes("upgrade") || t.includes("version"))
      return "Important Product Update";
    if (t.includes("feature") || t.includes("release"))
      return "Exciting New Features Released!";

    // Event
    if (t.includes("event") || t.includes("invite") || t.includes("invitation"))
      return "You're Invited to Our Exclusive Event!";
    if (t.includes("webinar") || t.includes("seminar") || t.includes("workshop"))
      return "Join Us for an Upcoming Webinar!";
    if (t.includes("conference") || t.includes("meetup"))
      return "Join Our Conference — Register Now!";

    // Newsletter / Announcement
    if (t.includes("newsletter") || t.includes("weekly") || t.includes("monthly"))
      return "Your Monthly Newsletter is Here!";
    if (t.includes("news") || t.includes("announcement"))
      return "Important Announcement from Us";
    if (t.includes("blog") || t.includes("article") || t.includes("post"))
      return "Check Out Our Latest Blog Post!";

    // Follow-up / Reminder
    if (t.includes("follow up") || t.includes("follow-up") || t.includes("checking in"))
      return "Follow-up on Our Previous Discussion";
    if (t.includes("remind") || t.includes("reminder") || t.includes("don't forget"))
      return "Friendly Reminder from Us";
    if (t.includes("last chance") || t.includes("expir") || t.includes("deadline"))
      return "Last Chance — Don't Miss Out!";

    // Customer / Feedback
    if (t.includes("feedback") || t.includes("review") || t.includes("rating"))
      return "We'd Love Your Feedback!";
    if (t.includes("survey") || t.includes("opinion") || t.includes("thoughts"))
      return "Share Your Thoughts with Us";
    if (t.includes("satisfaction") || t.includes("experience"))
      return "How Was Your Experience?";

    // Thank You / Welcome
    if (t.includes("thank") || t.includes("appreciate") || t.includes("grateful"))
      return "Thank You for Your Support!";
    if (t.includes("welcome") || t.includes("onboard") || t.includes("joining"))
      return "Welcome Aboard!";
    if (t.includes("congratu") || t.includes("well done") || t.includes("achiev"))
      return "Congratulations!";

    // Business / Partnership
    if (t.includes("partner") || t.includes("collaborat") || t.includes("together"))
      return "Exciting Partnership Opportunity";
    if (t.includes("proposal") || t.includes("quote") || t.includes("bid"))
      return "Our Proposal for You";
    if (t.includes("contract") || t.includes("agreement") || t.includes("terms"))
      return "Important: Contract Details Inside";

    // Payment / Invoice
    if (t.includes("invoice") || t.includes("bill") || t.includes("payment due"))
      return "Invoice / Payment Due";
    if (t.includes("receipt") || t.includes("paid") || t.includes("transaction"))
      return "Payment Confirmation";
    if (t.includes("refund") || t.includes("return") || t.includes("money back"))
      return "Regarding Your Refund";

    // Support / Help
    if (t.includes("support") || t.includes("help") || t.includes("assist"))
      return "We're Here to Help You";
    if (t.includes("complaint") || t.includes("issue") || t.includes("problem"))
      return "Regarding Your Concern";
    if (t.includes("resolv") || t.includes("fix") || t.includes("solution"))
      return "Update on Your Issue Resolution";
    // Fallback
    const short = text.split(" ").slice(0, 6).join(" ");
    return "Regarding: " + short;
  };

  const autoFormatText = (text) => {
    text = text.trim();
    text = text
      .replace(/\bi\b/g, "I")
      .replace(/im\b/gi, "I am")
      .replace(/cant/gi, "cannot")
      .replace(/dont/gi, "do not")
      .replace(/plz/gi, "please");
    text = text.replace(/(^\w)|([.!?]\s*\w)/g, (c) => c.toUpperCase());
    if (!text.toLowerCase().includes("dear")) {
      text = "Dear Customer,\n\n" + text;
    }
    if (!/[.!?]$/.test(text)) {
      text += ".";
    }
    if (!text.toLowerCase().includes("regards")) {
      text += "\n\nThank you.\n\nRegards,\n[Your Company]";
    }
    return text;
  };

  const handleTemplateChange = (id) => {
    const t = defaultTemplates.find((x) => x.id === Number(id));
    if (!t) return;
    setSubject(t.subject);
    setBody(t.body);
  };

  const handleVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window)) {
      toast.error("Voice not supported");
      return;
    }
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const formatted = autoFormatText(transcript);
      setBody(formatted);
      const autoSub = generateSubject(transcript);
      setSubject(autoSub);
      toast.success("Voice captured & subject auto-generated! 🎤");
    };
    recognition.start();
  };

  const handleBodyChange = (e) => {
    const text = e.target.value;
    setBody(text);
    if (text.length > 20) {
      const autoSub = generateSubject(text);
      setSubject(autoSub);
    }
  };

  const handleFileImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target.result, { type: "binary" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);
      const emails = rows
        .map((r) => {
          const key = Object.keys(r).find((k) =>
            k.toLowerCase().includes("mail")
          );
          return key ? r[key] : null;
        })
        .filter(Boolean);
      setContacts(emails);
      setEmailCount(emails.length);
      toast.success(`Imported ${emails.length} emails ✅`);
    };
    reader.readAsBinaryString(file);
  };

  const removeContact = (i) => {
    const updated = contacts.filter((_, idx) => idx !== i);
    setContacts(updated);
    setEmailCount(updated.length);
  };

  const handleSendAll = async () => {
    if (!contacts.length) return toast.error("No contacts");
    if (!subject || !body) return toast.error("Fill subject & body");
    if (!user?.token) return toast.error("Login again - token missing");

    setSending(true);
    setLogs([]);
    const start = Date.now();

    try {
      await fetch("http://localhost:5000/send-bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emails: contacts,
          subject,
          body,
          token: user.token,
          userEmail: user.email,
        }),
      });

      contacts.forEach((email) => {
        setLogs((prev) => [...prev, `✅ ${email}`]);
      });

      const end = Date.now();
      setTimeTaken(((end - start) / 1000).toFixed(2));
      toast.success("Bulk send complete ");
    } catch {
      toast.error("Send failed ❌");
    }

    setSending(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <Header />
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold mb-6">Bulk Mail Sender</h1>

        <select
          className="w-full p-3 border rounded-lg mb-4"
          onChange={(e) => handleTemplateChange(e.target.value)}
        >
          <option value="">Select Template</option>
          {defaultTemplates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full p-3 border rounded-lg mb-4"
          placeholder="Subject (auto-generated when you type body)"
        />

        <textarea
          value={body}
          onChange={handleBodyChange}
          className="w-full h-40 p-3 border rounded-lg mb-4"
          placeholder="Type your message... Subject will auto-generate!"
        />

        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={handleVoiceInput}
            className={`px-4 py-2 rounded text-white ${listening ? "bg-green-600" : "bg-purple-600"
              }`}
          >
            {listening ? "Listening..." : "🎤 Voice Input"}
          </button>

          <input
            type="file"
            accept=".xlsx,.csv"
            onChange={handleFileImport}
            className="border p-2 rounded"
          />
        </div>

        {emailCount > 0 && (
          <p className="text-green-600 font-semibold mb-4">
            Total Emails: {emailCount}
          </p>
        )}

        <div className="border h-40 overflow-y-auto mb-4">
          {contacts.map((email, i) => (
            <div key={i} className="flex justify-between p-2 border-b">
              <span>{email}</span>
              <button onClick={() => removeContact(i)} className="text-red-500">
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="border h-32 overflow-y-auto mb-4 p-2 text-sm">
          {logs.map((log, i) => (
            <p key={i}>{log}</p>
          ))}
        </div>

        {timeTaken > 0 && (
          <p className="text-blue-600 mb-4">
            Sent {contacts.length} emails in {timeTaken} sec
          </p>
        )}

        <button
          onClick={handleSendAll}
          disabled={sending}
          className="w-full bg-[#7fb6a4] text-white py-3 rounded-lg font-bold hover:bg-[#6aa897]"
        >
          {sending ? "Sending..." : "Send to All"}
        </button>
      </div>
      <Footer />
    </div>
  );
};

export default BulkSend;