/**
 * Illustrative share of estimated equity a visitor might access.
 * This is NOT a published LTV, rate, or approval.
 * Gabe must confirm or replace these numbers before launch.
 * low 0.35 and high 0.50 mean 35% to 50% of the rough equity estimate.
 */
export const ILLUSTRATIVE_EQUITY_ACCESS_SHARE = {
  low: 0.35,
  high: 0.5,
};

export const OFFICE_PHONE_DISPLAY = "(754) 331-7905";
export const OFFICE_PHONE_HREF = "tel:+17543317905";
export const PLAN_EMAIL = "gabriel@gysmortgage.com";

export const PLAN_DISCLAIMER =
  "This is an estimate only. It is not an offer or a commitment to lend. No rates are quoted. Any financing is subject to underwriting.";

export const PAGE_TITLE = "Free Up Cash Flow With Your Property Plan";
export const PAGE_HEADLINE = "See how much cash flow your property could free up.";
export const PAGE_SUBHEAD = "Get your free personalized plan in 2 minutes.";

const BANNED_PATTERNS = [
  /mca payoff/i,
  /debt relief/i,
  /consolidat/i,
  /restructur/i,
  /settlement/i,
  /\bwe lend\b/i,
  /\bguarantee(?:d|s)?\b/i,
  /\bpre-?approved\b/i,
  /\byou(?:'|’)?re approved\b/i,
  /\byou are approved\b/i,
  /\bapproved for\b/i,
  /\bguaranteed approval\b/i,
  /\binterest rate\b/i,
  /\bapr\b/i,
  /\bprime\s*\+/i,
  /\d+(?:\.\d+)?\s*%/,
];

export function containsBannedLanguage(text) {
  return BANNED_PATTERNS.some((pattern) => pattern.test(String(text || "")));
}

export function assertVisitorSafe(value) {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  if (containsBannedLanguage(text)) {
    throw new Error("Plan copy failed the language check.");
  }
  return value;
}

function dollarAmounts(text) {
  return String(text || "").match(/\$[\d,]+/g) || [];
}

/**
 * Keep a model rewrite only when it stays inside the template facts.
 * A failed check returns the original plan.
 */
export function applyNarrative(plan, candidate) {
  if (!candidate || typeof candidate !== "object") return plan;
  const next = {
    ...plan,
    equityText: String(candidate.equityText || plan.equityText),
    accessText: String(candidate.accessText || plan.accessText),
    cashFlow: plan.cashFlow
      ? { ...plan.cashFlow, text: String(candidate.cashFlowText || plan.cashFlow.text) }
      : plan.cashFlow,
  };
  const blob = [next.equityText, next.accessText, next.cashFlow?.text || ""].join("\n");
  if (containsBannedLanguage(blob)) return plan;

  const required = [formatDollars(plan.equity)];
  if (plan.equity > 0) {
    required.push(formatDollars(plan.accessLow), formatDollars(plan.accessHigh));
  }
  if (plan.cashFlow) required.push(formatDollars(plan.cashFlow.monthly));
  if (required.some((amount) => !blob.includes(amount))) return plan;

  const allowed = new Set(required);
  if (dollarAmounts(blob).some((amount) => !allowed.has(amount))) return plan;
  return next;
}

export function rangeMidpoint(range) {
  if (range.high == null) {
    return { value: range.low, openEnded: true };
  }
  return { value: (range.low + range.high) / 2, openEnded: false };
}

export function roundToThousand(amount) {
  return Math.round(amount / 1000) * 1000;
}

export function formatDollars(amount) {
  return Math.round(amount).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export const USE_OPTIONS = [
  { id: "investment", label: "Investment or rental" },
  { id: "business", label: "My business operates there" },
  { id: "mixed", label: "Mixed use" },
  { id: "live", label: "I live there" },
  { id: "land", label: "Vacant land or new construction" },
];

export const PROPERTY_OPTIONS = [
  { id: "1-4", label: "1–4 unit residential" },
  { id: "5plus", label: "5+ unit multifamily" },
  { id: "retail", label: "Retail" },
  { id: "office", label: "Office" },
  { id: "industrial", label: "Industrial or warehouse" },
  { id: "mixed", label: "Mixed use" },
  { id: "other", label: "Other" },
];

export const VALUE_RANGES = [
  { id: "under-250", label: "Under $250k", low: 0, high: 250000 },
  { id: "250-500", label: "$250k–$500k", low: 250000, high: 500000 },
  { id: "500-1m", label: "$500k–$1M", low: 500000, high: 1000000 },
  { id: "1-2m", label: "$1M–$2M", low: 1000000, high: 2000000 },
  { id: "2-5m", label: "$2M–$5M", low: 2000000, high: 5000000 },
  { id: "5m-plus", label: "$5M or more", low: 5000000, high: null },
];

export const MORTGAGE_RANGES = [
  { id: "none", label: "None, free and clear", low: 0, high: 0 },
  { id: "under-100", label: "Under $100k", low: 0, high: 100000 },
  { id: "100-250", label: "$100k–$250k", low: 100000, high: 250000 },
  { id: "250-500", label: "$250k–$500k", low: 250000, high: 500000 },
  { id: "500-1m", label: "$500k–$1M", low: 500000, high: 1000000 },
  { id: "1-2m", label: "$1M–$2M", low: 1000000, high: 2000000 },
  { id: "2m-plus", label: "$2M or more", low: 2000000, high: null },
];

export const REVENUE_RANGES = [
  { id: "under-250", label: "Under $250k" },
  { id: "250-500", label: "$250k–$500k" },
  { id: "500-1m", label: "$500k–$1M" },
  { id: "1-3m", label: "$1M–$3M" },
  { id: "3m-plus", label: "$3M or more" },
];

export const BALANCE_RANGES = [
  { id: "under-25", label: "Under $25k", low: 0, high: 25000 },
  { id: "25-50", label: "$25k–$50k", low: 25000, high: 50000 },
  { id: "50-100", label: "$50k–$100k", low: 50000, high: 100000 },
  { id: "100-250", label: "$100k–$250k", low: 100000, high: 250000 },
  { id: "250-plus", label: "$250k or more", low: 250000, high: null },
];

export const PAYMENT_RANGES = [
  { id: "under-100", label: "Under $100", low: 0, high: 100 },
  { id: "100-250", label: "$100–$250", low: 100, high: 250 },
  { id: "250-500", label: "$250–$500", low: 250, high: 500 },
  { id: "500-1000", label: "$500–$1,000", low: 500, high: 1000 },
  { id: "1000-plus", label: "$1,000 or more", low: 1000, high: null },
];

export const CREDIT_OPTIONS = [
  { id: "under-600", label: "Under 600" },
  { id: "600-649", label: "600–649" },
  { id: "650-699", label: "650–699" },
  { id: "700-749", label: "700–749" },
  { id: "750-plus", label: "750 or higher" },
];

export const GOAL_OPTIONS = [
  { id: "lower", label: "Lower my monthly payments" },
  { id: "capital", label: "Free up working capital" },
  { id: "line", label: "Line of credit for the business" },
  { id: "buy", label: "Buy or refinance property" },
  { id: "expand", label: "Expand the business" },
  { id: "other", label: "Other" },
];

export const TIMELINE_OPTIONS = [
  { id: "asap", label: "ASAP" },
  { id: "30", label: "Within 30 days" },
  { id: "1-3", label: "1–3 months" },
  { id: "explore", label: "Just exploring" },
];

export const YES_NO = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
];

export const FREQUENCY_OPTIONS = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
];

