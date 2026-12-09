import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../server/lib/email.js", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, sendEmail: vi.fn(async () => ({ id: "test-email" })) };
});

vi.mock("../server/lib/pipedrive-persons.js", () => ({
  findOrCreateBorrower: vi.fn(async () => ({ personId: 11, orgId: 22 })),
}));

vi.mock("../server/lib/pipedrive-deals.js", () => ({
  POTENTIAL_LEAD_STAGE_ID: 54,
  createDeal: vi.fn(async () => 99),
  addDealNote: vi.fn(async () => 100),
}));

import handler from "../api/cash-flow-plan.js";
import { sendEmail, WORKER_EMAIL } from "../server/lib/email.js";
import { createDeal, addDealNote, POTENTIAL_LEAD_STAGE_ID } from "../server/lib/pipedrive-deals.js";
import { findOrCreateBorrower } from "../server/lib/pipedrive-persons.js";

const answers = {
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

function mockRes() {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  res.setHeader = vi.fn();
  return res;
}

function request(body) {
  return { method: "POST", body, headers: {} };
}

describe("cash flow plan api", () => {
  beforeEach(() => {
    vi.mocked(sendEmail).mockClear();
    vi.mocked(createDeal).mockClear();
    vi.mocked(addDealNote).mockClear();
    vi.mocked(findOrCreateBorrower).mockClear();
    delete process.env.PIPEDRIVE_API_KEY;
    delete process.env.CASH_FLOW_PLAN_USE_LLM;
    delete process.env.TURNSTILE_SECRET_KEY;
  });

  it("rejects a request that is not POST", async () => {
    const res = mockRes();
    await handler({ method: "GET", body: {}, headers: {} }, res);
    expect(res.status).toHaveBeenCalledWith(405);
  });

  it("emails the visitor and Gabe, and does not put flags in the response", async () => {
    const res = mockRes();
    await handler(
      request({
        answers: { ...answers, use: "land", citizen: "no", propertyType: "office" },
        startedAt: Date.now() - 20000,
        website: "",
      }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload.plan.cashFlow.monthly).toBe(375 * 30);
    expect(JSON.stringify(payload)).not.toContain("land_or_construction");
    expect(JSON.stringify(payload)).not.toContain("Simon");
    expect(payload.plan.disclaimer).toMatch(/estimate only/i);
    expect(JSON.stringify(payload.plan)).not.toMatch(/\d+(?:\.\d+)?\s*%/);

    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(sendEmail.mock.calls[0][0].to).toBe("ada@example.com");
    expect(sendEmail.mock.calls[0][0].text).not.toContain("land_or_construction");
    expect(sendEmail.mock.calls[1][0].to).toBe(WORKER_EMAIL);
    expect(sendEmail.mock.calls[1][0].html).toContain("land_or_construction");
    expect(sendEmail.mock.calls[1][0].html).toContain("outside_the_box");
    expect(sendEmail.mock.calls[1][0].html).toContain("<table");
    expect(createDeal).not.toHaveBeenCalled();
  });

  it("still returns a plan when the submission looks like spam, without emailing", async () => {
    const res = mockRes();
    await handler(request({ answers, website: "https://spam.example" }), res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].plan.equity).toBe(1125000);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("creates a Pipedrive lead when the key is set", async () => {
    process.env.PIPEDRIVE_API_KEY = "test-key";
    const res = mockRes();
    await handler(request({ answers, startedAt: Date.now() - 20000, website: "" }), res);
    expect(findOrCreateBorrower).toHaveBeenCalled();
    expect(createDeal).toHaveBeenCalledWith(
      expect.objectContaining({ business_name: "Owner Co" }),
      11,
      22,
      null,
      "test-key",
      POTENTIAL_LEAD_STAGE_ID
    );
    expect(addDealNote).toHaveBeenCalled();
    expect(res.json.mock.calls[0][0].pipedrive).toBe(true);
  });

  it("returns the plan when email fails", async () => {
    vi.mocked(sendEmail).mockRejectedValueOnce(new Error("RESEND_API_KEY is not configured."));
    const res = mockRes();
    await handler(request({ answers, startedAt: Date.now() - 20000, website: "" }), res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0].emailed).toBe(false);
    expect(res.json.mock.calls[0][0].plan.disclaimer).toMatch(/not an offer/i);
  });
});
