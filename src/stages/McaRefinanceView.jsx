import { SiteDisclaimer } from "../components/SiteDisclaimer";
import { SiteHeader } from "../components/SiteHeader";
import {
  MCA_BROKER,
  MCA_CONTACT,
  MCA_CTA,
  MCA_FAQS,
  MCA_EXCLUDED,
  MCA_FIT_CLOSE,
  MCA_FIT_LEAD,
  MCA_FIT_NEXT,
  MCA_FIT_POINTS,
  MCA_LOANS,
  MCA_LOAN_SIZE,
  MCA_PAGE,
  MCA_PROGRAMS_INTRO,
  MCA_PROPERTY,
  MCA_SBA,
  MCA_STEPS,
} from "../content/mcaRefinance.js";

export function McaRefinanceView() {
  return (
    <div className="min-h-screen bg-gys-cream text-gys-label">
      <SiteHeader />

      <main className="px-6 pb-24 pt-28 sm:px-10">
        <article className="mx-auto max-w-3xl text-lg leading-relaxed">
          <h1 className="font-serif text-4xl leading-tight text-gys-navy sm:text-5xl">
            {MCA_PAGE.h1}
          </h1>
          <p className="mt-8">{MCA_PAGE.intro}</p>

          <section className="mt-14">
            <h2 className="font-serif text-3xl leading-tight text-gys-navy sm:text-4xl">
              Where real estate fits next to MCA funding
            </h2>
            {MCA_FIT_NEXT.map((paragraph) => (
              <p key={paragraph} className="mt-5">
                {paragraph}
              </p>
            ))}
          </section>

          <section className="mt-14">
            <h2 className="font-serif text-3xl leading-tight text-gys-navy sm:text-4xl">
              How it works, step by step
            </h2>
            <ol className="mt-6 list-decimal space-y-5 pl-6">
              {MCA_STEPS.map((step) => (
                <li key={step.title}>
                  <span className="font-bold">{step.title}</span> {step.body}
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-14">
            <h2 className="font-serif text-3xl leading-tight text-gys-navy sm:text-4xl">
              Who this fits
            </h2>
            <p className="mt-5">{MCA_FIT_LEAD}</p>
            <ul className="mt-4 list-disc space-y-2 pl-6">
              {MCA_FIT_POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className="mt-5 font-bold">{MCA_PROPERTY}</p>
            <p className="mt-3 font-bold">{MCA_EXCLUDED}</p>
            <p className="mt-5">{MCA_FIT_CLOSE}</p>
          </section>

          <section className="mt-14">
            <h2 className="font-serif text-3xl leading-tight text-gys-navy sm:text-4xl">
              Loan options
            </h2>
            <p className="mt-5">{MCA_PROGRAMS_INTRO}</p>
            {MCA_LOANS.map((loan) => (
              <section key={loan.title} className="mt-8">
                <h3 className="font-serif text-2xl leading-tight text-gys-navy">
                  {loan.title}
                </h3>
                <p className="mt-3">{loan.intro}</p>
                {loan.points && (
                  <ul className="mt-3 list-disc space-y-2 pl-6">
                    {loan.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {loan.note && <p className="mt-3">{loan.note}</p>}
              </section>
            ))}
            <p className="mt-8">{MCA_SBA}</p>
            <p className="mt-5">{MCA_LOAN_SIZE}</p>
          </section>

          <section className="mt-14">
            <h2 className="font-serif text-3xl leading-tight text-gys-navy sm:text-4xl">
              For MCA brokers, CPAs and referral partners
            </h2>
            <p className="mt-5">{MCA_BROKER.intro}</p>
            <h3 className="mt-8 text-xl font-bold text-gys-navy">{MCA_BROKER.funderTitle}</h3>
            <p className="mt-3">{MCA_BROKER.funder}</p>
            <h3 className="mt-8 text-xl font-bold text-gys-navy">{MCA_BROKER.loopTitle}</h3>
            <p className="mt-3">{MCA_BROKER.loop}</p>
            <h3 className="mt-8 text-xl font-bold text-gys-navy">{MCA_BROKER.nextTitle}</h3>
            <p className="mt-3">{MCA_BROKER.next}</p>
            <h3 className="mt-8 text-xl font-bold text-gys-navy">{MCA_BROKER.askTitle}</h3>
            <p className="mt-3">{MCA_BROKER.ask}</p>
            <p className="mt-8">
              <a
                href={MCA_CTA.calendlyHref}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center justify-center rounded-full border border-gys-navy bg-gys-navy px-8 py-3 text-lg font-bold text-white transition hover:bg-white hover:text-gys-navy"
              >
                {MCA_CTA.brokerBookLabel}
              </a>
            </p>
            <p className="mt-5">
              {MCA_BROKER.contactLead}{" "}
              <a
                href={`mailto:${MCA_CONTACT.email}`}
                className="font-bold text-gys-navy underline underline-offset-4 hover:text-gys-label"
              >
                {MCA_CONTACT.email}
              </a>{" "}
              {MCA_BROKER.contactOr}{" "}
              <a
                href={MCA_CONTACT.phoneHref}
                className="font-bold text-gys-navy underline underline-offset-4 hover:text-gys-label"
              >
                {MCA_CONTACT.phoneDisplay}
              </a>
            </p>
          </section>

          <section className="mt-14">
            <h2 className="font-serif text-3xl leading-tight text-gys-navy sm:text-4xl">
              Frequently asked questions
            </h2>
            <div className="mt-6 space-y-8">
              {MCA_FAQS.map((faq) => (
                <section key={faq.question}>
                  <h3 className="text-xl font-bold leading-snug text-gys-navy">{faq.question}</h3>
                  <p className="mt-3">{faq.answer}</p>
                </section>
              ))}
            </div>
          </section>

          <section className="mt-14">
            <h2 className="font-serif text-3xl leading-tight text-gys-navy sm:text-4xl">
              {MCA_CTA.title}
            </h2>
            <p className="mt-5">{MCA_CTA.body}</p>
            <p className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={MCA_CTA.submitHref}
                className="inline-flex items-center justify-center rounded-full border border-gys-gold bg-gys-gold px-8 py-3 text-lg font-bold text-gys-navy transition hover:border-gys-navy hover:bg-white"
              >
                {MCA_CTA.submitLabel}
              </a>
              <a
                href={MCA_CTA.calendlyHref}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center justify-center rounded-full border border-gys-navy bg-gys-navy px-8 py-3 text-lg font-bold text-white transition hover:bg-white hover:text-gys-navy"
              >
                {MCA_CTA.bookLabel}
              </a>
            </p>
            <p className="mt-5">
              {MCA_BROKER.contactLead}{" "}
              <a
                href={`mailto:${MCA_CONTACT.email}`}
                className="font-bold text-gys-navy underline underline-offset-4 hover:text-gys-label"
              >
                {MCA_CONTACT.email}
              </a>{" "}
              {MCA_BROKER.contactOr}{" "}
              <a
                href={MCA_CONTACT.phoneHref}
                className="font-bold text-gys-navy underline underline-offset-4 hover:text-gys-label"
              >
                {MCA_CONTACT.phoneDisplay}
              </a>
            </p>
          </section>

          <section className="mt-14 border-t border-gys-navy/15 pt-8 text-base leading-relaxed">
            <p className="font-bold text-gys-navy">{MCA_CONTACT.name}</p>
            <p className="mt-2">{MCA_CONTACT.street}</p>
            <p>{MCA_CONTACT.city}</p>
            <p className="mt-2">
              Tel.{" "}
              <a href={MCA_CONTACT.phoneHref} className="underline hover:text-gys-navy">
                {MCA_CONTACT.phoneDisplay}
              </a>
              {" · "}
              <a
                href={`mailto:${MCA_CONTACT.email}`}
                className="underline hover:text-gys-navy"
              >
                {MCA_CONTACT.email}
              </a>
            </p>
            <SiteDisclaimer />
          </section>
        </article>
      </main>
    </div>
  );
}
