// ─────────────────────────────────────────────────────────────
// BUSINESS DETAILS — edit this one file to change name, phone,
// email and service area everywhere on the website.
// Values marked PLACEHOLDER must be replaced before going live.
// ─────────────────────────────────────────────────────────────
export const site = {
  name: "ÉLEVÉ Clean & Co.",
  shortName: "ÉLEVÉ",
  // The company that owns the ÉLEVÉ trade name. Shown in small print in the footer.
  legalEntity: "CareDrop Group LLC",
  slogan: "Elevating the spaces you live and work in.",
  url: "https://www.eleveclean.com", // main web address (eleveclean.com forwards here)
  tagline: "Residential & commercial cleaning in Phoenixville and Chester County",
  phoneDisplay: "(484) 302-8898", // Google Voice
  phoneHref: "+14843028898",
  // Leave empty until the mailbox exists (Google Workspace). While empty, the
  // email address is hidden on the site and visitors use the contact form.
  email: "",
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
  // true only while the phone number above is a placeholder
  isPlaceholder: false,
};

/** Opens a text message to the business number (works on phones). */
export const smsLink = (text = "") => `sms:${site.phoneHref}${text ? `?&body=${encodeURIComponent(text)}` : ""}`;
