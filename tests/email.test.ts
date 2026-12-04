import { describe, it, expect } from "vitest";
import { customerEmail, ownerBookingEmail, ownerMessageEmail, ownerQuoteEmail, quoteReceivedEmail, type CustomerKind } from "../src/lib/email/templates";
import { sendEmail } from "../src/lib/email/send";
import type { Booking } from "../src/lib/data/types";

const b: Booking = {
  id: "11111111-1111-1111-1111-111111111111", ref: "B-ABC123", manageToken: "tok123", status: "confirmed", createdAt: "2027-03-01T12:00:00Z",
  start: "2027-03-02T14:00:00.000Z", end: "2027-03-02T16:30:00.000Z", blockEnd: "2027-03-02T17:00:00.000Z", crew: 1,
  customer: { name: "Pat <Smith>", email: "pat@example.com", phone: "610-555-0100", street: "2 Main St", city: "Phoenixville", zip: "19460", whatsapp: false },
  service: { type: "deep", sizeBand: "m", bedrooms: 3, bathrooms: 2, frequency: "once", extras: [] },
  estimate: { low: 190, high: 230, total: 210 }, finalPrice: null, access: "Lockbox 1234", notes: "", adminNotes: "", source: "web", quoteId: null,
};

describe("emails", () => {
  it("every customer email has the reference, the right time, a working link, and no raw HTML from customers", () => {
    for (const k of ["received", "confirmed", "rescheduled", "cancelled", "reminder"] as CustomerKind[]) {
      const e = customerEmail(k, b, "America/New_York", "https://eleveclean.com", 48);
      expect(e.subject).toContain("B-ABC123");
      expect(e.html).not.toContain("undefined");
      expect(e.text).not.toContain("undefined");
      expect(e.html).toContain("Pat &lt;Smith&gt;".split(" ")[0]); // first name only, escaped
      expect(e.html).not.toContain("<Smith>");
      if (k !== "cancelled") {
        expect(e.text).toContain("9:00 AM");
        expect(e.html).toContain("https://eleveclean.com/manage/?ref=B-ABC123&amp;token=tok123");
      }
    }
    expect(customerEmail("received", b, "America/New_York", "https://x", 48).text).toContain("Estimate: $190–$230");
    expect(customerEmail("confirmed", { ...b, finalPrice: 200 }, "America/New_York", "https://x", 48).text).toContain("Price: $200");
  });
  it("owner alerts link to the admin", () => {
    expect(ownerBookingEmail(b, "America/New_York", "https://x", "new").html).toContain("https://x/admin/booking/?id=" + b.id);
    const q = { id: "q1", ref: "Q-1", status: "new", createdAt: "", lines: [], discount: 0, validUntil: null, adminNotes: "", bookingId: null,
      request: { business: "Gym", facilityType: "Gym", street: "", city: "Oaks", zip: "19456", sqft: "", restrooms: "", frequency: "", timing: "", requirements: "", contactName: "Sam Lee", email: "s@example.com", phone: "", inspectionDate: "", whatsapp: false } } as any;
    expect(ownerQuoteEmail(q, "https://x").subject).toContain("Q-1");
    expect(quoteReceivedEmail(q).text).toContain("Hi Sam");
    expect(ownerMessageEmail({ id: "m", ref: "M-1", createdAt: "", name: "Al", email: "a@example.com", phone: "", body: "Hello", callback: true, handled: false }, "https://x").subject).toContain("Callback");
  });
  it("sends nothing while email isn't set up", async () => {
    delete process.env.RESEND_API_KEY;
    expect(await sendEmail(null, "pat@example.com", customerEmail("confirmed", b, "America/New_York", "https://x", 48), { kind: "confirmed" })).toBe("off");
    expect(await sendEmail(null, "", customerEmail("confirmed", b, "America/New_York", "https://x", 48), { kind: "confirmed" })).toBe("no_address");
  });
});
