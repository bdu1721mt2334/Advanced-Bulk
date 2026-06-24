import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { toast } from "react-toastify";

const ComposeMail = () => {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [listening, setListening] = useState(false);
  const [sendLater, setSendLater] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  const autoFormatText = (text) => {
    text = text.trim();
    text = text
      .replace(/\bi\b/g, "I")
      .replace(/im/gi, "I am")
      .replace(/cant/gi, "cannot")
      .replace(/dont/gi, "do not")
      .replace(/plz/gi, "please");
    text = text.replace(/(^\w)|([.!?]\s*\w)/g, (c) => c.toUpperCase());
    if (!text.toLowerCase().includes("dear")) {
      text = "Dear Sir/Madam,\n\n" + text;
    }
    if (!/[.!?]$/.test(text)) {
      text += ".";
    }
    if (!text.toLowerCase().includes("regards")) {
      text += "\n\nThank you.\n\nRegards,\n[Your Name]";
    }
    return text;
  };

  const generateSubject = (text) => {
    const t = text.toLowerCase();
    if (t.includes("fever") || t.includes("sick") || t.includes("medical"))
      return "Request for Medical Leave";
    if (t.includes("leave")) return "Leave Request";
    if (t.includes("job") || t.includes("apply") || t.includes("position"))
      return "Job Application";
    if (t.includes("internship") || t.includes("training"))
      return "Internship Application";
    if (t.includes("meeting") || t.includes("discuss"))
      return "Request for Meeting";
    if (t.includes("project") || t.includes("submission"))
      return "Project Submission";
    if (t.includes("update") || t.includes("status"))
      return "Project Status Update";
    if (t.includes("sorry") || t.includes("apolog"))
      return "Apology for Inconvenience";
    if (t.includes("delay") || t.includes("late"))
      return "Delay in Submission";
    if (t.includes("follow up") || t.includes("follow-up"))
      return "Follow-up on Previous Discussion";
    if (t.includes("request") || t.includes("help"))
      return "Request for Assistance";
    if (t.includes("permission") || t.includes("allow"))
      return "Request for Permission";
    if (t.includes("complaint") || t.includes("issue") || t.includes("problem"))
      return "Regarding an Issue / Complaint";
    if (t.includes("payment") || t.includes("fee") || t.includes("amount"))
      return "Regarding Payment";
    if (t.includes("thank")) return "Thank You";
    if (t.includes("remind") || t.includes("reminder")) return "Reminder";
    if (t.includes("resign") || t.includes("quit")) return "Resignation Letter";
    const short = text.split(" ").slice(0, 6).join(" ");
    return "Regarding: " + short;
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice input not supported");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const formatted = autoFormatText(transcript);
      setMessage(formatted);
      const autoSub = generateSubject(transcript);
      setSubject(autoSub);
    };
    recognition.start();
  };

  const handleSend = async () => {
    if (!to || !subject || !message) {
      return toast.error("Please fill all fields");
    }

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?.token) return toast.error("Login again - token missing");

    if (sendLater) {
      const scheduleDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
      await fetch("http://localhost:5000/schedule-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          subject,
          body: message,
          token: user.token,
          userEmail: user.email,
          scheduleTime: scheduleDateTime,
        }),
      });
      toast.success("Email scheduled ⏰");
      return;
    }

    toast.success("Sending mail... 🚀");

    fetch("http://localhost:5000/send-mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to,
        subject,
        body: message,
        token: user.token,
        userEmail: user.email,
      }),
    });

    setTo("");
    setSubject("");
    setMessage("");
    setAttachment(null);
    setSendLater(false);
    setScheduleDate("");
    setScheduleTime("");
  };

  return (
    <>
      <Header />

      <div className="max-w-4xl mx-auto bg-white shadow-xl p-8 mt-6 rounded-2xl">
        <h1 className="text-2xl font-bold mb-6">Compose Email</h1>

        <input
          type="email"
          placeholder="Recipient Email"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="w-full p-3 border-b mb-4"
        />

        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full p-3 border-b mb-4"
        />

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full p-3 border rounded-xl h-44 mb-4 whitespace-pre-line"
          placeholder="Speak or type your email..."
        />

        <button
          onClick={handleVoiceInput}
          className={`px-4 py-2 rounded mb-4 ${
            listening ? "bg-green-600 text-white" : "bg-purple-600 text-white"
          }`}
        >
          {listening ? "Listening..." : "🎤 Voice Input"}
        </button>

        <input
          type="file"
          onChange={(e) => setAttachment(e.target.files[0])}
          className="w-full mb-3"
        />

        {attachment && (
          <p className="text-sm text-green-600">Attached: {attachment.name}</p>
        )}

        <label className="flex gap-2 mb-4">
          <input
            type="checkbox"
            checked={sendLater}
            onChange={() => setSendLater(!sendLater)}
          />
          Schedule Email
        </label>

        {sendLater && (
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="border p-3 rounded"
            />
            <input
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              className="border p-3 rounded"
            />
          </div>
        )}

        <button
          onClick={handleSend}
          className="w-full bg-[#7fb6a4] text-white p-3 rounded-full font-bold hover:bg-[#6aa897]"
        >
          {sendLater ? "Schedule Email" : "Send Now"}
        </button>
      </div>

      <Footer />
    </>
  );
};

export default ComposeMail;