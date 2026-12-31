import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { resolveRequest } from "../scripts/resolve-request.js";
import {
  BUSINESS_JSON_LD,
  CANONICAL_ORIGIN,
  PUBLIC_ROUTES,
  canonicalUrl,
  robotsTxt,
  sitemapXml,
} from "../scripts/site-seo.js";

const vercel = JSON.parse(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));

describe("site seo config", () => {
  it("uses the apex host that serves the live site", () => {
    expect(CANONICAL_ORIGIN).toBe("https://gysmortgage.com");
    expect(canonicalUrl("/")).toBe("https://gysmortgage.com/");
    expect(canonicalUrl("/privacy-policy")).toBe("https://gysmortgage.com/privacy-policy");
    expect(canonicalUrl("/terms-disclaimer")).toBe(
      "https://gysmortgage.com/terms-disclaimer"
    );
  });

  it("lists only the public pages in the sitemap", () => {
    const xml = sitemapXml();
    for (const route of PUBLIC_ROUTES) {
      expect(xml).toContain(`<loc>${canonicalUrl(route.path)}</loc>`);
    }
    const blocks = xml.match(/<url>[\s\S]*?<\/url>/g) || [];
    expect(blocks).toHaveLength(PUBLIC_ROUTES.length);
    for (const block of blocks) {
      expect(block).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
    }
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    );
    for (const blocked of [
      "/submission",
      "/quick-review",
      "/full-submission",
      "/passed",
      "/rejected",
      "/spa.html",
    ]) {
      expect(xml).not.toContain(blocked);
    }
  });

  it("allows crawling and points at the sitemap", () => {
    const robots = robotsTxt();
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain("Sitemap: https://gysmortgage.com/sitemap.xml");
    expect(robots).not.toContain("Disallow");
  });

  it("describes one brokerage at the published address", () => {
    expect(BUSINESS_JSON_LD["@type"]).toEqual(["FinancialService", "LocalBusiness"]);
    expect(BUSINESS_JSON_LD.name).toBe("GYS Mortgage");
    expect(BUSINESS_JSON_LD.url).toBe("https://gysmortgage.com/");
    expect(BUSINESS_JSON_LD.telephone).toBe("+1-754-331-7905");
    expect(BUSINESS_JSON_LD.email).toBe("gabriel@gysmortgage.com");
    expect(BUSINESS_JSON_LD.address.streetAddress).toBe(
      "500 East Broward Blvd, Suite 900"
    );
    expect(BUSINESS_JSON_LD.address.addressLocality).toBe("Fort Lauderdale");
    expect(BUSINESS_JSON_LD.address.addressRegion).toBe("FL");
    expect(BUSINESS_JSON_LD.address.postalCode).toBe("33394");
    expect(BUSINESS_JSON_LD.description).toMatch(/brokerage/i);
    expect(BUSINESS_JSON_LD.description).toMatch(/do not make loans/i);
    expect(JSON.stringify(BUSINESS_JSON_LD).match(/PostalAddress/g)).toHaveLength(1);
  });
});

describe("vercel routing", () => {
  it("serves prerendered html for public pages and the empty shell for the form flow", () => {
    expect(resolveRequest("/", vercel)).toEqual({ type: "static" });
    expect(resolveRequest("/privacy-policy", vercel)).toEqual({
      type: "rewrite",
      destination: "/privacy-policy.html",
    });
    expect(resolveRequest("/terms-disclaimer", vercel)).toEqual({
      type: "rewrite",
      destination: "/terms-disclaimer.html",
    });
    expect(resolveRequest("/mca-refinance-commercial-real-estate", vercel)).toEqual({
      type: "rewrite",
      destination: "/mca-refinance-commercial-real-estate.html",
    });
    for (const route of [
      "/submission",
      "/quick-review",
      "/full-submission",
      "/rejected",
      "/passed",
    ]) {
      expect(resolveRequest(route, vercel)).toEqual({
        type: "rewrite",
        destination: "/spa.html",
      });
    }
  });

  it("leaves api routes and static files alone", () => {
    expect(resolveRequest("/api/contact", vercel)).toEqual({ type: "static" });
    expect(resolveRequest("/api/quick-review", vercel)).toEqual({ type: "static" });
    expect(resolveRequest("/robots.txt", vercel)).toEqual({ type: "static" });
    expect(resolveRequest("/sitemap.xml", vercel)).toEqual({ type: "static" });
    expect(resolveRequest("/assets/index-abc.js", vercel)).toEqual({ type: "static" });
  });

  it("redirects duplicate html urls and the legacy subform path", () => {
    expect(resolveRequest("/index.html", vercel).location).toBe("/");
    expect(resolveRequest("/privacy-policy.html", vercel).location).toBe("/privacy-policy");
    expect(resolveRequest("/terms-disclaimer.html", vercel).location).toBe(
      "/terms-disclaimer"
    );
    expect(resolveRequest("/mca-refinance-commercial-real-estate.html", vercel).location).toBe(
      "/mca-refinance-commercial-real-estate"
    );
    expect(resolveRequest("/mca-refinance-commercial-real-estate/", vercel).location).toBe(
      "/mca-refinance-commercial-real-estate"
    );
    expect(resolveRequest("/privacy-policy/", vercel).location).toBe("/privacy-policy");
    expect(resolveRequest("/subform", vercel)).toMatchObject({
      type: "redirect",
      status: 308,
      location: "/submission",
    });
  });
});
