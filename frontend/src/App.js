import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ComposeMail from "./pages/ComposeMail";
import Templates from "./pages/Templates";
import BulkSend from "./pages/BulkSend";
import ProtectedRoute from "./ProtectedRoute";
import History from "./pages/History";

function AppWrapper() {
  const navigate = useNavigate();

  useEffect(() => {
    const hash = window.location.hash;

    if (hash.includes("access_token")) {
      const params = new URLSearchParams(hash.substring(1));

      const accessToken = params.get("access_token");

      fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          const userData = {
            email: data.email,
            token: accessToken,
          };

          localStorage.setItem("user", JSON.stringify(userData));

          window.location.hash = "";

          navigate("/dashboard");
        });
    }
  }, [navigate]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      <Routes>
        <Route path="/" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/compose" element={<ComposeMail />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/bulk-send" element={<BulkSend />} />
          <Route path="/history" element={<History />} />
        </Route>
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppWrapper />
    </BrowserRouter>
  );
}

export default App;