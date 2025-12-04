// backend/src/utils/scoring.js
// Simple, explainable scoring heuristic
export function computeLeadScore(lead) {
  let score = 0;
  // Budget weight
  if (lead.budget >= 5000) score += 30;
  else if (lead.budget >= 2000) score += 20;
  else if (lead.budget >= 500) score += 10;

  // Urgency weight
  if (lead.needUrgency === "high") score += 25;
  else if (lead.needUrgency === "medium") score += 10;

  // Source weight
  const sourceWeights = { referral: 25, event: 15, ads: 10, website: 10, other: 5 };
  score += sourceWeights[lead.source] ?? 0;

  // Industry demo interest (example)
  const hotIndustries = new Set(["SaaS", "E-commerce", "Fintech"]);
  if (lead.industry && hotIndustries.has(lead.industry)) score += 10;

  // Engagement guess via notes length
  if (Array.isArray(lead.notes) && lead.notes.join(" ").length > 80) score += 5;

  // Cap score to 100
  return Math.max(0, Math.min(100, score));
}

// Determine next follow-up delay (minutes) based on score + attempts
export function nextFollowUpDelayMinutes(score, attempt) {
  if (attempt === 0) return 0; // immediate first message after capture
  if (score >= 70) return 60 * 6; // 6 hours
  if (score >= 40) return 60 * 24; // 1 day
  return 60 * 48; // 2 days
}
