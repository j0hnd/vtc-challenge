import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import ConfirmPage from "./pages/ConfirmPage";
import NotesPage from "./pages/NotesPage";
import Layout from "./components/Layout";
import { getMe } from "./api";

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const me = await getMe();
        setUser(me);
      } catch {
        // not logged in
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  if (booting) {
    return <div>Loading…</div>;
  }

  return (
    <Layout user={user} setUser={setUser}>
      <Routes>
        <Route path="/" element={<Navigate to="/notes" />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/confirm/:token" element={<ConfirmPage />} />
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/notes" element={<NotesPage />} />
      </Routes>
    </Layout>
  );
}