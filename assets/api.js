export function apiFetch(path, { method = "GET", body, headers } = {}) {
  return fetch(path, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json", // ✅ IMPORTANT
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).then(async (res) => {
    const text = await res.text();

    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text; // could still be HTML if server ignores Accept
    }

    if (!res.ok) {
      // ✅ hard stop for unauth
      if (res.status === 401) {
        const err = new Error("Unauthorized");
        err.status = 401;
        err.data = data;
        throw err;
      }

      const msg =
        (data && typeof data === "object" && (data.error || data.message)) ||
        (typeof data === "string" ? data : null) ||
        `Request failed (${res.status})`;

      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  });
}

export function getMe() {
  return apiFetch("/api/me");
}

export function register(email, password) {
  return apiFetch("/api/register", {
    method: "POST",
    body: { email, password },
  });
}

export function login(email, password) {
  return apiFetch("/api/login", {
    method: "POST",
    body: { email, password },
  });
}

export function logout() {
  return apiFetch("/api/logout", { method: "POST" });
}

export function listNotes({ q = "", status = "", category = "" } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (category) params.set("category", category);

  const qs = params.toString();
  return apiFetch(`/api/notes${qs ? `?${qs}` : ""}`);
}

export function createNote({ title, content, category, status }) {
  return apiFetch("/api/notes", {
    method: "POST",
    body: { title, content, category, status },
  });
}

export function confirmToken(token) {
  return apiFetch(`/api/confirm/${encodeURIComponent(token)}`, { method: "POST" });
}