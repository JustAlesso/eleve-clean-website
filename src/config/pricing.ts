// ─────────────────────────────────────────────────────────────
// PRICING — SAMPLE VALUES ONLY.
// These numbers exist so the estimate calculator can be tested.
// They are NOT your prices. Replace them (later: from the admin
// dashboard) before going live. While `isSample` is true the site
// shows a "sample pricing" notice next to every estimate.
// ─────────────────────────────────────────────────────────────
export type CleaningTypeId = "standard" | "deep" | "move" | "post-construction";
export type FrequencyId = "once" | "weekly" | "biweekly" | "monthly";

export const defaultPricing = {
  isSample: true,
  currency: "USD",
  cleaningTypes: [
    { id: "standard", name: "Standard clean", base: 110, desc: "Kitchen, bathrooms, dusting, floors and tidy-up throughout." },
    { id: "deep", name: "Deep clean", base: 190, desc: "Everything in a standard clean plus baseboards, doors, appliance exteriors and detailed scrubbing." },
    { id: "move", name: "Move-in / move-out", base: 230, desc: "Empty-home clean including inside cabinets, closets and appliances." },
    { id: "post-construction", name: "Post-construction", base: 0, desc: "Dust and debris removal after renovation. Quoted after review.", quoteOnly: true },
  ] as { id: CleaningTypeId; name: string; base: number; desc: string; quoteOnly?: boolean }[],
  perBedroom: 22,
  perBathroom: 28,
  sizeBands: [
    { id: "s", label: "Under 1,000 sq ft", add: 0 },
    { id: "m", label: "1,000 – 2,000 sq ft", add: 35 },
    { id: "l", label: "2,000 – 3,000 sq ft", add: 75 },
    { id: "xl", label: "3,000 – 4,000 sq ft", add: 120 },
    { id: "xxl", label: "Over 4,000 sq ft", add: 0, quoteOnly: true },
  ] as { id: string; label: string; add: number; quoteOnly?: boolean }[],
  frequencies: [
    { id: "once", label: "One time", discountPct: 0 },
    { id: "weekly", label: "Weekly", discountPct: 15 },
    { id: "biweekly", label: "Every 2 weeks", discountPct: 10 },
    { id: "monthly", label: "Monthly", discountPct: 5 },
  ] as { id: FrequencyId; label: string; discountPct: number }[],
  extras: [
    { id: "oven", label: "Inside oven", price: 35 },
    { id: "fridge", label: "Inside fridge", price: 35 },
    { id: "windows", label: "Interior windows", price: 45 },
    { id: "cabinets", label: "Inside cabinets", price: 40 },
    { id: "laundry", label: "Laundry (wash & fold, 1 load)", price: 25 },
    { id: "pets", label: "Pet hair treatment", price: 20 },
  ],
  // Estimates are shown as a range: total × (1 - spread) to total × (1 + spread)
  rangeSpread: 0.1,
  depositPct: 20,
  // How long jobs take (minutes), used to find open time slots. SAMPLE VALUES.
  durations: {
    standard: 120,
    deep: 210,
    move: 240,
    "post-construction": 300,
    perExtraBedroom: 20,
    perExtraBathroom: 25,
    perExtra: 20,
    sizeBand: { s: 0, m: 30, l: 60, xl: 90, xxl: 150 } as Record<string, number>,
  },
};

export type Pricing = typeof defaultPricing;
/** @deprecated use usePricing() or pass pricing explicitly */
export const pricing = defaultPricing;

export type EstimateInput = {
  type: CleaningTypeId;
  sizeBand: string;
  bedrooms: number;
  bathrooms: number;
  frequency: FrequencyId;
  extras: string[];
};

export type Estimate =
  | { kind: "quote"; reason: string }
  | { kind: "estimate"; low: number; high: number; subtotal: number; discount: number; total: number; lines: { label: string; amount: number }[] };

export function estimate(input: EstimateInput, pricing: Pricing = defaultPricing): Estimate {
  const type = pricing.cleaningTypes.find((t) => t.id === input.type);
  const band = pricing.sizeBands.find((b) => b.id === input.sizeBand);
  if (!type || !band) return { kind: "quote", reason: "Choose a cleaning type and home size." };
  if (type.quoteOnly) return { kind: "quote", reason: `${type.name} jobs are priced after we review the details.` };
  if (band.quoteOnly) return { kind: "quote", reason: "Homes over 4,000 sq ft are priced after a quick review." };

  const lines: { label: string; amount: number }[] = [{ label: type.name, amount: type.base }];
  const extraBeds = Math.max(0, input.bedrooms - 1);
  const extraBaths = Math.max(0, input.bathrooms - 1);
  if (extraBeds) lines.push({ label: `${extraBeds} extra bedroom${extraBeds > 1 ? "s" : ""}`, amount: extraBeds * pricing.perBedroom });
  if (extraBaths) lines.push({ label: `${extraBaths} extra bathroom${extraBaths > 1 ? "s" : ""}`, amount: extraBaths * pricing.perBathroom });
  if (band.add) lines.push({ label: band.label, amount: band.add });
  for (const id of input.extras) {
    const ex = pricing.extras.find((e) => e.id === id);
    if (ex) lines.push({ label: ex.label, amount: ex.price });
  }
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const freq = pricing.frequencies.find((f) => f.id === input.frequency);
  // Recurring discounts don't apply to move-out cleans
  const pct = input.type === "move" ? 0 : freq?.discountPct ?? 0;
  const discount = Math.round((subtotal * pct) / 100);
  const total = subtotal - discount;
  const r = pricing.rangeSpread;
  return {
    kind: "estimate",
    subtotal,
    discount,
    total,
    lines,
    low: Math.floor((total * (1 - r)) / 5) * 5,
    high: Math.ceil((total * (1 + r)) / 5) * 5,
  };
}

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** Estimated job length in minutes, rounded up to 15. */
export function jobMinutes(input: EstimateInput, pricing: Pricing = defaultPricing): number {
  const d = pricing.durations;
  let m = d[input.type] ?? 180;
  m += Math.max(0, input.bedrooms - 1) * d.perExtraBedroom;
  m += Math.max(0, input.bathrooms - 1) * d.perExtraBathroom;
  m += input.extras.length * d.perExtra;
  m += d.sizeBand[input.sizeBand] ?? 0;
  return Math.ceil(m / 15) * 15;
}
