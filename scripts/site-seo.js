import { MCA_FAQ_JSON_LD, MCA_PAGE, MCA_PATH } from "../src/content/mcaRefinance.js";
import { PAGE_SUBHEAD, PAGE_TITLE, PAGE_HEADLINE } from "../src/lib/cashFlowPlan.js";

// Canonical host is the apex domain. www.gysmortgage.com 308s to https://gysmortgage.com/.
export const CANONICAL_ORIGIN = "https://gysmortgage.com";

export const PUBLIC_ROUTES = [
  {
    path: "/",
    file: "index.html",
    title:
      "Bank Said No? If You Own Real Estate, You Have Options. | GYS Mortgage",
    description:
      "GYS Mortgage is a commercial mortgage broker. We arrange business-purpose commercial and investment real estate loans nationwide, including bridge, cash-out refinance, 30-year, and SBA loans from $100K to $10M.",
    marker: "Bank Said No? If You Own Real Estate, You Have Options.",
  },
  {
    path: "/privacy-policy",
    file: "privacy-policy.html",
    title: "Privacy Policy | GYS Mortgage",
    description:
      "How GYS Mortgage collects, uses, and protects your information when you visit our website or interact with our services, including text message communications.",
    marker: "At GYS Mortgage, your privacy is very important to us.",
  },
  {
    path: "/terms-disclaimer",
    file: "terms-disclaimer.html",
    title: "Terms & Disclaimer | GYS Mortgage",
    description:
      "GYS Mortgage is a commercial mortgage brokerage. We arrange financing and do not make loans or credit decisions.",
    marker: "Broker, Not a Lender",
  },
  {
    path: MCA_PATH,
    file: "mca-refinance-commercial-real-estate.html",
    title: MCA_PAGE.title,
    description: MCA_PAGE.description,
    marker: MCA_PAGE.h1,
    jsonLd: [MCA_FAQ_JSON_LD],
  },
  {
    path: "/cash-flow-plan",
    file: "cash-flow-plan.html",
    title: PAGE_TITLE,
    description: PAGE_SUBHEAD,
    marker: PAGE_HEADLINE,
  },
];

// Facts already published on the site (footer and terms). One address only.
export const BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": ["FinancialService", "LocalBusiness"],
  "@id": `${CANONICAL_ORIGIN}/#business`,
  name: "GYS Mortgage",
  url: `${CANONICAL_ORIGIN}/`,
  telephone: "+1-754-331-7905",
  email: "gabriel@gysmortgage.com",
  description:
    "GYS Mortgage is a commercial mortgage brokerage. We do not make loans or credit decisions. Instead, we arrange and facilitate financing through a network of lenders and financial institutions.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "500 East Broward Blvd, Suite 900",
    addressLocality: "Fort Lauderdale",
    addressRegion: "FL",
    postalCode: "33394",
    addressCountry: "US",
  },
  logo: "https://static.wixstatic.com/media/7ee68f_97705f93484f49b892bcd336a22cb144~mv2.png/v1/fill/w_500,h_163,al_c,q_85,enc_avif,quality_auto/GYS.png",
};

export function canonicalUrl(routePath) {
  return routePath === "/" ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${routePath}`;
}

export function robotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${CANONICAL_ORIGIN}/sitemap.xml\n`;
}

export function sitemapXml() {
  const urls = PUBLIC_ROUTES.map(
    (route) => `  <url>\n    <loc>${canonicalUrl(route.path)}</loc>\n  </url>`
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
