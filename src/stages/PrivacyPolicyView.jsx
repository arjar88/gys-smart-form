import { SiteDisclaimer } from "../components/SiteDisclaimer";
import { SiteHeader } from "../components/SiteHeader";

export function PrivacyPolicyView() {
  return (
    <div className="gys-legal-page min-h-screen bg-gys-cream text-gys-label">
      <SiteHeader />

      <main className="px-6 pb-20 pt-28 text-left sm:px-10">
        <article className="max-w-4xl">
          <h1 className="font-serif text-4xl font-normal leading-tight sm:text-[2.75rem]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed">Effective Date: Jan 2025</p>

          <div className="mt-8 space-y-5 text-[15px] leading-relaxed">
            <p>
              At GYS Mortgage, your privacy is very important to us. This Privacy Policy
              explains how we collect, use, and protect your information when you visit
              our website{" "}
              <a
                href="https://gysmortgage.com"
                className="underline hover:text-gys-navy"
              >
                gysmortgage.com
              </a>{" "}
              or interact with our services, including text message communications.
            </p>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">1. Information We Collect</h2>
              <p className="mt-3">
                We may collect the following information when you interact with us:
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li>
                  Personal Information you provide (such as name, email, phone number, or
                  business and property details) when you complete a contact form, quick
                  review, or full submission, or when you opt in to receive messages.
                </li>
                <li>
                  Technical details our website host may log, such as IP address and browser
                  type, when you visit the site.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">2. How We Use Your Information</h2>
              <p className="mt-3">We use your information to:</p>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li>Respond to your inquiries and arrange financing.</li>
                <li>
                  Send you updates and information (by email, phone, or SMS) that you have
                  consented to receive.
                </li>
                <li>Improve our services and website experience.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">3. Text Messaging (SMS/MMS)</h2>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li>
                  By providing your phone number and opting in, you consent to receive text
                  messages from GYS Mortgage.
                </li>
                <li>
                  Message frequency may vary. Standard message and data rates may apply.
                </li>
                <li>You can opt out at any time by replying STOP to any message.</li>
                <li>
                  We do not share, sell, or rent your SMS consent or phone number with any
                  third parties for marketing purposes.
                </li>
                <li>
                  Your SMS consent is used only by GYS Mortgage for the purposes you agreed
                  to when opting in.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">4. Sharing of Information</h2>
              <p className="mt-3">
                We do not sell or rent your personal information or SMS consent. To review an
                inquiry and reply to you, we share the details you submit with service
                providers we use: Pipedrive, to keep a record of the inquiry; Resend, to send
                email; and OpenAI, for an automated first look at property details on the
                quick review and full submission forms. We may also disclose information if
                the law requires it or to protect our rights. We do not share SMS consent or
                your phone number with third parties for their own marketing.
              </p>
            </section>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">5. Data Security</h2>
              <p className="mt-3">
                We take reasonable measures to protect your personal information. However, no
                system is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">6. Your Rights</h2>
              <p className="mt-3">
                You may request access to, update, or delete your personal information at
                any time. For SMS, you may reply STOP to unsubscribe.
              </p>
            </section>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">7. Updates</h2>
              <p className="mt-3">
                We may update this Privacy Policy from time to time. The updated version
                will be posted here with a revised effective date.
              </p>
            </section>

            <section>
              <h2 className="text-[15px] font-normal leading-relaxed">8. Contact Us</h2>
              <p className="mt-3">
                If you have questions about this Privacy Policy, please contact us at:
              </p>
              <div className="mt-3 space-y-1">
                <p>GYS Mortgage</p>
                <p>
                  Email:{" "}
                  <a
                    href="mailto:gabriel@gysmortgage.com"
                    className="underline hover:text-gys-navy"
                  >
                    gabriel@gysmortgage.com
                  </a>
                </p>
                <p>
                  Phone:{" "}
                  <a href="tel:+16466244897" className="underline hover:text-gys-navy">
                    +1 (646) 624-4897
                  </a>
                </p>
              </div>
            </section>
          </div>
        </article>
        <SiteDisclaimer />
      </main>
    </div>
  );
}
