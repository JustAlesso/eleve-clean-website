// Sends booking and quote requests to the business.
//
// PHASE 1 (now): no database is connected yet, so requests are only kept
// in this browser to show the flow works. The confirmation screen says so
// honestly. Phase 3 replaces this with a real save to the database plus
// confirmation emails.

export type RequestKind = "residential-booking" | "commercial-quote" | "contact";

export type SubmitResult = { ok: true; mode: "preview" | "live"; reference: string } | { ok: false; error: string };

const makeRef = (kind: RequestKind) =>
  `${kind === "commercial-quote" ? "Q" : kind === "contact" ? "M" : "B"}-${Date.now().toString(36).toUpperCase().slice(-6)}`;

export async function submitRequest(kind: RequestKind, data: Record<string, unknown>): Promise<SubmitResult> {
  const reference = makeRef(kind);
  const endpoint = process.env.NEXT_PUBLIC_REQUESTS_ENDPOINT; // set in Phase 3
  if (endpoint) {
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, reference, data }) });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
      return { ok: true, mode: "live", reference };
    } catch (e) {
      return { ok: false, error: "We couldn't send your request. Please call or WhatsApp us instead." };
    }
  }
  try {
    const key = "preview-requests";
    const all = JSON.parse(localStorage.getItem(key) || "[]");
    all.push({ kind, reference, data, at: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(all));
  } catch {
    /* storage unavailable: still fine for preview */
  }
  await new Promise((r) => setTimeout(r, 400));
  return { ok: true, mode: "preview", reference };
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
export const isPhone = (s: string) => s.replace(/\D/g, "").length >= 10;
