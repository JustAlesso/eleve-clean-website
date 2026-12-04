// The public website's only server endpoint (live mode). Every request is
// validated by the same rules as the demo (src/lib/data/core.ts).
import { NextResponse } from "next/server";
import * as core from "@/lib/data/core";
import { serverDb, serverRepo } from "@/lib/supabase/server";
import { manageAvailabilityFor } from "@/lib/manageServer";
import { emailSettings, sendEmail, siteBase, toCustomer } from "@/lib/email/send";
import { customerEmail, ownerBookingEmail, ownerMessageEmail, ownerQuoteEmail, quoteReceivedEmail } from "@/lib/email/templates";
import type { Booking } from "@/lib/data/types";
import { confirmCheckout, payInfo, startPayment } from "@/lib/payServer";
import { stripeSettings } from "@/lib/stripe";
import { dollars } from "@/lib/payments";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  try {
    const repo = serverRepo();
    const db = serverDb();
    const base = siteBase(req);
    const owner = emailSettings().owner;
    const s = (k: string) => String(body[k] ?? "");
    // emails go out after the change is saved; a failed email never undoes a booking
    const notify = async (b: Booking, kind: "received" | "rescheduled" | "cancelled", ownerWhat?: "new" | "rescheduled" | "cancelled") => {
      const { schedule } = await repo.getConfig();
      // a cancelled booking that was already paid for needs a refund
      const paid = kind === "cancelled" ? (await payInfo(db, repo, b)).paid : 0;
      const custNote = paid ? `You paid ${dollars(paid)} for this booking. We'll refund it to your card.` : "";
      const ownerNote = paid ? `They had paid ${dollars(paid)}. Please refund it: in Stripe, open Payments, choose the payment, then Refund. Cash or check payments: refund them yourself.` : "";
      await Promise.all([
        toCustomer(db, b, customerEmail(kind, b, schedule.timezone, base, schedule.cancelHours, custNote), kind),
        ownerWhat ? sendEmail(db, owner, ownerBookingEmail(b, schedule.timezone, base, ownerWhat, ownerNote), { kind: `owner_${ownerWhat}`, bookingId: b.id }) : null,
      ]);
    };
    const managedBooking = async () => {
      const v = await core.manageView(repo, s("ref"), s("token"));
      return v.ok ? v.booking : null;
    };
    switch (body.action) {
      case "config": return NextResponse.json({ ...(await core.publicConfig(repo)), cardPayments: stripeSettings().on });
      case "availability": return NextResponse.json(await core.availability(repo, body.service as never));
      case "book": {
        const r = await core.createBooking(repo, body.booking as never);
        if (r.ok) await notify(r.booking, "received", "new");
        return NextResponse.json(r);
      }
      case "quote": {
        const r = await core.createQuote(repo, body.quote as never);
        if (r.ok) await Promise.all([
          sendEmail(db, r.quote.request.email, quoteReceivedEmail(r.quote), { kind: "quote_received" }),
          sendEmail(db, owner, ownerQuoteEmail(r.quote, base), { kind: "owner_quote" }),
        ]);
        return NextResponse.json(r);
      }
      case "message": {
        const r = await core.createMessage(repo, body.message as never);
        if (r.ok) await sendEmail(db, owner, ownerMessageEmail(r.message, base), { kind: "owner_message" });
        return NextResponse.json(r);
      }
      case "manageView": {
        const v = await core.manageView(repo, s("ref"), s("token"));
        if (!v.ok) return NextResponse.json(v);
        // coming back from Stripe: record the payment straight away (the webhook may be a moment behind)
        if (s("paid")) await confirmCheckout(db, repo, s("paid"), base, v.booking.id).catch((e) => console.error("payment check", e));
        return NextResponse.json({ ...v, payment: await payInfo(db, repo, v.booking) });
      }
      case "payStart": {
        const b = await managedBooking();
        if (!b) return NextResponse.json({ ok: false, error: "We couldn't find that booking. Please check your link." });
        return NextResponse.json(await startPayment(db, repo, b, base));
      }
      case "manageAvailability": return NextResponse.json(await manageAvailabilityFor(repo, s("ref"), s("token")));
      case "manageReschedule": {
        const r = await core.manageReschedule(repo, s("ref"), s("token"), s("start"));
        if (r.ok) await notify(r.booking, "rescheduled", "rescheduled");
        return NextResponse.json(r);
      }
      case "manageCancel": {
        const r = await core.manageCancel(repo, s("ref"), s("token"));
        if (r.ok) await notify(r.booking, "cancelled", "cancelled");
        return NextResponse.json(r);
      }
      default: return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
    }
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false, error: "Something went wrong on our side. Please call or text us." }, { status: 500 });
  }
}
