import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { amountDue, paidTotal } from "../src/lib/payments";
import { checkoutParams, formEncode, verifyWebhook } from "../src/lib/stripe";
import { ownerPaymentEmail, paymentReceivedEmail, paymentRequestEmail } from "../src/lib/email/templates";
import type { Booking } from "../src/lib/data/types";

const b: Booking = {
  id: "11111111-1111-1111-1111-111111111111", ref: "B-ABC123", manageToken: "tok123", status: "requested", createdAt: "2027-03-01T12:00:00Z",
  start: "2027-03-02T14:00:00.000Z", end: "2027-03-02T16:30:00.000Z", blockEnd: "2027-03-02T17:00:00.000Z", crew: 1,
  customer: { name: "Pat Smith", email: "pat@example.com", phone: "610-555-0100", street: "2 Main St", city: "Phoenixville", zip: "19460", whatsapp: false },
  service: { type: "deep", sizeBand: "m", bedrooms: 3, bathrooms: 2, frequency: "once", extras: [] },
  estimate: { low: 190, high: 230, total: 210 }, finalPrice: null, access: "", notes: "", adminNotes: "", source: "web", quoteId: null,
};

describe("what the customer owes", () => {
  it("offers a deposit of the low estimate before a price is set, and nothing more once paid", () => {
    expect(amountDue(b, 0, 20)).toEqual({ kind: "deposit", amount: 38, label: "Deposit" });
    expect(amountDue(b, 38, 20)).toBeNull();
    expect(amountDue(b, 0, 0)).toBeNull();
    expect(amountDue({ ...b, estimate: null }, 0, 20)).toBeNull();
  });
  it("asks for the rest once a final price is set", () => {
    expect(amountDue({ ...b, finalPrice: 200 }, 38, 20)).toEqual({ kind: "balance", amount: 162, label: "Remaining balance" });
    expect(amountDue({ ...b, finalPrice: 200 }, 0, 20)).toEqual({ kind: "balance", amount: 200, label: "Cleaning" });
    expect(amountDue({ ...b, finalPrice: 200, status: "completed" }, 150, 20)?.amount).toBe(50);
    expect(amountDue({ ...b, finalPrice: 200 }, 200, 20)).toBeNull();
    expect(amountDue({ ...b, finalPrice: 200, status: "cancelled" }, 0, 20)).toBeNull();
  });
  it("only counts payments that went through", () => {
    expect(paidTotal([{ status: "paid", amount: 38 }, { status: "pending", amount: 162 }, { status: "paid", amount: 10.5 }])).toBe(48.5);
  });
});

describe("Stripe", () => {
  it("encodes checkout details the way Stripe expects, in cents", () => {
    const p = checkoutParams(b, { kind: "deposit", amount: 38, label: "Deposit" }, "pay-1", "Deep clean on Tue, Mar 2", "https://x.com/manage/?ref=B-ABC123&token=tok123");
    const body = formEncode(p).join("&");
    expect(body).toContain("line_items%5B0%5D%5Bprice_data%5D%5Bunit_amount%5D=3800");
    expect(body).toContain("metadata%5Bbooking_id%5D=11111111-1111-1111-1111-111111111111");
    expect(p.success_url).toBe("https://x.com/manage/?ref=B-ABC123&token=tok123&paid={CHECKOUT_SESSION_ID}");
    expect(body).toContain("customer_email=pat%40example.com");
    expect(formEncode(checkoutParams({ ...b, customer: { ...b.customer, email: "" } }, { kind: "deposit", amount: 38, label: "Deposit" }, "p", "x", "https://x/m")).join("&")).not.toContain("customer_email");
  });
  it("accepts only correctly signed, recent webhook messages", () => {
    const secret = "whsec_test", raw = '{"type":"checkout.session.completed"}', now = 1_800_000_000_000, t = now / 1000;
    const sig = createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex");
    expect(verifyWebhook(raw, `t=${t},v1=${sig}`, secret, now)).toBe(true);
    expect(verifyWebhook(raw + " ", `t=${t},v1=${sig}`, secret, now)).toBe(false);
    expect(verifyWebhook(raw, `t=${t},v1=${sig}`, "whsec_other", now)).toBe(false);
    expect(verifyWebhook(raw, `t=${t},v1=${sig}`, secret, now + 3600_000)).toBe(false);
    expect(verifyWebhook(raw, "", secret, now)).toBe(false);
    expect(verifyWebhook(raw, `t=${t},v1=${sig}`, "", now)).toBe(false);
  });
});

describe("payment emails", () => {
  const p = { id: "p1", createdAt: "", bookingId: b.id, kind: "deposit" as const, method: "card" as const, amount: 38, status: "paid" as const, paidAt: "", note: "" };
  it("read sensibly", () => {
    const r = paymentReceivedEmail(b, p, null, "America/New_York", "https://x");
    expect(r.subject).toBe("Payment received: $38 (B-ABC123)");
    expect(r.text).toContain("deposit of $38");
    const q = paymentRequestEmail({ ...b, finalPrice: 200 }, { kind: "balance", amount: 162, label: "Remaining balance" }, "America/New_York", "https://x");
    expect(q.text).toContain("Pay $162 by card: https://x/manage/?ref=B-ABC123&token=tok123");
    const o = ownerPaymentEmail(b, p, 38, "America/New_York", "https://x");
    expect(o.text).toContain("Final price: not set yet");
    for (const e of [r, q, o]) expect(e.text + e.html).not.toContain("undefined");
  });
});
