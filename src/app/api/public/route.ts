// The public website's only server endpoint (live mode). Every request is
// validated by the same rules as the demo (src/lib/data/core.ts).
import { NextResponse } from "next/server";
import * as core from "@/lib/data/core";
import { serverDb, serverRepo } from "@/lib/supabase/server";
import { manageAvailabilityFor } from "@/lib/manageServer";
import { emailSettings, sendEmail, siteBase, toCustomer } from "@/lib/email/send";
import { customerEmail, ownerBookingEmail, ownerMessageEmail, ownerQuoteEmail, quoteReceivedEmail } from "@/lib/email/templates";
import type { Booking } from "@/lib/data/types";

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
      await Promise.all([
        toCustomer(db, b, customerEmail(kind, b, schedule.timezone, base, schedule.cancelHours), kind),
        ownerWhat ? sendEmail(db, owner, ownerBookingEmail(b, schedule.timezone, base, ownerWhat), { kind: `owner_${ownerWhat}`, bookingId: b.id }) : null,
      ]);
    };
    switch (body.action) {
      case "config": return NextResponse.json(await core.publicConfig(repo));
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
      case "manageView": return NextResponse.json(await core.manageView(repo, s("ref"), s("token")));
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
    return NextResponse.json({ ok: false, error: "Something went wrong on our side. Please call or WhatsApp us." }, { status: 500 });
  }
}
