import { describe, expect, it } from "vitest";
import {
  MCA_BROKER,
  MCA_CTA,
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
import { CONTACT_LABELS, WIRE_WARNING } from "../src/components/ContactDirectory.jsx";
import { SITE_DISCLAIMER } from "../src/components/SiteDisclaimer.jsx";
import { PUBLIC_ROUTES, canonicalUrl, sitemapXml } from "../scripts/site-seo.js";

const copy = JSON.stringify({
  MCA_PAGE,
  MCA_BROKER,
  MCA_CTA,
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

  it("does not publish placeholders, relief, or client-ownership wording", () => {
    expect(copy).not.toMatch(/\[GABE/i);
    expect(copy).toContain("https://calendly.com/gabriel-gysmortgage");
    expect(copy).not.toMatch(/nmls|license number/i);
    expect(copy).not.toMatch(/go-to person/i);
    expect(copy).not.toMatch(/debt relief/i);
    expect(copy).not.toMatch(/brought this client|brought them|stay your client|stay their/i);
    expect(copy).not.toMatch(/makes (these|real estate|a |loans)/i);
    expect(copy).not.toMatch(/we can lend|lends in|do you lend|GYS Mortgage is a lender/i);
    expect(copy).not.toMatch(/for Gabe, not for publishing|business-purpose loans only/i);
    expect(copy).not.toMatch(/Prime \+ ?1\/3|Prime \+ ?3\/4|85%|all 50 states|about 3 weeks|financial documentation|moderate credit/i);
    expect(copy).toMatch(/Rates tied to Prime; call for current pricing/);
    expect(copy).toMatch(/plus applicable points and fees; subject to change/);
    expect(copy).toMatch(/Higher LTV available, subject to lender approval/);
    expect(copy).toMatch(/in as little as 3 weeks/);
    expect(SITE_DISCLAIMER).toBe(
      "GYS Mortgage arranges business-purpose commercial and investment real estate loans through third-party lenders. All loans are subject to lender approval and underwriting. This is not a commitment to lend. Rates and terms are subject to change. Not available for owner-occupied residential or consumer-purpose loans."
    );
    expect(MCA_BROKER.loop).toMatch(/keep you updated on the file/);
    expect(copy).toMatch(/gabriel@gysmortgage.com/);
    expect(WIRE_WARNING).toBe(
      "Wire instructions never change by email. Always confirm by phone with Simon before sending funds."
    );
    expect(CONTACT_LABELS.office).toBe("Main office");
    expect(CONTACT_LABELS.gabe).toBe("Referral partners and deal inquiries");
    expect(CONTACT_LABELS.gabeDetail).toBe("Submit a deal or check on a file.");
    expect(CONTACT_LABELS.simon).toBe("Wire confirmations and title requests");
    expect(CONTACT_LABELS.simonDetail).toBe("Closing, title and lender questions.");
    expect(CONTACT_LABELS.gabe).not.toBe("Submit a deal or check on your file");
    expect(CONTACT_LABELS.simon).not.toBe("Title, closing and wire confirmations");
    expect(copy).toMatch(/\(754\) 331-7905/);
    expect(copy).not.toContain(["6", "4", "6", "-", "6", "2", "4"].join(""));
  });
});
