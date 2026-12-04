// Lets the signed-in owner email a customer after changing a booking in the admin.
// The admin's own login token is checked against the admins table first.
import { NextResponse } from "next/server";
import { serverDb, serverRepo } from "@/lib/supabase/server";
import { siteBase, toCustomer } from "@/lib/email/send";
import { customerEmail, type CustomerKind } from "@/lib/email/templates";

export const dynamic = "force-dynamic";
const kinds: CustomerKind[] = ["confirmed", "rescheduled", "cancelled"];

export async function POST(req: Request) {
  try {
    const db = serverDb();
    const token = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    const { data: u } = token ? await db.auth.getUser(token) : { data: { user: null } };
    if (!u.user) return NextResponse.json({ ok: false, error: "Please sign in again." }, { status: 401 });
    const { data: admin } = await db.from("admins").select("user_id").eq("user_id", u.user.id).maybeSingle();
    if (!admin) return NextResponse.json({ ok: false, error: "Not an admin." }, { status: 403 });

    const body = (await req.json()) as { bookingId?: string; kind?: CustomerKind };
    if (!body.bookingId || !body.kind || !kinds.includes(body.kind)) return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
    const repo = serverRepo();
    const [b, { schedule }] = await Promise.all([repo.getBooking(body.bookingId), repo.getConfig()]);
    if (!b) return NextResponse.json({ ok: false, error: "Booking not found." }, { status: 404 });
    const status = await toCustomer(db, b, customerEmail(body.kind, b, schedule.timezone, siteBase(req), schedule.cancelHours), body.kind);
    return NextResponse.json({ ok: true, status });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false, error: "Something went wrong." }, { status: 500 });
  }
}
