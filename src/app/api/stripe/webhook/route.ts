// Stripe tells the site here when a card payment goes through (or a checkout expires).
// Every message is checked with STRIPE_WEBHOOK_SECRET, so it can't be faked.
import { NextResponse } from "next/server";
import { serverDb, serverRepo } from "@/lib/supabase/server";
import { siteBase } from "@/lib/email/send";
import { markPaid, stripeSettings, verifyWebhook, type CheckoutSession } from "@/lib/stripe";
import { afterPaid } from "@/lib/payServer";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  const { webhookSecret } = stripeSettings();
  if (!verifyWebhook(raw, req.headers.get("stripe-signature") || "", webhookSecret)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const event = JSON.parse(raw) as { type: string; data: { object: CheckoutSession } };
    const s = event.data.object;
    const db = serverDb();
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const p = await markPaid(db, s);
      if (p) await afterPaid(db, serverRepo(), p, siteBase(req));
    } else if (event.type === "checkout.session.expired") {
      await db.from("payments").update({ status: "expired" }).eq("stripe_session_id", s.id).eq("status", "pending");
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("stripe webhook", e);
    // 500 makes Stripe try again later
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
