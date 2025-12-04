// frontend/src/components/LeadForm.jsx
import React, { useState } from "react";
import { api } from "../api.js";

const init = {
  name: "",
  email: "",
  phone: "",
  company: "",
  industry: "SaaS",
  source: "website",
  budget: 0,
  needUrgency: "low"
};

export default function LeadForm({ onCreated }) {
  const [form, setForm] = useState(init);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createLead({ ...form, budget: Number(form.budget) });
      setForm(init);
      onCreated?.();
      alert("Lead captured! First follow-up will be sent by the job shortly.");
    } catch (e) {
      alert(`Error: ${e}`);
    } finally {
      setLoading(false);
    }
  }

  function fld(name, props = {}) {
    return (
      <div>
        <label style={{ display: "block", fontSize: 12, color: "#555" }}>{name}</label>
        <input
          {...props}
          value={form[props.name]}
          onChange={(e) => setForm((f) => ({ ...f, [props.name]: e.target.value }))}
          style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ddd" }}
        />
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      style={{ border: "1px solid #eee", padding: 16, borderRadius: 10, marginTop: 8 }}
    >
      <h3 style={{ marginTop: 0 }}>Capture Lead</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {fld("Name", { name: "name", placeholder: "Jane Doe" })}
        {fld("Email", { name: "email", placeholder: "jane@example.com" })}
        {fld("Phone", { name: "phone", placeholder: "+91-9XXXXXXXXX" })}
        {fld("Company", { name: "company", placeholder: "Acme Inc." })}
        {fld("Industry", { name: "industry", placeholder: "SaaS" })}
        <div>
          <label style={{ display: "block", fontSize: 12, color: "#555" }}>Source</label>
          <select
            name="source"
            value={form.source}
            onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
            style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ddd" }}
          >
            <option>website</option>
            <option>ads</option>
            <option>referral</option>
            <option>event</option>
            <option>other</option>
          </select>
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, color: "#555" }}>Budget (₹)</label>
          <input
            name="budget"
            type="number"
            min="0"
            value={form.budget}
            onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
            style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ddd" }}
          />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, color: "#555" }}>Urgency</label>
          <select
            name="needUrgency"
            value={form.needUrgency}
            onChange={(e) => setForm((f) => ({ ...f, needUrgency: e.target.value }))}
            style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ddd" }}
          >
            <option>low</option>
            <option>medium</option>
            <option>high</option>
          </select>
        </div>
      </div>

      <button
        disabled={loading}
        style={{
          marginTop: 12,
          padding: "10px 14px",
          borderRadius: 8,
          border: "1px solid #222",
          background: "#111",
          color: "white",
          cursor: "pointer"
        }}
      >
        {loading ? "Saving..." : "Create Lead"}
      </button>
    </form>
  );
}
