import { describe, expect, it } from "vitest";
import { render } from "../src/entry-server.jsx";
import { MCA_FOOTER_LABEL } from "../src/components/SiteFooter.jsx";

const PUBLIC_PATHS = [
  "/",
  "/privacy-policy",
  "/terms-disclaimer",
  "/mca-refinance-commercial-real-estate",
];

describe("public page refinance links", () => {
  it("puts a real footer link on every public page", () => {
    for (const path of PUBLIC_PATHS) {
      const html = render(path);
      expect(html).toContain("<footer");
      expect(html).toMatch(
        /<footer[\s\S]*<a href="\/mca-refinance-commercial-real-estate"[^>]*>Commercial real estate refinance<\/a>/
      );
      expect(html).toContain(MCA_FOOTER_LABEL);
    }
  });

  it("puts a header link on every public page", () => {
    for (const path of PUBLIC_PATHS) {
      const html = render(path);
      expect(html).toMatch(
        /<header[\s\S]*<a href="\/mca-refinance-commercial-real-estate"[^>]*>Refinance with your property<\/a>/
      );
    }
  });
});
