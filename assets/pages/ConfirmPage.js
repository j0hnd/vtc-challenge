import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { confirmToken } from "../api"; // <-- must exist now

export default function ConfirmPage() {
  const { token } = useParams();
  const [msg, setMsg] = useState("Confirming...");
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        await confirmToken(token);
        setMsg("Account confirmed. You can now log in.");
      } catch (e) {
        setErr(e.message || "Confirmation failed.");
      }
    })();
  }, [token]);

  return (
    <div>
      <h1>Confirm account</h1>
      {err ? <div className="error">{err}</div> : <div className="success">{msg}</div>}
      <Link to="/login">Go to login</Link>
    </div>
  );
}