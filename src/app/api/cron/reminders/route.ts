// Runs once a day (see vercel.json): emails customers whose confirmed cleaning is tomorrow.
// Vercel sends "Authorization: Bearer <CRON_SECRET>" when CRON_SECRET is set in the project.
import { NextResponse } from "next/server";
import { serverDb, serverRepo } from "@/lib/supabase/server";
import { siteBase, toCustomer } from "@/lib/email/send";
import { customerEmail } from "@/lib/email/templates";
import { addDays, dateKey, zonedToUtc } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  const db = serverDb();
  const repo = serverRepo();
  const { schedule } = await repo.getConfig();
  const tz = schedule.timezone;
  const tomorrow = addDays(dateKey(new Date(), tz), 1);
  const from = zonedToUtc(tomorrow, "00:00", tz).toISOString();
  const to = zonedToUtc(addDays(tomorrow, 1), "00:00", tz).toISOString();
  const due = (await repo.bookingsBetween(from, to)).filter((b) => b.status === "confirmed" && b.start >= from && b.start < to);
  const { data: done } = await db.from("email_log").select("booking_id").eq("kind", "reminder").eq("status", "sent").in("booking_id", due.length ? due.map((b) => b.id) : ["00000000-0000-0000-0000-000000000000"]);
  const already = new Set((done ?? []).map((r) => r.booking_id as string));
  const results: Record<string, string> = {};
  for (const b of due.filter((x) => !already.has(x.id))) results[b.ref] = await toCustomer(db, b, customerEmail("reminder", b, tz, siteBase(req), schedule.cancelHours), "reminder");
  return NextResponse.json({ ok: true, date: tomorrow, results });
}
