// backend/src/models/Lead.js
import mongoose from "mongoose";

const FollowUpSchema = new mongoose.Schema(
  {
    attempt: { type: Number, required: true },
    channel: { type: String, enum: ["email", "sms", "call"], default: "email" },
    outcome: { type: String, enum: ["pending", "sent", "replied", "failed"], default: "sent" },
    message: String,
    sentAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    phone: String,
    source: { type: String, enum: ["website", "ads", "referral", "event", "other"], default: "website" },
    company: String,
    industry: String,
    budget: { type: Number, default: 0 },
    needUrgency: { type: String, enum: ["low", "medium", "high"], default: "low" },

    score: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["New", "Contacted", "Qualified", "Won", "Lost", "Unresponsive"],
      default: "New"
    },

    notes: [{ type: String }],
    nextFollowUpAt: { type: Date },
    followUpCount: { type: Number, default: 0 },
    followUps: [FollowUpSchema]
  },
  { timestamps: true }
);

export const Lead = mongoose.model("Lead", LeadSchema);
