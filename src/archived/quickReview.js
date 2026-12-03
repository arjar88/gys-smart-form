/**
 * ARCHIVED: the public quick-review / manual-review path is turned off.
 *
 * Nothing in this folder is deleted. Restore the chooser, /quick-review,
 * pass, and rejection screens by setting QUICK_REVIEW_ARCHIVED to false
 * and removing the /quick-review and /submission redirects in vercel.json.
 *
 * Kept on purpose:
 * - src/stages/LandingView.jsx
 * - src/stages/Screener.jsx
 * - src/stages/PassView.jsx
 * - src/stages/RejectionView.jsx
 * - api/quick-review.js and server/lib/prompts/quick-review.js
 * - the quick-review email templates in server/lib/gabe-emails.js
 */
export const QUICK_REVIEW_ARCHIVED = true;

const ARCHIVED_STAGES = new Set(["landing", "screener", "passed", "rejected"]);

export function archivedStage(stage) {
  if (QUICK_REVIEW_ARCHIVED && ARCHIVED_STAGES.has(stage)) return "form";
  return stage;
}
