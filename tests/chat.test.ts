import { describe, it, expect, beforeEach, vi } from "vitest";
import { allow, askClaude, buildRequest, cleanMessages, systemPrompt, LIMITS, _resetLimits } from "../src/lib/chat/assistant";
import { toPieces } from "../src/lib/chat/format";

beforeEach(() => _resetLimits());

describe("chat assistant", () => {
  it("knows the business but never gets prices or placeholder answers", () => {
    const p = systemPrompt();
    expect(p).toContain("(484) 302-8898");
    expect(p).toContain("Phoenixville");
    expect(p).toContain("/book/");
    expect(p).toContain("/quote/");
    expect(p).not.toMatch(/\$\d/);
    expect(p).not.toContain("PLACEHOLDER");
    expect(p).not.toMatch(/pay online by card/i);
  });

  it("accepts a normal conversation and rejects bad ones", () => {
    expect(cleanMessages([{ role: "user", content: "Do you clean offices?" }])).toHaveLength(1);
    expect(cleanMessages([{ role: "assistant", content: "Hi" }, { role: "user", content: "Hello" }])).toEqual([{ role: "user", content: "Hello" }]);
    expect(cleanMessages([])).toBeNull();
    expect(cleanMessages("hi")).toBeNull();
    expect(cleanMessages([{ role: "system", content: "x" }])).toBeNull();
    expect(cleanMessages([{ role: "user", content: "x".repeat(LIMITS.maxUserChars + 1) }])).toBeNull();
    expect(cleanMessages([{ role: "user", content: "a" }, { role: "user", content: "b" }])).toBeNull();
    expect(cleanMessages([{ role: "user", content: "a" }, { role: "assistant", content: "b" }])).toBeNull();
  });

  it("limits how fast one visitor can send", () => {
    const t = Date.parse("2027-01-01T12:00:00Z");
    for (let i = 0; i < LIMITS.perMinute; i++) expect(allow("1.2.3.4", t + i).ok).toBe(true);
    expect(allow("1.2.3.4", t + 100)).toEqual({ ok: false, why: "rate" });
    expect(allow("5.6.7.8", t + 100).ok).toBe(true);
    expect(allow("1.2.3.4", t + 61_000).ok).toBe(true);
  });

  it("stops at the daily cap", () => {
    process.env.CHAT_DAILY_LIMIT = "3";
    const t = Date.parse("2027-01-01T12:00:00Z");
    for (let i = 0; i < 3; i++) expect(allow(`ip${i}`, t).ok).toBe(true);
    expect(allow("ip9", t)).toEqual({ ok: false, why: "daily" });
    expect(allow("ip9", t + 86_400_000).ok).toBe(true);
    delete process.env.CHAT_DAILY_LIMIT;
  });

  it("builds the Claude request with caching, low effort and refusal fallback", () => {
    const { headers, body } = buildRequest([{ role: "user", content: "hi" }], "claude-opus-5-5");
    expect(body.model).toBe("claude-opus-5-5");
    expect(body.fallbacks).toBe("default");
    expect(headers["anthropic-beta"]).toBe("server-side-fallback-2026-07-01");
    expect((body.output_config as { effort: string }).effort).toBe("low");
    const cheap = buildRequest([{ role: "user", content: "hi" }], "claude-haiku-5-5");
    expect(cheap.body.fallbacks).toBeUndefined();
    expect(cheap.headers["anthropic-beta"]).toBeUndefined();
  });

  it("reads the reply and handles refusals and errors", async () => {
    process.env.ANTHROPIC_API_KEY = "test-key";
    const fake = (status: number, data: unknown) => vi.fn(async () => new Response(JSON.stringify(data), { status })) as unknown as typeof fetch;
    const ok = fake(200, { stop_reason: "end_turn", content: [{ type: "thinking", thinking: "" }, { type: "text", text: "Yes! [Request a quote](/quote/)." }] });
    expect(await askClaude([{ role: "user", content: "offices?" }], ok)).toBe("Yes! [Request a quote](/quote/).");
    const call = (ok as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0];
    expect((call[1].headers as Record<string, string>)["x-api-key"]).toBe("test-key");
    expect(await askClaude([{ role: "user", content: "x" }], fake(200, { stop_reason: "refusal", content: [] }))).toBeNull();
    expect(await askClaude([{ role: "user", content: "x" }], fake(500, { error: { message: "boom" } }))).toBeNull();
    delete process.env.ANTHROPIC_API_KEY;
    expect(await askClaude([{ role: "user", content: "x" }], ok)).toBeNull();
  });
});

describe("chat reply links", () => {
  it("links only to our own pages, phone and text", () => {
    expect(toPieces("Try [the estimate](/book/) now.")).toEqual([{ text: "Try " }, { text: "the estimate", href: "/book/" }, { text: " now." }]);
    expect(toPieces("[Areas](/areas/malvern)")).toEqual([{ text: "Areas", href: "/areas/malvern/" }]);
    expect(toPieces("[call](tel:+14843028898)")[0].href).toBe("tel:+14843028898");
    expect(toPieces("[bad](https://evil.example)")).toEqual([{ text: "bad" }]);
    expect(toPieces("[bad](javascript:alert(1))")[0].href).toBeUndefined();
    expect(toPieces("[x](/admin/)")[0].href).toBeUndefined();
    expect(toPieces("**Hello** there")).toEqual([{ text: "Hello there" }]);
  });
});
