import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const History = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [openedMail, setOpenedMail] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      navigate("/login");
      return;
    }
    fetchHistory(user.email);
  }, [navigate]);

  const fetchHistory = async (email) => {
    try {
      const res = await fetch(`http://localhost:5000/history/${email}`);
      const data = await res.json();
      setHistory(data);
      setLoading(false);
    } catch {
      alert("Failed to load history");
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(
    (m) => filter === "ALL" || (m.type || "SINGLE") === filter
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading history...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <div className="max-w-5xl mx-auto bg-white mt-8 p-6 rounded-xl shadow">

        <div className="flex gap-4 mb-6">
          {["ALL", "SINGLE", "BULK"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded ${
                filter === f ? "bg-[#7fb6a4] text-white" : "bg-gray-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {filteredHistory.length === 0 && (
          <p className="text-gray-500">No mails found</p>
        )}

        {filteredHistory.map((mail) => (
          <div
            key={mail._id}
            className="flex justify-between items-center border p-4 mb-3 rounded bg-gray-50 cursor-pointer"
            onClick={() => setOpenedMail(mail)}
          >
            <div>
              <p className="font-semibold">Mail sent to {mail.to}</p>
              <p className="text-sm text-gray-500">{mail.subject}</p>
              <p className="text-xs text-gray-400">
                {new Date(mail.createdAt).toLocaleString()}
              </p>
            </div>
            <span
              className={`px-3 py-1 text-xs rounded-full ${
                mail.type === "BULK"
                  ? "bg-purple-100 text-purple-600"
                  : "bg-green-100 text-green-600"
              }`}
            >
              {mail.type}
            </span>
          </div>
        ))}

        {openedMail && (
          <div className="mt-6 border p-4 rounded bg-white">
            <h3 className="font-bold mb-2">{openedMail.subject}</h3>
            <p className="text-sm text-gray-500 mb-2">To: {openedMail.to}</p>
            <p className="whitespace-pre-line text-sm">{openedMail.body}</p>
            <button
              onClick={() => setOpenedMail(null)}
              className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
            >
              Close
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default History;