// ─────────────────────────────────────────────────────────────
// BUSINESS DETAILS — edit this one file to change name, phone,
// email and service area everywhere on the website.
// Values marked PLACEHOLDER must be replaced before going live.
// ─────────────────────────────────────────────────────────────
export const site = {
  name: "ÉLEVÉ Clean & Co.",
  shortName: "ÉLEVÉ",
  slogan: "Elevating the spaces you live and work in.",
  url: "https://www.eleveclean.com", // main web address (eleveclean.com forwards here)
  tagline: "Residential & commercial cleaning in Phoenixville and Chester County",
  phoneDisplay: "(610) 555-0142", // PLACEHOLDER
  phoneHref: "+16105550142", // PLACEHOLDER
  whatsappNumber: "16105550142", // PLACEHOLDER, digits only with country code
  email: "hello@example.com", // PLACEHOLDER
  city: "Phoenixville",
  region: "PA",
  county: "Chester County",
  hours: [
    { days: "Monday – Friday", time: "8:00 AM – 6:00 PM" },
    { days: "Saturday", time: "9:00 AM – 2:00 PM" },
    { days: "Sunday", time: "Closed" },
  ],
  serviceAreas: [
    "Phoenixville",
    "Collegeville",
    "Royersford",
    "Spring City",
    "Oaks",
    "Audubon",
    "Malvern",
    "Paoli",
    "Wayne",
    "King of Prussia",
    "Chester Springs",
    "Downingtown",
    "Exton",
    "West Chester",
  ],
  social: {
    facebook: "",
    instagram: "",
    googleBusiness: "",
  },
  // true while phone/email/WhatsApp above are still placeholders (Google Voice numbers to come)
  isPlaceholder: true,
};

export const whatsappLink = (text = "Hi! I'd like to ask about cleaning services.") =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
