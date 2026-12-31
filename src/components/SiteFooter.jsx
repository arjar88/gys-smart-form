import { ContactDirectory } from "./ContactDirectory";
import { LogoMark } from "./LogoMark";
import { SiteDisclaimer } from "./SiteDisclaimer";

export const MCA_FOOTER_LABEL = "Commercial real estate refinance";

export function SiteFooter() {
  return (
    <footer className="bg-gys-footer px-6 py-14 text-white sm:px-10">
      <div className="mx-auto max-w-[1600px]">
        <LogoMark light />
        <div className="mt-10">
          <ContactDirectory light />
          <div className="mt-8 space-y-1 text-sm leading-relaxed">
            <p>500 East Broward Boulevard, Suite 900</p>
            <p>Fort Lauderdale, FL 33394</p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href="/privacy-policy" className="underline hover:text-gys-gold">
            Privacy Policy
          </a>
          <a href="/terms-disclaimer" className="underline hover:text-gys-gold">
            Terms & Disclaimers
          </a>
          <a
            href="/mca-refinance-commercial-real-estate"
            className="underline hover:text-gys-gold"
          >
            {MCA_FOOTER_LABEL}
          </a>
        </div>
        <SiteDisclaimer light />
        <p className="mt-8 text-sm text-white/90">
          © 2025 by GYS Mortgage. Created by{" "}
          <a
            href="https://www.meetpenina.com"
            target="_blank"
            rel="noreferrer noopener"
            className="underline hover:text-gys-gold"
          >
            Meet Penina
          </a>
        </p>
      </div>
    </footer>
  );
}
