import { archivedStage } from "./archived/quickReview.js";

export const PATH_BY_STAGE = {
  landing: "/submission",
  screener: "/quick-review",
  form: "/full-submission",
  rejected: "/rejected",
  passed: "/passed",
  website: "/",
  privacyPolicy: "/privacy-policy",
  termsDisclaimer: "/terms-disclaimer",
  mcaRefinance: "/mca-refinance-commercial-real-estate",
};

export const STAGE_BY_PATH = {
  "/": "website",
  "/submission": "landing",
  "/quick-review": "screener",
  "/full-submission": "form",
  "/rejected": "rejected",
  "/passed": "passed",
  "/privacy-policy": "privacyPolicy",
  "/terms-disclaimer": "termsDisclaimer",
  "/mca-refinance-commercial-real-estate": "mcaRefinance",
};

export const STAGE_BY_HASH = {
  "quick-review": "screener",
  "full-submission": "form",
  rejected: "rejected",
  passed: "passed",
};

export function normalizePath(pathname) {
  return String(pathname || "/").replace(/\/$/, "") || "/";
}

export function stageFromLocation(locationLike) {
  const hashKey = String(locationLike?.hash || "").replace(/^#/, "");
  if (STAGE_BY_HASH[hashKey]) {
    return archivedStage(STAGE_BY_HASH[hashKey]);
  }

  const path = normalizePath(locationLike?.pathname);
  return archivedStage(STAGE_BY_PATH[path] ?? "landing");
}

export function stageToUrl(stage) {
  return PATH_BY_STAGE[stage] ?? "/";
}

// Hydrate only when the static HTML was generated for this exact URL.
// Hash routes and the form-flow shell render on the client instead.
export function shouldHydratePrerender(prerenderPath, pathname, hash) {
  if (!prerenderPath) return false;
  if (prerenderPath !== normalizePath(pathname)) return false;
  const hashKey = String(hash || "").replace(/^#/, "");
  return !STAGE_BY_HASH[hashKey];
}
