// frontend/src/components/StatusBadge.jsx
import React from "react";

const colors = {
  New: "#0ea5e9",
  Contacted: "#6366f1",
  Qualified: "#22c55e",
  Won: "#0ea5e9",
  Lost: "#ef4444",
  Unresponsive: "#f59e0b"
};

export default function StatusBadge({ status }) {
  return (
    <span
      style={{
        background: colors[status] || "#ddd",
        color: "white",
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: 12
      }}
    >
      {status}
    </span>
  );
}
