import { useMemo, useState } from "react";
import { MISSING_TOKEN_MESSAGE, useBotGuard } from "../components/BotGuard";
import { SiteHeader } from "../components/SiteHeader";
import {
  BALANCE_RANGES,
  CREDIT_OPTIONS,
  FREQUENCY_OPTIONS,
  GOAL_OPTIONS,
  MORTGAGE_RANGES,
  OFFICE_PHONE_DISPLAY,
  OFFICE_PHONE_HREF,
  PAGE_HEADLINE,
  PAGE_SUBHEAD,
  PAYMENT_RANGES,
  PLAN_EMAIL,
  PROPERTY_OPTIONS,
  REVENUE_RANGES,
  TIMELINE_OPTIONS,
  USE_OPTIONS,
  VALUE_RANGES,
  YES_NO,
  buildStepIds,
} from "../lib/cashFlowPlan.js";

const STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
];

const CHOICE_STEPS = {
  use: { prompt: "How is the property used?", options: USE_OPTIONS, field: "use" },
  propertyType: { prompt: "What type of property is it?", options: PROPERTY_OPTIONS, field: "propertyType" },
  value: { prompt: "What is the estimated property value?", options: VALUE_RANGES, field: "valueId" },
  mortgage: { prompt: "What is the current mortgage balance?", options: MORTGAGE_RANGES, field: "mortgageId" },
  revenue: { prompt: "What is the business annual gross revenue?", options: REVENUE_RANGES, field: "revenueId" },
  shortTerm: {
    prompt: "Does your business have any short-term financing with daily or weekly payments (like a merchant cash advance)?",
    options: YES_NO,
    field: "shortTerm",
  },
  shortTermBalance: { prompt: "What is the rough total balance of that financing?", options: BALANCE_RANGES, field: "shortTermBalanceId" },
  paymentAmount: { prompt: "What is the rough payment?", options: PAYMENT_RANGES, field: "paymentAmountId" },
  paymentFrequency: { prompt: "Is that payment daily or weekly?", options: FREQUENCY_OPTIONS, field: "paymentFrequency" },
  credit: { prompt: "What is the estimated credit score?", options: CREDIT_OPTIONS, field: "creditId" },
  goal: { prompt: "What is the main goal?", options: GOAL_OPTIONS, field: "goal" },
  timeline: { prompt: "What is the timeline?", options: TIMELINE_OPTIONS, field: "timeline" },
  citizen: { prompt: "Are you a US citizen or permanent resident?", options: YES_NO, field: "citizen" },
};

