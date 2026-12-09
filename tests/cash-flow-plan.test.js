import { describe, expect, it } from "vitest";
import {
  ILLUSTRATIVE_EQUITY_ACCESS_SHARE,
  PLAN_DISCLAIMER,
  applyNarrative,
  buildFlags,
  buildInternalEmail,
  buildPlan,
  buildVisitorEmail,
  containsBannedLanguage,
  estimateEquity,
  formatDollars,
  monthlyOutflow,
  roundToThousand,
} from "../src/lib/cashFlowPlan.js";
import { stageFromLocation } from "../src/routing.js";

const yesAnswers = {
  use: "investment",
  propertyType: "retail",
  street: "500 East Broward Blvd",
  city: "Fort Lauderdale",
  state: "FL",
  zip: "33394",
  valueId: "1-2m",
  mortgageId: "250-500",
  revenueId: "500-1m",
  shortTerm: "yes",
  shortTermBalanceId: "50-100",
  paymentAmountId: "250-500",
  paymentFrequency: "daily",
  creditId: "650-699",
  goal: "capital",
  timeline: "30",
  citizen: "yes",
  name: "Ada Owner",
  businessName: "Owner Co",
  email: "ada@example.com",
  phone: "7545550100",
  consent: true,
};

describe("cash flow plan", () => {
  it("routes the shareable urls", () => {
    expect(stageFromLocation({ pathname: "/cash-flow-plan", hash: "" })).toBe("cashFlowPlan");
    expect(stageFromLocation({ pathname: "/plan", hash: "" })).not.toBe("cashFlowPlan");
  });

  it("estimates equity from range midpoints", () => {
    const { equity } = estimateEquity(yesAnswers);
    expect(equity).toBe(1500000 - 375000);
    const plan = buildPlan(yesAnswers);
    expect(plan.equity).toBe(1125000);
    expect(plan.accessLow).toBe(
      roundToThousand(1125000 * ILLUSTRATIVE_EQUITY_ACCESS_SHARE.low)
    );
    expect(plan.accessHigh).toBe(
      roundToThousand(1125000 * ILLUSTRATIVE_EQUITY_ACCESS_SHARE.high)
    );
    expect(plan.cashFlow.monthly).toBe(375 * 30);
    expect(
      monthlyOutflow({ ...yesAnswers, paymentFrequency: "weekly", paymentAmountId: "100-250" }).monthly
    ).toBe(175 * 4);
  });

  it("flags primary residence, land, and outside-the-box files", () => {
    expect(buildFlags({ use: "live", propertyType: "1-4", citizen: "yes" }).map((flag) => flag.code)).toEqual([
      "possible_primary_residence",
    ]);
    expect(buildFlags({ use: "land", propertyType: "retail", citizen: "yes" }).map((flag) => flag.code)).toEqual([
      "land_or_construction",
    ]);
    expect(buildFlags({ use: "business", propertyType: "office", citizen: "no" }).map((flag) => flag.code)).toEqual([
      "outside_the_box",
    ]);
    expect(buildFlags({ use: "investment", propertyType: "1-4", citizen: "no" })).toEqual([]);
  });

  it("blocks banned language and does not quote rates", () => {
    expect(containsBannedLanguage("This is debt relief and a settlement.")).toBe(true);
    expect(containsBannedLanguage("We lend at 12% interest rate.")).toBe(true);
    expect(containsBannedLanguage(PLAN_DISCLAIMER)).toBe(false);
    const plan = buildPlan(yesAnswers);
    const email = buildVisitorEmail(yesAnswers, plan);
    const visible = JSON.stringify(plan) + email.text;
    expect(containsBannedLanguage(visible)).toBe(false);
    expect(visible).not.toMatch(/\d+(?:\.\d+)?\s*%/);
    expect(visible).not.toMatch(/interest rate|apr|we lend|guarantee|approved for/i);
    expect(email.text).toContain(formatDollars(plan.cashFlow.monthly));
    expect(email.text).not.toContain("possible_primary_residence");
    expect(email.text).not.toContain("Simon");
  });

  it("drops a model rewrite that adds a rate, a banned phrase, or a new amount", () => {
    const plan = buildPlan(yesAnswers);
    const safe = applyNarrative(plan, {
      equityText: plan.equityText,
      accessText: plan.accessText,
      cashFlowText: plan.cashFlow.text,
    });
    expect(safe.equityText).toBe(plan.equityText);

    const rated = applyNarrative(plan, {
      equityText: `${plan.equityText} The rate is 8%.`,
      accessText: plan.accessText,
      cashFlowText: plan.cashFlow.text,
    });
    expect(rated).toBe(plan);

    const banned = applyNarrative(plan, {
      equityText: plan.equityText,
      accessText: "This is a debt relief settlement.",
      cashFlowText: plan.cashFlow.text,
    });
    expect(banned).toBe(plan);

    const invented = applyNarrative(plan, {
      equityText: plan.equityText,
      accessText: `${plan.accessText} Also $9,999,999.`,
      cashFlowText: plan.cashFlow.text,
    });
    expect(invented).toBe(plan);
  });

  it("keeps flags in the internal email and out of the visitor plan", () => {
    const answers = { ...yesAnswers, use: "live", propertyType: "office", citizen: "no" };
    const plan = buildPlan(answers);
    const internal = buildInternalEmail(answers, plan);
    expect(internal.html).toContain("<table");
    expect(internal.html).toContain("possible_primary_residence");
    expect(internal.html).toContain("outside_the_box");
    expect(internal.text).toContain("Internal flags (do not send to the visitor)");
    expect(JSON.stringify(plan)).not.toContain("possible_primary_residence");
    expect(JSON.stringify(plan)).not.toContain("outside_the_box");
  });
});
