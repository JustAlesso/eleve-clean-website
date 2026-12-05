import type { Config } from "tailwindcss";

// ÉLEVÉ brand palette (see BRAND.md). Change a colour here and it updates everywhere.
const gold = { DEFAULT: "#c6a46a", dark: "#a8864e", light: "#efe4cf", soft: "#f7f0e3" }; // champagne / brass accent
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Evergreen: the main brand colour
        brand: { DEFAULT: "#1f3d34", dark: "#14291f", light: "#edf0ea", mid: "#4d7262" },
        gold,
        citrus: gold, // older name for the accent, kept so existing pages pick up the new gold
        ivory: { DEFAULT: "#faf7f1", deep: "#f4ead8" }, // deep = warm champagne wash
        ink: "#1b2420",
        muted: "#5b6862",
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ["Jost", "system-ui", "sans-serif"],
      },
      maxWidth: { site: "1200px" },
    },
  },
  plugins: [],
} satisfies Config;
