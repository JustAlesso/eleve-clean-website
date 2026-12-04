// AI chat helper endpoint. The browser sends the conversation; we check it,
// apply abuse limits, and ask Claude. See src/lib/chat/assistant.ts.
import { NextResponse } from "next/server";
import { allow, askClaude, chatSettings, cleanMessages, fallbackReply } from "@/lib/chat/assistant";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const reply = (text: string, status = 200) => NextResponse.json({ ok: status === 200, reply: text }, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  // only our own pages may use this endpoint
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return reply("Not allowed.", 403);
    } catch {
      return reply("Not allowed.", 403);
    }
  }
  let body: { messages?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply("Bad request.", 400);
  }
  const msgs = cleanMessages(body.messages);
  if (!msgs) return reply(`Please keep messages short (a few sentences). You can also call or text us at ${site.phoneDisplay}.`, 400);

  if (!chatSettings().on) return reply(fallbackReply());

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const ok = allow(ip);
  if (!ok.ok) {
    return reply(ok.why === "rate"
      ? `You're sending messages quickly. Please wait a minute, or call or text us at ${site.phoneDisplay}.`
      : fallbackReply(), 429);
  }
  try {
    const text = await askClaude(msgs);
    return reply(text ?? fallbackReply());
  } catch (e) {
    console.error("chat: failed", e instanceof Error ? e.message : e);
    return reply(fallbackReply());
  }
}
