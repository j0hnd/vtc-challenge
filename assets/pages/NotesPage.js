import React, { useEffect, useMemo, useState } from "react";
import { createNote, listNotes } from "../api";
import { useNavigate } from "react-router-dom";

const STATUSES = ["new", "todo", "done"];

function safeErrorMessage(err, fallback) {
  const msg = (err && err.message) ? String(err.message) : "";
  // If server returned an HTML error page, don't render it
  if (msg.includes("<!DOCTYPE") || msg.includes("<html") || msg.includes("<body")) {
    return fallback;
  }
  return msg || fallback;
}

export default function NotesPage() {
  const navigate = useNavigate();

  // filters
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");

  // data
  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // create form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newStatus, setNewStatus] = useState("new");
  const [createError, setCreateError] = useState("");

  const queryState = useMemo(() => ({ q, status, category }), [q, status, category]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await listNotes(queryState);
      setNotes(data?.notes || []);
      setCategories((data?.filters && data.filters.categories) || []);
    } catch (err) {
      if (err && err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(safeErrorMessage(err, "Failed to load notes"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSearch(e) {
    e.preventDefault();
    await load();
  }

  async function onCreate(e) {
    e.preventDefault();
    setCreateError("");

    try {
      await createNote({
        title,
        content,
        category: newCategory,
        status: newStatus,
      });

      setTitle("");
      setContent("");
      setNewCategory("");
      setNewStatus("new");
      await load();
    } catch (err) {
      if (err && err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setCreateError(safeErrorMessage(err, "Create failed"));
    }
  }

  return (
    <div>
      <h2>Notes</h2>

      <section style={{ padding: 12, border: "1px solid #ddd", borderRadius: 8, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Create note</h3>

        {createError && (
          <div style={{ padding: 10, background: "#ffecec", border: "1px solid #f0b2b2", marginBottom: 10 }}>
            {createError}
          </div>
        )}

        <form onSubmit={onCreate} style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 220px 140px" }}>
            <label>
              Title
              <input value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: "100%" }} />
            </label>

            <label>
              Category
              <input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} required style={{ width: "100%" }} />
            </label>

            <label>
              Status
              <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} style={{ width: "100%" }}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Content
            <textarea value={content} onChange={(e) => setContent(e.target.value)} required rows={4} style={{ width: "100%" }} />
          </label>

          <div>
            <button type="submit">Add note</button>
          </div>
        </form>
      </section>

      <section style={{ padding: 12, border: "1px solid #ddd", borderRadius: 8, marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Search & filters</h3>

        <form onSubmit={onSearch} style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 200px 240px 140px" }}>
            <label>
              Search (title/content)
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="e.g. ramen, UPS, todo…"
                style={{ width: "100%" }}
              />
            </label>

            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: "100%" }}>
                <option value="">All</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: "100%" }}>
                <option value="">All</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <div style={{ display: "flex", alignItems: "end" }}>
              <button type="submit" style={{ width: "100%" }}>
                Apply
              </button>
            </div>
          </div>
        </form>
      </section>

      {loading && <p>Loading…</p>}
      {error && (
        <div style={{ padding: 12, background: "#ffecec", border: "1px solid #f0b2b2", marginBottom: 12 }}>
          {error}
        </div>
      )}

      <section style={{ display: "grid", gap: 10 }}>
        {notes.map((n) => (
          <article key={n.id} style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <strong>{n.title}</strong>
              <span style={{ fontSize: 12, opacity: 0.7 }}>
                {n.category} • {n.status}
              </span>
            </div>
            <p style={{ marginBottom: 0, whiteSpace: "pre-wrap" }}>{n.content}</p>
          </article>
        ))}
        {!loading && !error && notes.length === 0 && <p>No notes found.</p>}
      </section>
    </div>
  );
}