function byId(list, id) {
  return list.find((item) => item.id === id) || null;
}

export function buildFlags(answers) {
  const flags = [];
  if (answers.use === "live") {
    flags.push({
      code: "possible_primary_residence",
      message:
        "Possible primary residence. Flag for qualification review. This is not a decline.",
    });
  }
  if (answers.use === "land") {
    flags.push({
      code: "land_or_construction",
      message:
        "Vacant land or new construction. Simon needs the full address and zip.",
    });
  }
  if (answers.citizen === "no" && answers.propertyType !== "1-4") {
    flags.push({
      code: "outside_the_box",
      message:
        "Outside the box: not a US citizen or permanent resident, and the property is not 1–4 unit residential.",
    });
  }
  return flags;
}

export function estimateEquity(answers) {
  const value = byId(VALUE_RANGES, answers.valueId);
  const mortgage = byId(MORTGAGE_RANGES, answers.mortgageId);
  if (!value || !mortgage) {
    throw new Error("Choose a property value and a mortgage balance.");
  }
  const valueMid = rangeMidpoint(value);
  const mortgageMid = rangeMidpoint(mortgage);
  return {
    equity: valueMid.value - mortgageMid.value,
    openEnded: valueMid.openEnded || mortgageMid.openEnded,
    valueLabel: value.label,
    mortgageLabel: mortgage.label,
  };
}

