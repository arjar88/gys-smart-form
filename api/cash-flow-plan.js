import { FROM_EMAIL, WORKER_EMAIL, sendEmail } from "../server/lib/email.js";
import { createLogger } from "../server/lib/logger.js";
import { POTENTIAL_LEAD_STAGE_ID, addDealNote, createDeal } from "../server/lib/pipedrive-deals.js";
import { findOrCreateBorrower } from "../server/lib/pipedrive-persons.js";
import { checkBotSignals, screenRequest } from "../server/lib/spam-guard.js";
import {
  BALANCE_RANGES,
  MORTGAGE_RANGES,
  VALUE_RANGES,
  applyNarrative,
  buildInternalEmail,
  buildPlan,
  buildVisitorEmail,
  rangeMidpoint,
  validateAnswers,
} from "../src/lib/cashFlowPlan.js";

const log = createLogger("cash-flow-plan");

async function withOptionalNarrative(plan) {
  if (process.env.CASH_FLOW_PLAN_USE_LLM !== "true" || !process.env.OPENAI_API_KEY) {
    return plan;
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o",
        instructions:
          "Rewrite the property cash flow plan sentences in plain language. Keep every dollar amount exactly as written. Do not add a rate, a percentage, a term, or an approval. Do not say the company lends. Return JSON with equityText, accessText, and cashFlowText.",
        input: JSON.stringify({
          equityText: plan.equityText,
          accessText: plan.accessText,
          cashFlowText: plan.cashFlow?.text || "",
        }),
        text: { format: { type: "json_object" } },
      }),
    });
    if (!response.ok) return plan;
    const data = await response.json();
    const content = data.output_text;
    if (!content) return plan;
    return applyNarrative(plan, JSON.parse(content));
  } catch (err) {
    log.error("Optional plan narrative failed", err);
    return plan;
  }
}

function pipedrivePropertyType(answers) {
  if (answers.use === "live") return "Primary Residence";
  if (answers.use === "land") return "Ground-Up Construction";
  const map = {
    "1-4": "Residential Investment",
    "5plus": "Multifamily",
    retail: "Commercial",
    office: "Commercial",
    industrial: "Commercial",
    mixed: "Mixed Use",
    other: "Other",
  };
  return map[answers.propertyType] || "Other";
}

function midpointId(list, id) {
  const range = list.find((item) => item.id === id);
  return range ? rangeMidpoint(range).value : 0;
}

async function createPipedriveLead(answers, internal) {
  const apiToken = process.env.PIPEDRIVE_API_KEY;
  if (!apiToken) {
    log.info("Pipedrive key is not set, skipping lead create");
    return { created: false };
  }

  const borrower = await findOrCreateBorrower(
    answers.name,
    answers.phone,
    answers.email,
    answers.businessName,
    apiToken
  );
  const payload = {
    business_name: answers.businessName,
    borrower_name: answers.name,
    borrower_phone: answers.phone,
    borrower_email: answers.email,
    property_address: [answers.street, answers.city, answers.state].filter(Boolean).join(", "),
    property_estimated_value: String(midpointId(VALUE_RANGES, answers.valueId)),
    debt_on_property: String(midpointId(MORTGAGE_RANGES, answers.mortgageId)),
    property_type: pipedrivePropertyType(answers),
    zip_code: answers.zip,
    loan_amount_request: "",
    referral_partner_name: "Cash flow plan",
    notes: internal.flags.length
      ? internal.flags.map((flag) => flag.message).join("\n")
      : "No internal flags",
  };
  const dealId = await createDeal(
    payload,
    borrower.personId,
    borrower.orgId,
    null,
    apiToken,
    POTENTIAL_LEAD_STAGE_ID
  );
  const noteId = await addDealNote(payload, dealId, apiToken, [], "Cash flow plan");
  log.info("Pipedrive cash flow lead created", { dealId, noteId, flags: internal.flags.map((flag) => flag.code) });
  return { created: true, dealId };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const answers = req.body?.answers || {};
    const problem = validateAnswers(answers);
    if (problem) return res.status(400).json({ error: problem });

    const check = await screenRequest(req, checkBotSignals(req.body));
    const plan = await withOptionalNarrative(buildPlan(answers));
    if (check.spam) {
      log.warn("Blocked spam cash flow plan", { reasons: check.reasons, ip: check.ip });
      return res.status(200).json({ ok: true, emailed: false, plan });
    }

    const visitor = buildVisitorEmail(answers, plan);
    const internal = buildInternalEmail(answers, plan);

    let emailed = true;
    try {
      await sendEmail({
        from: FROM_EMAIL,
        to: answers.email,
        replyTo: WORKER_EMAIL,
        subject: visitor.subject,
        text: visitor.text,
      });
      await sendEmail({
        from: FROM_EMAIL,
        to: WORKER_EMAIL,
        replyTo: answers.email,
        subject: internal.subject,
        text: internal.text,
        html: internal.html,
      });
    } catch (err) {
      emailed = false;
      log.error("Cash flow plan email failed", err);
    }

    let pipedrive = { created: false };
    try {
      pipedrive = await createPipedriveLead(answers, internal);
    } catch (err) {
      log.error("Cash flow plan Pipedrive lead failed", err);
    }

    return res.status(200).json({
      ok: true,
      emailed,
      pipedrive: pipedrive.created,
      plan,
    });
  } catch (err) {
    log.error("Cash flow plan failed", err);
    return res.status(500).json({
      error: "We could not prepare your plan just now. Call (754) 331-7905.",
    });
  }
}
