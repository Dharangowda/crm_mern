// frontend/src/App.jsx
import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import LeadForm from "./components/LeadForm.jsx";
import LeadList from "./components/LeadList.jsx";
import LeadDetail from "./components/LeadDetail.jsx";

export default function App() {
  const [leads, setLeads] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");

  async function refresh() {
    const data = await api.listLeads({ q: query });
    setLeads(data);
    if (selected) {
      const updated = data.find((l) => l._id === selected?._id);
      if (updated) setSelected(updated);
    }
  }

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000); // lightweight polling to see cron effects
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <div style={{ fontFamily: "system-ui, Arial", padding: 20, maxWidth: 1100, margin: "0 auto" }}>
      <h1>CRM Workflow Simulation</h1>
      <p style={{ color: "#555" }}>
        Capture leads, score them, change status, and watch automated follow-ups run every minute.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 16 }}>
        <div>
          <LeadForm
            onCreated={() => {
              refresh();
            }}
          />

          <div style={{ marginTop: 24 }}>
            <input
              placeholder="Search name/email/company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
            />
          </div>

          <LeadList
            leads={leads}
            onPick={(l) => setSelected(l)}
            selectedId={selected?._id}
            onRefresh={refresh}
          />
        </div>

        <div>
          {selected ? (
            <LeadDetail lead={selected} onChange={setSelected} onRefresh={refresh} />
          ) : (
            <div
              style={{
                border: "1px dashed #bbb",
                padding: 24,
                borderRadius: 10,
                color: "#666",
                marginTop: 8
              }}
            >
              Select a lead to view details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
