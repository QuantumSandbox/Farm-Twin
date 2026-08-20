// Feedback-driven trust score (EMA) per rule family.
// High-level: a single global trust value modulating confidence, plus
// per-type acceptance rate for the feedback screen.

export interface FeedbackEntry {
  recId: string;
  recType: string;
  followed: boolean; // true = 👍 followed, false = 👎
  reason?: string;
  at: string;
}

const ALPHA = 0.15; // EMA smoothing

export function updateTrust(
  current: number,
  entries: FeedbackEntry[]
): number {
  if (entries.length === 0) return current;
  // EMA over followed(1)/not(0)
  let t = current;
  for (const e of entries) {
    const target = e.followed ? 1 : 0;
    t = t + ALPHA * (target - t);
  }
  return Math.max(0.3, Math.min(1, +t.toFixed(3)));
}

export function acceptanceRate(entries: FeedbackEntry[]): number {
  if (entries.length === 0) return 1;
  const fol = entries.filter((e) => e.followed).length;
  return +(fol / entries.length).toFixed(3);
}