export function monthlyOutflow(answers) {
  if (answers.shortTerm !== "yes") return null;
  const payment = byId(PAYMENT_RANGES, answers.paymentAmountId);
  if (!payment || (answers.paymentFrequency !== "daily" && answers.paymentFrequency !== "weekly")) {
    return null;
  }
  const midpoint = rangeMidpoint(payment).value;
  const multiplier = answers.paymentFrequency === "daily" ? 30 : 4;
  return {
    monthly: midpoint * multiplier,
    frequency: answers.paymentFrequency,
    multiplier,
    label: payment.label,
  };
}

export function buildPlan(answers) {
  const equityInfo = estimateEquity(answers);
  const equity = equityInfo.equity;
  const positiveEquity = Math.max(0, equity);
  const accessLow = roundToThousand(positiveEquity * ILLUSTRATIVE_EQUITY_ACCESS_SHARE.low);
  const accessHigh = roundToThousand(positiveEquity * ILLUSTRATIVE_EQUITY_ACCESS_SHARE.high);
  const outflow = monthlyOutflow(answers);

  const equitySentence = equityInfo.openEnded
    ? `Rough equity estimate: ${formatDollars(equity)}. An open-ended range uses its low end, so the real amount may be higher.`
    : `Rough equity estimate: ${formatDollars(equity)}. This uses the midpoint of each range you selected.`;

  const accessSentence =
    positiveEquity <= 0
      ? "The ranges you selected do not show remaining equity, so this illustration does not show an amount you could access."
      : `Could potentially access about ${formatDollars(accessLow)} to ${formatDollars(accessHigh)}. This is a rough illustration from your equity estimate, not a quote.`;

  let cashFlow = null;
  if (outflow) {
    const period = outflow.frequency === "daily" ? "daily amount by 30" : "weekly amount by 4";
    cashFlow = {
      monthly: outflow.monthly,
      text: `Your selected ${outflow.frequency} payment (${outflow.label}) is about ${formatDollars(outflow.monthly)} a month. We multiplied the ${period}. Moving that frequent payment into one longer-term, property-backed loan or line of credit could leave more of that money in the business each month. This plan does not quote a new payment.`,
    };
  }

  const plan = {
    equity,
    equityText: equitySentence,
    accessLow,
    accessHigh,
    accessText: accessSentence,
    cashFlow,
    nextSteps: [
      "A broker at GYS Mortgage reads your answers.",
      "We may ask for a few documents about the property.",
      "If a lender may be a fit, we arrange a conversation. GYS Mortgage does not make the credit decision.",
    ],
    phoneDisplay: OFFICE_PHONE_DISPLAY,
    phoneHref: OFFICE_PHONE_HREF,
    email: PLAN_EMAIL,
    disclaimer: PLAN_DISCLAIMER,
  };

  assertVisitorSafe(plan);
  return plan;
}

export function buildStepIds(answers) {
  const steps = ["use", "propertyType", "address", "value", "mortgage", "revenue", "shortTerm"];
  if (answers.shortTerm === "yes") {
    steps.push("shortTermBalance", "paymentAmount", "paymentFrequency");
  }
  steps.push("credit", "goal", "timeline", "citizen", "contact");
  return steps;
}

function labelOf(list, id) {
  return byId(list, id)?.label || "Not answered";
}

