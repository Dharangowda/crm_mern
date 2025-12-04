// backend/src/routes/leads.js
import { Router } from "express";
import { Lead } from "../models/Lead.js";
import { computeLeadScore } from "../utils/scoring.js";

const router = Router();

// Allowed transitions (simple FSM)
const transitions = {
  New: ["Contacted", "Lost"],
  Contacted: ["Qualified", "Lost", "Unresponsive"],
  Qualified: ["Won", "Lost"],
  Unresponsive: ["Contacted", "Lost"],
  Won: [],
  Lost: []
};

router.post("/", async (req, res) => {
  try {
    const body = req.body ?? {};
    const score = computeLeadScore(body);
    const lead = await Lead.create({
      ...body,
      score,
      status: "New",
      nextFollowUpAt: new Date() // first follow-up immediately (cron will send)
    });
    res.status(201).json(lead);
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: e.message });
  }
});

router.get("/", async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (q) {
    filter.$or = [
      { name: new RegExp(q, "i") },
      { email: new RegExp(q, "i") },
      { company: new RegExp(q, "i") }
    ];
  }
  const leads = await Lead.find(filter).sort({ updatedAt: -1 }).limit(200);
  res.json(leads);
});

router.get("/:id", async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: "Not found" });
  res.json(lead);
});

router.post("/:id/score", async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: "Not found" });
  lead.score = computeLeadScore(lead);
  await lead.save();
  res.json({ score: lead.score });
});

router.post("/:id/transition", async (req, res) => {
  const { to, note } = req.body;
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: "Not found" });

  const allowed = transitions[lead.status] ?? [];
  if (!allowed.includes(to))
    return res.status(400).json({ error: `Invalid transition ${lead.status} -> ${to}` });

  lead.status = to;
  if (note) lead.notes.push(`[${new Date().toISOString()}] ${note}`);
  await lead.save();
  res.json(lead);
});

router.post("/:id/followup/schedule", async (req, res) => {
  const { when } = req.body; // ISO date
  const lead = await Lead.findById(req.params.id);
  if (!lead) return res.status(404).json({ error: "Not found" });
  lead.nextFollowUpAt = when ? new Date(when) : new Date(Date.now() + 3600_000);
  await lead.save();
  res.json({ nextFollowUpAt: lead.nextFollowUpAt });
});

export default router;
