/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        display: ["Sora", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        ink: {
          950: "#07080C",
          900: "#0B0D14",
          850: "#0F1119",
          800: "#141623",
          700: "#1C1F2E",
          600: "#262A3B",
          500: "#353A4F",
        },
        brand: {
          50: "#EEF0FF",
          100: "#E0E3FF",
          200: "#C4C9FF",
          300: "#A2A9FF",
          400: "#7C82F5",
          500: "#5B5EF0",
          600: "#4A3EE0",
          700: "#3D2FB8",
          800: "#2F268F",
          900: "#221E6B",
        },
        accent: {
          400: "#22D3EE",
          500: "#06B6D4",
        },
        magenta: {
          400: "#E879F9",
          500: "#D946EF",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(124,130,245,0.18), 0 12px 40px -12px rgba(91,94,240,0.45)",
        "glow-cyan": "0 0 0 1px rgba(34,211,238,0.18), 0 12px 40px -12px rgba(6,182,212,0.4)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 24px 60px -30px rgba(0,0,0,0.8)",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)",
        "radial-brand":
          "radial-gradient(1200px 600px at 15% -10%, rgba(91,94,240,0.22), transparent 60%), radial-gradient(900px 500px at 100% 0%, rgba(217,70,239,0.14), transparent 55%)",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "pulse-soft": "pulse-soft 3s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2s infinite",
      },
    },
  },
  plugins: [],
};
