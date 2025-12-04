// frontend/src/components/LeadDetail.jsx
import React, { useState } from "react";
import { api } from "../api.js";
import StatusBadge from "./StatusBadge.jsx";

const allowedTransitions = {
  New: ["Contacted", "Lost"],
  Contacted: ["Qualified", "Lost", "Unresponsive"],
  Qualified: ["Won", "Lost"],
  Unresponsive: ["Contacted", "Lost"],
  Won: [],
  Lost: []
};

export default function LeadDetail({ lead, onChange, onRefresh }) {
  const [note, setNote] = useState("");

  async function rescore() {
    await api.scoreLead(lead._id);
    await onRefresh();
  }

  async function move(to) {
    await api.transition(lead._id, to, note || `status -> ${to}`);
    setNote("");
    await onRefresh();
  }

  async function scheduleNext(hours) {
    const when = new Date(Date.now() + hours * 3600 * 1000).toISOString();
    await api.scheduleFollowup(lead._id, when);
    await onRefresh();
  }

  return (
    <div style={{ border: "1px solid #eee", padding: 16, borderRadius: 10, marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h3 style={{ marginTop: 0 }}>{lead.name}</h3>
        <StatusBadge status={lead.status} />
      </div>

      <div style={{ fontSize: 14, color: "#555", marginBottom: 8 }}>
        <div>Email: {lead.email}</div>
        <div>Company: {lead.company || "—"}</div>
        <div>Source: {lead.source} · Industry: {lead.industry || "—"}</div>
        <div>Budget: ₹{lead.budget?.toLocaleString?.() ?? lead.budget}</div>
        <div>Urgency: {lead.needUrgency}</div>
        <div>Score: <strong>{lead.score}</strong> <button onClick={rescore} style={{ marginLeft: 8 }}>Re-score</button></div>
        <div>
          Next Follow-Up:{" "}
          {lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toLocaleString() : "—"}
          {" "}
          <button onClick={() => scheduleNext(1)} style={{ marginLeft: 8 }}>+1h</button>
          <button onClick={() => scheduleNext(24)} style={{ marginLeft: 8 }}>+24h</button>
        </div>
        <div>Attempts: {lead.followUpCount}</div>
      </div>

      <div style={{ margin: "12px 0" }}>
        <label style={{ display: "block", fontSize: 12, color: "#555" }}>Add note</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ddd" }}
        />
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(allowedTransitions[lead.status] || []).map((t) => (
          <button
            key={t}
            onClick={() => move(t)}
            style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #333", cursor: "pointer" }}
          >
            Move to {t}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 16 }}>
        <h4 style={{ marginBottom: 6 }}>Follow-up Log</h4>
        <div style={{ border: "1px solid #eee", borderRadius: 10, overflow: "hidden" }}>
          {lead.followUps?.length ? (
            lead.followUps
              .slice()
              .reverse()
              .map((f, i) => (
                <div key={i} style={{ padding: 10, borderTop: "1px solid #f3f3f3", fontSize: 13 }}>
                  <div>
                    Attempt {f.attempt} via {f.channel} — {f.outcome} —{" "}
                    {new Date(f.sentAt).toLocaleString()}
                  </div>
                  <div style={{ color: "#555" }}>{f.message}</div>
                </div>
              ))
          ) : (
            <div style={{ padding: 10, color: "#666" }}>No follow-ups yet.</div>
          )}
        </div>

        <h4 style={{ margin: "16px 0 6px" }}>Notes</h4>
        <ul>
          {(lead.notes || []).map((n, idx) => (
            <li key={idx} style={{ fontSize: 13 }}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
