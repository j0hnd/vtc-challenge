import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../api";

export default function Layout({ user, setUser, children }) {
  const nav = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } catch (_) {
      // ignore
    }
    setUser(null);
    nav("/login");
  }

  return (
    <div style={{ maxWidth: 900, margin: "24px auto", padding: 16, fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <strong>VTC Notes</strong>
          <nav style={{ display: "flex", gap: 10 }}>
            <Link to="/notes">Notes</Link>
            {!user && <Link to="/login">Login</Link>}
            {!user && <Link to="/register">Register</Link>}
          </nav>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {user ? (
            <>
              <span style={{ fontSize: 13, opacity: 0.8 }}>
                {user.email} {user.isVerified ? "" : "(unverified)"}
              </span>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <span style={{ fontSize: 13, opacity: 0.8 }}>Not logged in</span>
          )}
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}