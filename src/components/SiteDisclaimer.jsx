export const SITE_DISCLAIMER =
  "GYS Mortgage arranges business-purpose commercial and investment real estate loans through third-party lenders. All loans are subject to lender approval and underwriting. This is not a commitment to lend. Rates and terms are subject to change. Not available for owner-occupied residential or consumer-purpose loans.";

export function SiteDisclaimer({ light = false }) {
  return (
    <p
      className={
        light
          ? "mt-8 max-w-4xl text-sm leading-relaxed text-white/80"
          : "mt-10 max-w-4xl text-base leading-relaxed text-gys-label/80"
      }
    >
      {SITE_DISCLAIMER}
    </p>
  );
}
