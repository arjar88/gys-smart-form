import { describe, expect, it } from "vitest";
import {
  MCA_BROKER,
  MCA_EXCLUDED,
  MCA_FAQ_JSON_LD,
  MCA_FAQS,
  MCA_FIT_POINTS,
  MCA_LOAN_SIZE,
  MCA_LOANS,
  MCA_PAGE,
  MCA_PATH,
  MCA_PROGRAMS_INTRO,
  MCA_PROPERTY,
  MCA_STEPS,
} from "../src/content/mcaRefinance.js";
import { PUBLIC_ROUTES, canonicalUrl, sitemapXml } from "../scripts/site-seo.js";

const copy = JSON.stringify({
  MCA_PAGE,
  MCA_BROKER,
  MCA_EXCLUDED,
  MCA_FAQS,
  MCA_FAQ_JSON_LD,
  MCA_FIT_POINTS,
  MCA_LOAN_SIZE,
  MCA_LOANS,
  MCA_PROGRAMS_INTRO,
  MCA_PROPERTY,
  MCA_STEPS,
});

describe("MCA refinance copy", () => {
  it("uses the requested path, title, and canonical", () => {
    expect(MCA_PATH).toBe("/mca-refinance-commercial-real-estate");
    expect(MCA_PAGE.title).toBe(
      "MCA Refinance With Commercial Real Estate | Bridge and Cash-Out Loans | GYS Mortgage"
    );
    expect(canonicalUrl(MCA_PATH)).toBe(
      "https://gysmortgage.com/mca-refinance-commercial-real-estate"
    );
    expect(sitemapXml()).toContain(
      "<loc>https://gysmortgage.com/mca-refinance-commercial-real-estate</loc>"
    );
    expect(PUBLIC_ROUTES.some((route) => route.path === MCA_PATH)).toBe(true);
  });

  it("keeps the FAQ JSON-LD identical to the visible answers", () => {
    expect(MCA_FAQ_JSON_LD["@type"]).toBe("FAQPage");
    expect(MCA_FAQ_JSON_LD.mainEntity).toHaveLength(MCA_FAQS.length);
    MCA_FAQS.forEach((faq, index) => {
      expect(MCA_FAQ_JSON_LD.mainEntity[index].name).toBe(faq.question);
      expect(MCA_FAQ_JSON_LD.mainEntity[index].acceptedAnswer.text).toBe(faq.answer);
    });
    expect(copy).toContain("$100K to $10M");
  });

  it("uses the confirmed payoff, property, and approval facts", () => {
    expect(copy).toMatch(/paid directly at closing/);
    expect(copy).toMatch(/borrower's sign-off/);
    expect(copy).toMatch(/population of at least 5,000/);
    expect(copy).toMatch(/primary residences and rural land/);
    expect(copy).toMatch(/residential investment property/);
    expect(copy).toMatch(/subject to approval/);
    expect(copy).toMatch(/\$100K to \$10M/);
    expect(copy).toMatch(/arranges loans nationwide/);
  });

  it("does not publish placeholders, Calendly, relief, or client-ownership wording", () => {
    expect(copy).not.toMatch(/\[GABE/i);
    expect(copy).not.toMatch(/calendly/i);
    expect(copy).not.toMatch(/go-to person/i);
    expect(copy).not.toMatch(/debt relief/i);
    expect(copy).not.toMatch(/brought this client|brought them|stay your client|stay their/i);
    expect(copy).not.toMatch(/makes (these|real estate|a |loans)/i);
    expect(copy).not.toMatch(/we can lend|lends in|do you lend|GYS Mortgage is a lender/i);
    expect(copy).not.toMatch(/for Gabe, not for publishing|business-purpose loans only/i);
    expect(MCA_BROKER.loop).toMatch(/keep you updated on the file/);
    expect(copy).toMatch(/gabriel@gysmortgage.com/);
    expect(copy).toMatch(/\+1-646-624-4897/);
  });
});
