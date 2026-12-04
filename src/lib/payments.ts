// What a customer owes, worked out the same way everywhere (site, admin, emails).
import type { Booking } from "./data/types";

export type PaymentKind = "deposit" | "balance" | "manual";
export type Payment = {
  id: string;
  createdAt: string;
  bookingId: string;
  kind: PaymentKind;
  method: "card" | "cash" | "check" | "other";
  amount: number;
  status: "pending" | "paid" | "expired";
  paidAt: string | null;
  note: string;
};
export type Due = { kind: "deposit" | "balance"; amount: number; label: string };
export type PayInfo = { cardsOn: boolean; paid: number; due: Due | null; payments: Pick<Payment, "amount" | "kind" | "method" | "paidAt">[] };

export const paidTotal = (payments: Pick<Payment, "status" | "amount">[]) =>
  Math.round(payments.filter((p) => p.status === "paid").reduce((s, p) => s + Number(p.amount), 0) * 100) / 100;

/**
 * What can be paid online now:
 *  - a final price is set → whatever is left of it
 *  - no final price yet, nothing paid, an online estimate exists → the deposit (% of the low estimate)
 */
export function amountDue(b: Pick<Booking, "status" | "finalPrice" | "estimate">, paid: number, depositPct: number): Due | null {
  if (b.status === "cancelled") return null;
  if (b.finalPrice != null) {
    const left = Math.round((b.finalPrice - paid) * 100) / 100;
    return left >= 1 ? { kind: "balance", amount: left, label: paid > 0 ? "Remaining balance" : "Cleaning" } : null;
  }
  if (paid > 0 || !b.estimate || !(depositPct > 0) || b.status === "completed") return null;
  const amount = Math.round((b.estimate.low * Math.min(depositPct, 100)) / 100);
  return amount >= 1 ? { kind: "deposit", amount, label: "Deposit" } : null;
}

export const dollars = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
