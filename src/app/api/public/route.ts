// The public website's only server endpoint (live mode). Every request is
// validated by the same rules as the demo (src/lib/data/core.ts).
import { NextResponse } from "next/server";
import * as core from "@/lib/data/core";
import { serverRepo } from "@/lib/supabase/server";
import { manageAvailabilityFor } from "@/lib/manageServer";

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
    const s = (k: string) => String(body[k] ?? "");
    switch (body.action) {
      case "config": return NextResponse.json(await core.publicConfig(repo));
      case "availability": return NextResponse.json(await core.availability(repo, body.service as never));
      case "book": return NextResponse.json(await core.createBooking(repo, body.booking as never));
      case "quote": return NextResponse.json(await core.createQuote(repo, body.quote as never));
      case "message": return NextResponse.json(await core.createMessage(repo, body.message as never));
      case "manageView": {
        const r = await core.manageView(repo, s("ref"), s("token"));
        return NextResponse.json(r);
      }
      case "manageAvailability": return NextResponse.json(await manageAvailabilityFor(repo, s("ref"), s("token")));
      case "manageReschedule": return NextResponse.json(await core.manageReschedule(repo, s("ref"), s("token"), s("start")));
      case "manageCancel": return NextResponse.json(await core.manageCancel(repo, s("ref"), s("token")));
      default: return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
    }
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false, error: "Something went wrong on our side. Please call or WhatsApp us." }, { status: 500 });
  }
}
