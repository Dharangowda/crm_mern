// backend/src/jobs/followUpJob.js
import cron from "node-cron";
import { Lead } from "../models/Lead.js";
import { nextFollowUpDelayMinutes } from "../utils/scoring.js";

// Runs every minute, processes due follow-ups
export function startFollowUpJob() {
  cron.schedule("* * * * *", async () => {
    const now = new Date();
    const due = await Lead.find({
      nextFollowUpAt: { $lte: now },
      status: { $in: ["New", "Contacted", "Unresponsive"] }
    }).limit(50);

    if (due.length) console.log(`📨 Processing ${due.length} follow-ups at ${now.toISOString()}`);

    for (const lead of due) {
      const attempt = (lead.followUpCount ?? 0) + 1;

      // Simulate sending message
      const message = `Hi ${lead.name}, checking in about your interest${
        lead.company ? " at " + lead.company : ""
      }. Reply to continue. (Attempt ${attempt})`;

      console.log(`→ [SIMULATED EMAIL] to ${lead.email}: ${message}`);

      // Update lead log
      lead.followUps.push({
        attempt,
        channel: "email",
        outcome: "sent",
        message,
        sentAt: new Date()
      });
      lead.followUpCount = attempt;

      // Escalate / update status
      if (lead.status === "New") lead.status = "Contacted";
      if (attempt >= 3 && lead.status !== "Won" && lead.status !== "Lost") {
        lead.status = "Unresponsive";
      }

      // Schedule next follow-up unless terminal
      if (["Won", "Lost"].includes(lead.status)) {
        lead.nextFollowUpAt = undefined;
      } else if (attempt >= 3) {
        // stop after 3 attempts unless user manually reschedules
        lead.nextFollowUpAt = undefined;
      } else {
        const mins = nextFollowUpDelayMinutes(lead.score ?? 0, attempt);
        lead.nextFollowUpAt = new Date(Date.now() + mins * 60 * 1000);
      }

      await lead.save();
    }
  });
}
