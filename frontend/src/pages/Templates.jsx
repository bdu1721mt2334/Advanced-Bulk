import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { toast } from "react-toastify";

const defaultTemplates = [
  {
    id: 1,
    name: "Leave for Fever",
    subject: "Requesting Medical Leave",
    body: "Dear Sir/Madam,\n\nI am writing to inform you that I am currently suffering from fever and related health issues. Due to my medical condition, I am unable to attend work/school for the next few days.\n\nI have consulted a doctor who has advised me to take proper rest and medication in order to recover completely. Therefore, I kindly request you to grant me leave for the mentioned period.\n\nI will ensure that all pending tasks are completed once I return.\n\nThank you for your understanding and support.\n\nRegards,\n[Your Name]",
  },
  {
    id: 2,
    name: "Leave for Marriage",
    subject: "Leave Request for Marriage",
    body: "Dear Sir/Madam,\n\nI would like to inform you that there is a marriage function in my family, and my presence is required to participate in the ceremonies and preparations.\n\nDue to this personal commitment, I kindly request you to grant me leave for the specified dates. I will make sure that all my responsibilities and pending work are managed before my leave.\n\nThank you for your support and understanding.\n\nRegards,\n[Your Name]",
  },
  {
    id: 3,
    name: "Job Application",
    subject: "Application for Job Position",
    body: "Dear Hiring Manager,\n\nI am writing to express my interest in applying for the job position at your esteemed organization. I believe that my academic background, technical skills, and enthusiasm make me a suitable candidate for this role.\n\nI am eager to contribute to your organization while gaining valuable experience and professional growth. Kindly find my resume attached for your consideration.\n\nI would appreciate the opportunity to discuss my application further.\n\nThank you for your time and consideration.\n\nRegards,\n[Your Name]",
  },
  {
    id: 4,
    name: "Internship Request",
    subject: "Application for Internship",
    body: "Dear Sir/Madam,\n\nI am writing to apply for an internship opportunity at your organization. As a student, I am eager to gain practical experience and enhance my technical and professional skills by working in a real-world environment.\n\nI am confident that this internship will help me grow both personally and professionally. I am highly motivated and ready to learn under your guidance.\n\nKindly let me know the further procedure.\n\nThank you for your time and consideration.\n\nRegards,\n[Your Name]",
  },
  {
    id: 5,
    name: "Project Submission",
    subject: "Submission of Project",
    body: "Dear Sir/Madam,\n\nAs per the instructions provided, I am submitting my project for your review and evaluation. I have completed all the required components and ensured that the project meets the given guidelines.\n\nKindly review the attached files and let me know if any modifications or improvements are required.\n\nThank you for your continuous support and guidance throughout the project.\n\nRegards,\n[Your Name]",
  },
  {
    id: 6,
    name: "Meeting Request",
    subject: "Request for Meeting",
    body: "Dear Sir/Madam,\n\nI would like to request a meeting at your convenience to discuss the matter in detail. I believe that a brief discussion will help in clarifying important points and moving forward effectively.\n\nKindly let me know your availability so that we can schedule the meeting accordingly.\n\nThank you for your time.\n\nRegards,\n[Your Name]",
  },
  {
    id: 7,
    name: "Apology Mail",
    subject: "Apology for Inconvenience",
    body: "Dear Sir/Madam,\n\nI sincerely apologize for the inconvenience caused due to my recent mistake. I take full responsibility for the situation and assure you that I will take necessary precautions to avoid such issues in the future.\n\nThank you for your patience and understanding.\n\nRegards,\n[Your Name]",
  },
  {
    id: 8,
    name: "Follow-up Mail",
    subject: "Follow-up on Previous Email",
    body: "Dear Sir/Madam,\n\nI hope you are doing well. This email is a gentle follow-up regarding my previous message. I would appreciate it if you could review it and provide your response at your earliest convenience.\n\nThank you for your time and attention.\n\nRegards,\n[Your Name]",
  },
];

