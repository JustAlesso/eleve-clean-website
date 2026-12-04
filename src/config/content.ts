// Website text that changes often. Edit freely.

// Real customer reviews only. Leave empty until you have them —
// the site shows an honest "new business" message instead.
export const testimonials: { name: string; town: string; text: string; rating: number; source?: string }[] = [];

export const faqs = [
  { q: "Do I need to be home during the cleaning?", a: "No. Many customers give us a key, door code or lockbox access. You can tell us how to get in when you book, and we confirm access details before the visit." },
  { q: "Do you bring your own supplies and equipment?", a: "Yes. We bring vacuums, mops, cloths and cleaning products. If you'd like us to use your own products, or need fragrance-free options, just add a note to your booking." },
  { q: "How is my estimate calculated?", a: "The online estimate uses your cleaning type, home size, bedrooms, bathrooms, frequency and any extras. It is a preliminary range. We confirm the final price before your first clean, and we never charge more than agreed without asking you first." },
  { q: "How do commercial quotes work?", a: "Tell us about your facility and we'll review the details, schedule a walkthrough if needed, and send you a written quote. Nothing is booked until you accept it." },
  { q: "Can I reschedule or cancel?", a: "Yes. You can reschedule or cancel free of charge up to 48 hours before your appointment. Later changes may carry a fee, which we'll always explain before you book." },
  { q: "Are you insured?", a: "PLACEHOLDER — replace with your real insurance and bonding details once confirmed. Do not publish this answer until it is accurate." },
  { q: "Which areas do you serve?", a: "Phoenixville and surrounding towns in Chester and Montgomery County. See the service area list on our Contact page, or ask us if you're nearby." },
  { q: "How do I pay?", a: "You'll be able to pay online by card through a secure payment page. We never store your card details on our website." },
];

export const residentialServices = [
  { title: "Standard cleaning", body: "Regular upkeep for a home that stays fresh: kitchens, bathrooms, dusting, vacuuming and mopping, made beds and emptied bins.", tags: ["Weekly", "Every 2 weeks", "Monthly"] },
  { title: "Deep cleaning", body: "A top-to-bottom reset. Baseboards, door frames, light switches, behind and under reachable furniture, detailed kitchen and bathroom scrubbing.", tags: ["Seasonal", "First visit"] },
  { title: "Move-in / move-out", body: "An empty home cleaned for handover: inside cabinets, closets, drawers and appliances, so you get your deposit back or start fresh.", tags: ["Renters", "Sellers", "Landlords"] },
  { title: "Post-construction", body: "Fine dust and debris removed after a renovation. Priced after we review the scope.", tags: ["Quote required"] },
];

export const commercialServices = [
  { title: "Offices", body: "Desks, kitchens, restrooms and floors kept clean on a schedule that fits around your team." },
  { title: "Retail & showrooms", body: "Spotless floors, glass and fitting rooms before your doors open." },
  { title: "Medical & dental", body: "Careful cleaning of waiting rooms and common areas. Clinical areas are scoped individually." },
  { title: "Gyms & studios", body: "Locker rooms, mats and equipment surfaces cleaned between busy days." },
  { title: "Property management", body: "Common areas, lobbies and unit turnovers for apartments and HOAs." },
  { title: "Churches & schools", body: "Classrooms, halls and restrooms, including after-event cleanups." },
];
