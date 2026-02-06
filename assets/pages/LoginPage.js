import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, getMe } from "../api";

export default function LoginPage({ setUser }) {
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
      const me = await getMe();
      setUser(me);
      nav("/notes");
    } catch (err) {
      setError(err.message || "Login failed");
    }
  }

  return (
    <div>
      <h2>Login</h2>

      {error && (
        <div style={{ padding: 12, background: "#ffecec", border: "1px solid #f0b2b2", marginBottom: 12 }}>
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 10, maxWidth: 420 }}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required style={{ width: "100%" }} />
        </label>

        <label>
          Password
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required style={{ width: "100%" }} />
        </label>

        <button type="submit">Login</button>
      </form>
    </div>
  );
}