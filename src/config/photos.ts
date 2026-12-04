// ─────────────────────────────────────────────────────────────
// SITE PHOTOS — free stock photos (Unsplash License) of clean,
// beautiful spaces. They show the standard we work to; they are not
// photos of our own jobs. To use your own photo, put it in /public
// (e.g. /public/kitchen.jpg), set src to "/kitchen.jpg" and credit to null.
// ─────────────────────────────────────────────────────────────
export type Photo = { src: string; alt: string; credit: { name: string; href: string } | null };

const u = (id: string, w = 1600) => `https://images.unsplash.com/${id}?fm=jpg&q=72&w=${w}&auto=format&fit=crop`;

export const photos = {
  livingRoom: {
    src: u("photo-1616047006789-b7af5afb8c20"),
    alt: "A calm, freshly tidied living room with a tan leather sofa in soft daylight",
    credit: { name: "Spacejoy", href: "https://unsplash.com/photos/living-room-with-tan-leather-sectional-sofa-umAXneH4GhA" },
  },
  kitchen: {
    src: u("photo-1556911220-bff31c812dba"),
    alt: "A bright white kitchen with a spotless marble island",
    credit: { name: "Jason Briscoe", href: "https://unsplash.com/photos/modern-white-kitchen-with-marble-island-GliaHAJ3_5A" },
  },
  bathroom: {
    src: u("photo-1507652313519-d4e9174996dd"),
    alt: "A serene white bathroom with a freestanding tub, plants and fresh towels",
    credit: { name: "Jared Rice", href: "https://unsplash.com/photos/white-ceramic-bathtub-PibraWHb4h8" },
  },
  bedroom: {
    src: u("photo-1616486029423-aaa4789e8c9a"),
    alt: "A sunlit bedroom with a neatly made bed and a leather bench",
    credit: { name: "Spacejoy", href: "https://unsplash.com/photos/bedroom-with-bed-and-wall-art-XM-miHibz64" },
  },
  boardroom: {
    src: u("photo-1497366811353-6870744d04b2"),
    alt: "A spacious, sunlit meeting room with a clean table and chairs",
    credit: { name: "Nastuh Abootalebi", href: "https://unsplash.com/photos/photo-of-dining-table-and-chairs-inside-room-eHD8Y1Znfpk" },
  },
  officeHall: {
    src: u("photo-1497366754035-f200968a6e72"),
    alt: "A modern office corridor with glass doors and polished floors",
    credit: { name: "Nastuh Abootalebi", href: "https://unsplash.com/photos/hallway-between-glass-panel-doors-yWwob8kwOCk" },
  },
} satisfies Record<string, Photo>;
