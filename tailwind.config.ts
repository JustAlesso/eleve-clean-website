import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#0d5c46", dark: "#083d2f", light: "#e3f2ec", mid: "#1f8a68" },
        citrus: { DEFAULT: "#f5d547", dark: "#d9b51c" },
        ink: "#0f1f1a",
        muted: "#4b5d56",
      },
      fontFamily: {
        display: ["Figtree", "system-ui", "sans-serif"],
        sans: ["Figtree", "system-ui", "sans-serif"],
      },
      maxWidth: { site: "1200px" },
    },
  },
  plugins: [],
} satisfies Config;
