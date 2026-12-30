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
  });

  it("sends the archived quick-review path to the full submission", () => {
    expect(stageFromLocation({ pathname: "/submission", hash: "" })).toBe("form");
    expect(stageFromLocation({ pathname: "/quick-review", hash: "" })).toBe("form");
    expect(stageFromLocation({ pathname: "/full-submission", hash: "" })).toBe("form");
    expect(stageFromLocation({ pathname: "/rejected", hash: "" })).toBe("form");
    expect(stageFromLocation({ pathname: "/passed", hash: "" })).toBe("form");
    expect(stageFromLocation({ pathname: "/unknown", hash: "" })).toBe("form");
    expect(stageFromLocation({ pathname: "/", hash: "#quick-review" })).toBe("form");
  });

  it("lets the remaining legacy hash route override the pathname", () => {
    expect(stageFromLocation({ pathname: "/privacy-policy", hash: "#full-submission" })).toBe(
      "form"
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
