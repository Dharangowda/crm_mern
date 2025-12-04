// frontend/src/components/LeadList.jsx
import React from "react";
import StatusBadge from "./StatusBadge.jsx";

export default function LeadList({ leads, onPick, selectedId, onRefresh }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0 }}>Leads</h3>
        <button onClick={onRefresh} style={{ padding: "6px 10px", borderRadius: 8 }}>
          Refresh
        </button>
      </div>
      <div style={{ marginTop: 8, border: "1px solid #eee", borderRadius: 10, overflow: "hidden" }}>
        {leads.map((l) => (
          <div
            key={l._id}
            onClick={() => onPick(l)}
            style={{
              padding: 12,
              borderTop: "1px solid #f3f3f3",
              background: selectedId === l._id ? "#fafafa" : "white",
              cursor: "pointer",
              display: "grid",
              gridTemplateColumns: "1fr auto",
              alignItems: "center"
            }}
          >
            <div>
              <div style={{ fontWeight: 600 }}>{l.name}</div>
              <div style={{ fontSize: 12, color: "#666" }}>
                {l.email} · {l.company || "—"} · Score {l.score}
              </div>
            </div>
            <StatusBadge status={l.status} />
          </div>
        ))}
        {leads.length === 0 && <div style={{ padding: 12, color: "#666" }}>No leads yet.</div>}
      </div>
    </div>
  );
}
