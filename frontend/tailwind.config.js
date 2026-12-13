/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: "#070B14",
          900: "#0D1322",
          850: "#121A2E",
          800: "#19233D",
        },
        neon: {
          blue: "#3B82F6",
          sky: "#38BDF8",
          cyan: "#22D3EE",
          yellow: "#FACC15",
          gold: "#F59E0B",
          emerald: "#10B981",
          violet: "#A855F7",
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        "bento-blue":
          "0 0 0 1px rgba(59,130,246,0.32), 0 20px 55px -16px rgba(37,99,235,0.35)",
        "bento-yellow":
          "0 0 0 1px rgba(250,204,21,0.35), 0 20px 55px -16px rgba(245,158,11,0.28)",
        "bento-cyan":
          "0 0 0 1px rgba(56,189,248,0.32), 0 18px 50px -16px rgba(56,189,248,0.28)",
        "bento-emerald":
          "0 0 0 1px rgba(16,185,129,0.3), 0 18px 50px -16px rgba(16,185,129,0.25)",
        bento:
          "0 0 0 1px rgba(255,255,255,0.08), 0 24px 60px -24px rgba(0,0,0,0.9)",
      },
    },
  },
  plugins: [],
};
