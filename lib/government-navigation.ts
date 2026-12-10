export const governmentFragment = "#government";
export const upcomingVotesId = "government-votes";
export const courtWatchId = "government-court-cases";

// These older anchors were shared in chat and are still used by maintenance.
export function governmentTarget(hash: string): "overview" | "votes" | "court" | undefined {
  if (hash === governmentFragment) return "overview";
  if (hash === `#${upcomingVotesId}` || hash === "#representatives-votes") return "votes";
  if (hash === `#${courtWatchId}` || hash === "#representatives-court-cases") return "court";
}
