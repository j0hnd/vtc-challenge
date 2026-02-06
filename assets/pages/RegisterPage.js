import React, { useState } from "react";
import { register } from "../api";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setOk(false);

    try {
      await register(email, password);
      setOk(true);
    } catch (err) {
      setError(err.message || "Register failed");
    }
  }

  return (
    <div>
      <h2>Register</h2>

      {ok && (
        <div style={{ padding: 12, background: "#eaffea", border: "1px solid #b7e3b7", marginBottom: 12 }}>
          Registered! Check <code>var/emails/</code> for the confirmation link, then click it (or open <code>/confirm/&lt;token&gt;</code>).
        </div>
      )}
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
          Password (min 6 chars)
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={6} style={{ width: "100%" }} />
        </label>

        <button type="submit">Create account</button>
      </form>
    </div>
  );
}