const Templates = () => {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newBody, setNewBody] = useState("");

  const [customTemplates, setCustomTemplates] = useState(
    JSON.parse(localStorage.getItem("customTemplates")) || []
  );

  const [lastDeleted, setLastDeleted] = useState(null);

  const selectTemplate = (temp) => {
    setSelectedTemplate(temp);
    setSubject(temp.subject);
    setBody(temp.body);
  };

  const sendMail = (e) => {
    e.preventDefault();
    if (!to || !subject || !body) return toast.error("Fill all fields");

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?.token) return toast.error("Login again - token missing");

    toast.success("Sending mail ~--->");

    fetch("http://localhost:5000/send-mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to,
        subject,
        body,
        token: user.token,
        userEmail: user.email,
      }),
    });

    setTo("");
    setSubject("");
    setBody("");
    setSelectedTemplate(null);
  };

  const saveTemplate = () => {
    if (!newName || !newSubject || !newBody) return toast.error("Fill all fields");

    const newTemplate = {
      id: Date.now(),
      name: newName,
      subject: newSubject,
      body: newBody,
    };

    const updated = [newTemplate, ...customTemplates];
    setCustomTemplates(updated);
    localStorage.setItem("customTemplates", JSON.stringify(updated));

    setNewName("");
    setNewSubject("");
    setNewBody("");
    setShowForm(false);
    toast.success("Template added Successfully...");
  };

  const deleteTemplate = (id) => {
    const deleted = customTemplates.find((t) => t.id === id);
    setLastDeleted(deleted);
    const updated = customTemplates.filter((t) => t.id !== id);
    setCustomTemplates(updated);
    localStorage.setItem("customTemplates", JSON.stringify(updated));
    toast.info("Template deleted...!");
  };

  const undoDelete = () => {
    if (!lastDeleted) return;
    const updated = [lastDeleted, ...customTemplates];
    setCustomTemplates(updated);
    localStorage.setItem("customTemplates", JSON.stringify(updated));
    setLastDeleted(null);
    toast.success("Restored...");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 md:grid-cols-4 gap-6">

        <div className="bg-white rounded-2xl shadow-lg p-5">
          <h2 className="text-lg font-bold mb-4">Templates</h2>

          <button
            onClick={() => setShowForm(true)}
            className="w-full mb-3 bg-[#7fb6a4] text-white py-2 rounded"
          >
            + Create Template
          </button>

          {lastDeleted && (
            <button
              onClick={undoDelete}
              className="w-full mb-3 bg-yellow-400 text-black py-2 rounded"
            >
              Undo Delete
            </button>
          )}

          {[...defaultTemplates, ...customTemplates].map((temp) => (
            <div
              key={temp.id}
              className="flex justify-between items-center p-3 border mb-2 rounded hover:bg-gray-50"
            >
              <span
                onClick={() => selectTemplate(temp)}
                className="cursor-pointer"
              >
                {temp.name}
              </span>
              {customTemplates.some((t) => t.id === temp.id) && (
                <button
                  onClick={() => deleteTemplate(temp.id)}
                  className="text-red-500 text-sm"
                >
                  !
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-5">
          <h2 className="text-lg font-bold mb-3">Template Details</h2>
          {selectedTemplate ? (
            <>
              <p className="font-semibold">Subject</p>
              <div className="bg-gray-50 p-3 rounded mb-3">
                {selectedTemplate.subject}
              </div>
              <p className="font-semibold">Message</p>
              <div className="bg-gray-50 p-3 rounded whitespace-pre-line">
                {selectedTemplate.body}
              </div>
            </>
          ) : (
            <p>Select a template</p>
          )}
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-bold mb-4">Edit & Send Email</h2>

          <form onSubmit={sendMail} className="space-y-4">
            <input
              type="email"
              placeholder="recipient@gmail.com"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-full p-3 border rounded"
            />
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full p-3 border rounded"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full p-3 border rounded h-40"
            />
            <button className="w-full bg-[#7fb6a4] text-white py-3 rounded">
              Send Email
            </button>
          </form>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setShowForm(false)}
          ></div>
          <div className="relative bg-white w-[90%] max-w-md p-6 rounded-2xl shadow-xl z-10">
            <h2 className="text-xl font-bold mb-4 text-center">
              Create Template
            </h2>
            <input
              placeholder="Template Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full p-3 border rounded mb-3"
            />
            <input
              placeholder="Subject"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="w-full p-3 border rounded mb-3"
            />
            <textarea
              placeholder="Message"
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              className="w-full p-3 border rounded mb-4 h-32"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="w-1/2 bg-gray-300 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveTemplate}
                className="w-1/2 bg-green-500 text-white py-2 rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Templates;