import { describe, expect, it } from "vitest";
import {
  MCA_BROKER,
  MCA_FAQ_JSON_LD,
  MCA_FAQS,
  MCA_PAGE,
  MCA_PATH,
} from "../src/content/mcaRefinance.js";
import { PUBLIC_ROUTES, canonicalUrl, sitemapXml } from "../scripts/site-seo.js";

const copy = JSON.stringify({
  MCA_PAGE,
  MCA_BROKER,
  MCA_FAQS,
  MCA_FAQ_JSON_LD,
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

  it("does not publish placeholders or lender, relief, or client-ownership wording", () => {
    expect(copy).not.toMatch(/\[GABE/i);
    expect(copy).not.toMatch(/go-to person/i);
    expect(copy).not.toMatch(/debt relief/i);
    expect(copy).not.toMatch(/\blender\b/i);
    expect(copy).not.toMatch(/makes (these|real estate|a |loans)/i);
    expect(copy).not.toMatch(/we can lend|lends in|do you lend/i);
    expect(copy).not.toMatch(/stay your client|stay their|brought them/i);
    expect(copy).toMatch(/arranges/);
    expect(copy).toMatch(/works with borrowers in all 50 states/);
    expect(MCA_BROKER.updates).toBe(
      "GYS Mortgage keeps you updated on the file from start to finish."
    );
    expect(MCA_BROKER.contact).toMatch(/gabriel@gysmortgage.com/);
    expect(MCA_BROKER.contact).toMatch(/\(646\) 624-4897/);
  });
});