function ChoiceButton({ selected, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl border-2 px-5 py-4 text-left text-xl leading-snug ${
        selected
          ? "border-gys-navy bg-gys-navy text-white"
          : "border-gys-navy/20 bg-white text-gys-navy"
      }`}
    >
      {children}
    </button>
  );
}

export function CashFlowPlanView() {
  const guard = useBotGuard();
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({ consent: false });
  const [plan, setPlan] = useState(null);
  const [emailed, setEmailed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const steps = useMemo(() => buildStepIds(answers), [answers]);
  const stepId = steps[index];
  const progress = Math.round(((index + 1) / steps.length) * 100);

  function choose(field, value) {
    setAnswers((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function goNext() {
    if (index < steps.length - 1) setIndex((current) => current + 1);
  }

  function goBack() {
    setError("");
    if (index === 0) {
      setStarted(false);
      return;
    }
    setIndex((current) => current - 1);
  }

  async function submitPlan(event) {
    event.preventDefault();
    if (!answers.consent) {
      setError("Please check the box so we can call or text you.");
      return;
    }
    if (guard.missingToken) {
      setError(MISSING_TOKEN_MESSAGE);
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/cash-flow-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, ...guard.fields() }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.plan) {
        throw new Error(payload.error || "We could not prepare your plan just now.");
      }
      setPlan(payload.plan);
      setEmailed(Boolean(payload.emailed));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const choice = CHOICE_STEPS[stepId];
  const ready = choice ? Boolean(answers[choice.field]) : true;

  return (
    <div className="min-h-screen bg-gys-cream text-gys-label">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-6 pb-20 pt-28">
        <p className="sticky top-[4.5rem] z-30 -mx-6 bg-gys-cream px-6 py-3 text-center text-2xl">
          <a href={OFFICE_PHONE_HREF} className="font-bold text-gys-navy">
            {OFFICE_PHONE_DISPLAY}
          </a>
        </p>
        {guard.honeypot}

        {!started && (
          <section className="mt-8 text-center">
            <h1 className="font-serif text-4xl leading-tight text-gys-navy sm:text-5xl">
              {PAGE_HEADLINE}
            </h1>
            <p className="mt-6 text-xl leading-relaxed">{PAGE_SUBHEAD}</p>
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="mt-10 w-full rounded-full bg-gys-navy px-8 py-4 text-xl font-bold text-white"
            >
              Start
            </button>
          </section>
        )}

        {started && !plan && (
          <section className="mt-8">
            <div className="h-3 overflow-hidden rounded-full bg-white">
              <div className="h-full bg-gys-navy" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-3 text-base text-gys-muted">
              Question {index + 1} of {steps.length}
            </p>
            <button type="button" onClick={goBack} className="mt-4 text-lg font-bold text-gys-navy">
              Back
            </button>

            {choice && (
              <div className="mt-6">
                <h2 className="font-serif text-3xl leading-tight text-gys-navy">{choice.prompt}</h2>
                <div className="mt-6 space-y-3">
                  {choice.options.map((option) => (
                    <ChoiceButton
                      key={option.id}
                      selected={answers[choice.field] === option.id}
                      onClick={() => choose(choice.field, option.id)}
                    >
                      {option.label}
                    </ChoiceButton>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={goNext}
                  className="mt-8 w-full rounded-full bg-gys-gold px-8 py-4 text-xl font-bold text-gys-navy disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}

            {stepId === "address" && (
              <form
                className="mt-6 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  goNext();
                }}
              >
                <h2 className="font-serif text-3xl leading-tight text-gys-navy">What is the property address?</h2>
                <label className="block text-lg font-bold">
                  Street
                  <input required name="street" value={answers.street || ""} onChange={(event) => choose("street", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 px-4 py-4 text-xl" />
                </label>
                <label className="block text-lg font-bold">
                  City
                  <input required name="city" value={answers.city || ""} onChange={(event) => choose("city", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 px-4 py-4 text-xl" />
                </label>
                <label className="block text-lg font-bold">
                  State
                  <select required name="state" value={answers.state || ""} onChange={(event) => choose("state", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 bg-white px-4 py-4 text-xl">
                    <option value="">Select</option>
                    {STATES.map((state) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-lg font-bold">
                  Zip
                  <input required name="zip" value={answers.zip || ""} onChange={(event) => choose("zip", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 px-4 py-4 text-xl" />
                </label>
                <button type="submit" className="w-full rounded-full bg-gys-gold px-8 py-4 text-xl font-bold text-gys-navy">
                  Next
                </button>
              </form>
            )}

            {stepId === "contact" && (
              <form className="mt-6 space-y-4" onSubmit={submitPlan}>
                <h2 className="font-serif text-3xl leading-tight text-gys-navy">Where should we send your plan?</h2>
                <label className="block text-lg font-bold">
                  Name
                  <input required name="name" value={answers.name || ""} onChange={(event) => choose("name", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 px-4 py-4 text-xl" />
                </label>
                <label className="block text-lg font-bold">
                  Business name
                  <input required name="businessName" value={answers.businessName || ""} onChange={(event) => choose("businessName", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 px-4 py-4 text-xl" />
                </label>
                <label className="block text-lg font-bold">
                  Email
                  <input required type="email" name="email" value={answers.email || ""} onChange={(event) => choose("email", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 px-4 py-4 text-xl" />
                </label>
                <label className="block text-lg font-bold">
                  Phone
                  <input required type="tel" name="phone" value={answers.phone || ""} onChange={(event) => choose("phone", event.target.value)} className="mt-2 w-full rounded-xl border-2 border-gys-navy/20 px-4 py-4 text-xl" />
                </label>
                <label className="flex items-start gap-4 text-lg leading-relaxed">
                  <input
                    required
                    type="checkbox"
                    checked={Boolean(answers.consent)}
                    onChange={(event) => choose("consent", event.target.checked)}
                    className="mt-1 h-6 w-6 shrink-0"
                  />
                  <span>
                    I agree that GYS Mortgage may call and text me, including with an autodialer, at this number about my request. Consent is not a condition of any service. Message and data rates may apply. Reply STOP to opt out. See the{" "}
                    <a href="/privacy-policy" className="underline">privacy policy</a> and{" "}
                    <a href="/terms-disclaimer" className="underline">terms</a>.
                  </span>
                </label>
                {guard.widget}
                {error && <p className="text-lg font-bold text-red-700">{error}</p>}
                <button type="submit" disabled={submitting} className="w-full rounded-full bg-gys-navy px-8 py-4 text-xl font-bold text-white disabled:opacity-50">
                  {submitting ? "Preparing your plan" : "See my plan"}
                </button>
              </form>
            )}
          </section>
        )}

        {plan && (
          <section className="mt-8 space-y-6 text-lg leading-relaxed">
            <h1 className="font-serif text-4xl leading-tight text-gys-navy">Your plan</h1>
            {!emailed && (
              <p>We could not email the plan just now. It is on this page. Call {OFFICE_PHONE_DISPLAY}.</p>
            )}
            {emailed && <p>We also emailed this plan to you.</p>}
            <p>{plan.equityText}</p>
            <p>{plan.accessText}</p>
            {plan.cashFlow && <p>{plan.cashFlow.text}</p>}
            <div>
              <h2 className="font-serif text-2xl text-gys-navy">Next steps</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-6">
                {plan.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <p>
              Call{" "}
              <a href={plan.phoneHref} className="font-bold text-gys-navy underline">
                {plan.phoneDisplay}
              </a>{" "}
              or email{" "}
              <a href={`mailto:${plan.email || PLAN_EMAIL}`} className="font-bold text-gys-navy underline">
                {plan.email || PLAN_EMAIL}
              </a>
              .
            </p>
            <p className="rounded-2xl border-2 border-gys-navy bg-white p-5 text-xl font-bold leading-relaxed">
              {plan.disclaimer}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
