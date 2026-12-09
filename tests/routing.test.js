import { describe, expect, it } from "vitest";
import {
  shouldHydratePrerender,
  stageFromLocation,
  stageToUrl,
} from "../src/routing.js";

describe("stageFromLocation", () => {
  it("maps the public pages", () => {
    expect(stageFromLocation({ pathname: "/", hash: "" })).toBe("website");
    expect(stageFromLocation({ pathname: "/privacy-policy", hash: "" })).toBe(
      "privacyPolicy"
    );
    expect(stageFromLocation({ pathname: "/terms-disclaimer", hash: "" })).toBe(
      "termsDisclaimer"
    );
    expect(
      stageFromLocation({ pathname: "/mca-refinance-commercial-real-estate", hash: "" })
    ).toBe("mcaRefinance");
    expect(stageFromLocation({ pathname: "/cash-flow-plan", hash: "" })).toBe("cashFlowPlan");
  });

  it("maps the form flow and falls back to the submission landing", () => {
    expect(stageFromLocation({ pathname: "/submission", hash: "" })).toBe("landing");
    expect(stageFromLocation({ pathname: "/quick-review", hash: "" })).toBe("screener");
    expect(stageFromLocation({ pathname: "/full-submission", hash: "" })).toBe("form");
    expect(stageFromLocation({ pathname: "/rejected", hash: "" })).toBe("rejected");
    expect(stageFromLocation({ pathname: "/passed", hash: "" })).toBe("passed");
    expect(stageFromLocation({ pathname: "/unknown", hash: "" })).toBe("landing");
  });

  it("lets legacy hash routes override the pathname", () => {
    expect(stageFromLocation({ pathname: "/", hash: "#quick-review" })).toBe("screener");
    expect(stageFromLocation({ pathname: "/privacy-policy", hash: "#passed" })).toBe(
      "passed"
    );
  });

  it("strips a trailing slash before matching", () => {
    expect(stageFromLocation({ pathname: "/privacy-policy/", hash: "" })).toBe(
      "privacyPolicy"
    );
  });

  it("round-trips stage urls", () => {
    expect(stageToUrl("website")).toBe("/");
    expect(stageToUrl("privacyPolicy")).toBe("/privacy-policy");
    expect(stageToUrl("termsDisclaimer")).toBe("/terms-disclaimer");
    expect(stageToUrl("landing")).toBe("/submission");
    expect(stageToUrl("cashFlowPlan")).toBe("/cash-flow-plan");
  });
});

describe("shouldHydratePrerender", () => {
  it("hydrates a prerendered page on its own url", () => {
    expect(shouldHydratePrerender("/", "/", "")).toBe(true);
    expect(shouldHydratePrerender("/privacy-policy", "/privacy-policy/", "")).toBe(true);
  });

  it("does not hydrate the form shell or a hash override", () => {
    expect(shouldHydratePrerender("", "/submission", "")).toBe(false);
    expect(shouldHydratePrerender("/", "/submission", "")).toBe(false);
    expect(shouldHydratePrerender("/", "/", "#quick-review")).toBe(false);
  });
});
