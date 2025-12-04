// frontend/src/api.js
const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function http(path, opts = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const api = {
  createLead: (payload) => http(`/leads`, { method: "POST", body: JSON.stringify(payload) }),
  listLeads: ({ q, status } = {}) =>
    http(`/leads${q || status ? `?${new URLSearchParams({ q, status })}` : ""}`),
  getLead: (id) => http(`/leads/${id}`),
  scoreLead: (id) => http(`/leads/${id}/score`, { method: "POST" }),
  transition: (id, to, note) =>
    http(`/leads/${id}/transition`, {
      method: "POST",
      body: JSON.stringify({ to, note })
    }),
  scheduleFollowup: (id, when) =>
    http(`/leads/${id}/followup/schedule`, { method: "POST", body: JSON.stringify({ when }) })
};
