// Lets the signed-in owner email a customer after changing a booking in the admin.
// The admin's own login token is checked against the admins table first.
import { NextResponse } from "next/server";
import { serverDb, serverRepo } from "@/lib/supabase/server";
import { siteBase, toCustomer } from "@/lib/email/send";
import { customerEmail, paymentRequestEmail, type CustomerKind } from "@/lib/email/templates";
import { payInfo } from "@/lib/payServer";

export const dynamic = "force-dynamic";
const kinds: (CustomerKind | "payment")[] = ["confirmed", "rescheduled", "cancelled", "payment"];

export async function POST(req: Request) {
  try {
    const db = serverDb();
    const token = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    const { data: u } = token ? await db.auth.getUser(token) : { data: { user: null } };
    if (!u.user) return NextResponse.json({ ok: false, error: "Please sign in again." }, { status: 401 });
    const { data: admin } = await db.from("admins").select("user_id").eq("user_id", u.user.id).maybeSingle();
    if (!admin) return NextResponse.json({ ok: false, error: "Not an admin." }, { status: 403 });

    const body = (await req.json()) as { bookingId?: string; kind?: CustomerKind | "payment" };
    if (!body.bookingId || !body.kind || !kinds.includes(body.kind)) return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
    const repo = serverRepo();
    const [b, { schedule }] = await Promise.all([repo.getBooking(body.bookingId), repo.getConfig()]);
    if (!b) return NextResponse.json({ ok: false, error: "Booking not found." }, { status: 404 });
    if (body.kind === "payment") {
      const info = await payInfo(db, repo, b);
      if (!info.cardsOn) return NextResponse.json({ ok: false, error: "Card payments aren't switched on yet (add STRIPE_SECRET_KEY in Vercel)." });
      if (!info.due) return NextResponse.json({ ok: false, error: "Nothing is due online for this booking. Set a final price first." });
      const status = await toCustomer(db, b, paymentRequestEmail(b, info.due, schedule.timezone, siteBase(req)), "payment_request");
      return NextResponse.json({ ok: true, status });
    }
    const status = await toCustomer(db, b, customerEmail(body.kind, b, schedule.timezone, siteBase(req), schedule.cancelHours), body.kind);
    return NextResponse.json({ ok: true, status });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false, error: "Something went wrong." }, { status: 500 });
  }
}
