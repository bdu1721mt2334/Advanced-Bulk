import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import Footer from "../components/Footer";

const Dashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [stats, setStats] = useState({ total: 0, single: 0, bulk: 0 });

  useEffect(() => {
    if (user?.email) {
      fetch(`http://localhost:5000/dashboard/${user.email}`)
        .then((r) => r.json())
        .then((data) => setStats(data))
        .catch(() => {});
    }
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">

      <div className="w-64 bg-white shadow-2xl p-6 hidden md:block border-r">
        <h2 className="text-2xl font-bold text-[#7fb6a4] mb-8">Bulk Mailer</h2>

        <div className="bg-[#eef6f3] p-3 rounded-xl text-sm text-gray-700 mb-6">
          Logged in as:
          <span className="font-semibold block mt-1 text-[#4f8f7a]">
            {user?.email}
          </span>
        </div>

        <ul className="space-y-4 text-gray-700 font-medium">
          <li>
            <Link
              to="/dashboard"
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-[#e6f2ee] text-[#4f8f7a]"
            >
              <img src="https://img.icons8.com/fluency/24/dashboard-layout.png" alt="Dashboard" />
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/compose" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#e6f2ee] transition">
              <img src="https://img.icons8.com/fluency/24/new-post.png" alt="Compose" />
              Compose Mail
            </Link>
          </li>
          <li>
            <Link to="/templates" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#e6f2ee] transition">
              <img src="https://img.icons8.com/fluency/24/document.png" alt="Templates" />
              Templates
            </Link>
          </li>
          <li>
            <Link to="/bulk-send" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#e6f2ee] transition">
              <img src="https://img.icons8.com/fluency/24/send-mass-email.png" alt="Bulk Send" />
              Bulk Send
            </Link>
          </li>
          <li>
            <Link to="/history" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#e6f2ee] transition">
              <img src="https://img.icons8.com/fluency/24/time-machine.png" alt="History" />
              History
            </Link>
          </li>
        </ul>
      </div>

      <div className="flex-1 p-6">

        <div className="bg-white p-4 shadow-md rounded-xl mb-6 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
          <div className="text-gray-600 font-medium hidden md:block">{user?.email}</div>
          <button
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full shadow transition"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
            <img src="https://img.icons8.com/fluency/48/email-open.png" alt="Total mails" className="mb-3" />
            <h3 className="text-gray-600 font-semibold">Total Mails Sent</h3>
            <p className="text-4xl font-bold text-[#7fb6a4] mt-2">{stats.total}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
            <img src="https://img.icons8.com/fluency/48/new-post.png" alt="Single mails" className="mb-3" />
            <h3 className="text-gray-600 font-semibold">Single Mails Sent</h3>
            <p className="text-4xl font-bold text-[#7fb6a4] mt-2">{stats.single}</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
            <img src="https://img.icons8.com/fluency/48/send-mass-email.png" alt="Bulk mails" className="mb-3" />
            <h3 className="text-gray-600 font-semibold">Bulk Mails Sent</h3>
            <p className="text-4xl font-bold text-[#7fb6a4] mt-2">{stats.bulk}</p>
          </div>

        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Recent Activity</h2>
          <div className="bg-white p-6 rounded-2xl shadow-md">
            <ul className="space-y-3 text-gray-700">
              <li className="border-b pb-2">Mail sent to {stats.bulk} bulk campaigns</li>
              <li className="border-b pb-2">{stats.single} single mails sent</li>
              <li className="border-b pb-2">Total {stats.total} mails delivered</li>
              <li>History available in History tab</li>
            </ul>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default Dashboard;