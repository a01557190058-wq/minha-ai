import type { Config } from "tailwindcss";

/** Design tokens — single source for the palette/type system. */
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0F1B3D", 800: "#16245C", 900: "#0B1226", 950: "#070D1F" },
        gold: { DEFAULT: "#D4A24C", light: "#E9C87E", dark: "#B07F2C" },
        cream: "#FAF7F0",
        teal: { DEFAULT: "#1AA6A6", dark: "#128080" },
        success: "#2E9E6B",
        amberw: "#F5A524",
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', '"Tajawal"', "Inter", "system-ui", "sans-serif"],
        display: ['Fraunces', '"IBM Plex Sans Arabic"', "serif"],
      },
      boxShadow: {
        soft: "0 20px 50px -20px rgba(15,27,61,.25)",
        gold: "0 12px 35px -10px rgba(212,162,76,.55)",
        card: "0 8px 30px -12px rgba(15,27,61,.18)",
      },
      borderRadius: { "4xl": "2rem" },
    },
  },
  plugins: [],
};
export default config;