export function answerRows(answers) {
  const address = [answers.street, answers.city, answers.state, answers.zip]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(", ");
  return [
    ["How the property is used", labelOf(USE_OPTIONS, answers.use)],
    ["Property type", labelOf(PROPERTY_OPTIONS, answers.propertyType)],
    ["Address", address || "Not answered"],
    ["Estimated property value", labelOf(VALUE_RANGES, answers.valueId)],
    ["Current mortgage balance", labelOf(MORTGAGE_RANGES, answers.mortgageId)],
    ["Business annual gross revenue", labelOf(REVENUE_RANGES, answers.revenueId)],
    ["Short-term financing with daily or weekly payments", labelOf(YES_NO, answers.shortTerm)],
    ["Rough balance of that financing", answers.shortTerm === "yes" ? labelOf(BALANCE_RANGES, answers.shortTermBalanceId) : "Not asked"],
    ["Rough payment", answers.shortTerm === "yes" ? labelOf(PAYMENT_RANGES, answers.paymentAmountId) : "Not asked"],
    ["Payment timing", answers.shortTerm === "yes" ? labelOf(FREQUENCY_OPTIONS, answers.paymentFrequency) : "Not asked"],
    ["Estimated credit score", labelOf(CREDIT_OPTIONS, answers.creditId)],
    ["Main goal", labelOf(GOAL_OPTIONS, answers.goal)],
    ["Timeline", labelOf(TIMELINE_OPTIONS, answers.timeline)],
    ["US citizen or permanent resident", labelOf(YES_NO, answers.citizen)],
    ["Name", answers.name || ""],
    ["Business name", answers.businessName || ""],
    ["Email", answers.email || ""],
    ["Phone", answers.phone || ""],
    ["Consent to calls and texts", answers.consent ? "Yes" : "No"],
  ];
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildInternalEmail(answers, plan) {
  const flags = buildFlags(answers);
  const lines = [
    "Cash flow plan lead",
    "",
    "Answers",
    ...answerRows(answers).map(([label, value]) => `${label}: ${value}`),
    "",
    "Plan shown to the visitor",
    plan.equityText,
    plan.accessText,
    plan.cashFlow ? plan.cashFlow.text : "No frequent payment was entered.",
    "",
    "Internal flags (do not send to the visitor)",
  ];
  if (flags.length === 0) {
    lines.push("None");
  } else {
    flags.forEach((flag) => lines.push(`- ${flag.code}: ${flag.message}`));
  }

  const answerTable = answerRows(answers)
    .map(
      ([label, value]) =>
        `<tr><th style="text-align:left;padding:8px;border:1px solid #ccc;">${escapeHtml(label)}</th><td style="padding:8px;border:1px solid #ccc;">${escapeHtml(value)}</td></tr>`
    )
    .join("");
  const flagTable = flags.length
    ? flags
        .map(
          (flag) =>
            `<tr><td style="padding:8px;border:1px solid #ccc;">${escapeHtml(flag.code)}</td><td style="padding:8px;border:1px solid #ccc;">${escapeHtml(flag.message)}</td></tr>`
        )
        .join("")
    : `<tr><td colspan="2" style="padding:8px;border:1px solid #ccc;">None</td></tr>`;
  const html = `<!doctype html><html><body style="font-family:Georgia,serif;color:#131e3d;">
<p><strong>Internal only. Do not send this email to the visitor.</strong></p>
<h1>Cash flow plan lead</h1>
<table style="border-collapse:collapse;width:100%;">${answerTable}</table>
<h2>Plan shown to the visitor</h2>
<p>${escapeHtml(plan.equityText)}</p>
<p>${escapeHtml(plan.accessText)}</p>
<p>${escapeHtml(plan.cashFlow ? plan.cashFlow.text : "No frequent payment was entered.")}</p>
<h2>Internal flags (do not send to the visitor)</h2>
<table style="border-collapse:collapse;width:100%;">${flagTable}</table>
</body></html>`;

  return {
    subject: `Cash flow plan lead: ${answers.businessName || answers.name || "New inquiry"}`,
    text: lines.join("\n"),
    html,
    flags,
  };
}

export function buildVisitorEmail(answers, plan) {
  const lines = [
    `Hello ${answers.name || "there"},`,
    "",
    "Here is your property cash flow plan.",
    "",
    plan.equityText,
    plan.accessText,
    plan.cashFlow ? plan.cashFlow.text : "",
    "",
    "Next steps",
    ...plan.nextSteps.map((step, index) => `${index + 1}. ${step}`),
    "",
    `Call ${plan.phoneDisplay} or email ${plan.email}.`,
    "",
    plan.disclaimer,
  ].filter((line) => line !== "");
  const email = {
    subject: "Your property cash flow plan",
    text: lines.join("\n"),
  };
  assertVisitorSafe(email.text);
  return email;
}

export function validateAnswers(answers) {
  const required = [
    "use",
    "propertyType",
    "street",
    "city",
    "state",
    "zip",
    "valueId",
    "mortgageId",
    "revenueId",
    "shortTerm",
    "creditId",
    "goal",
    "timeline",
    "citizen",
    "name",
    "businessName",
    "email",
    "phone",
  ];
  for (const key of required) {
    if (!String(answers?.[key] || "").trim()) {
      return "Please answer every question.";
    }
  }
  if (answers.shortTerm === "yes") {
    if (!answers.shortTermBalanceId || !answers.paymentAmountId || !answers.paymentFrequency) {
      return "Please answer the payment questions.";
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email)) {
    return "Please enter a valid email address.";
  }
  if (!answers.consent) {
    return "Please check the box so we can call or text you.";
  }
  return "";
}
