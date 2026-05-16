import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      spacing: {
        4.5: "1.125rem",
        13: "3.25rem",
        15: "3.75rem",
        18: "4.5rem",
        22: "5.5rem",
      },
      fontFamily: {
        sans: ["var(--font-satoshi)", "system-ui", "sans-serif"],
        display: ["var(--font-clash)", "var(--font-satoshi)", "system-ui", "sans-serif"],
        general: ["var(--font-general)", "var(--font-satoshi)", "system-ui", "sans-serif"],
        tight: ["var(--font-inter-tight)", "var(--font-satoshi)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-sm": ["2rem", { lineHeight: "1.15", letterSpacing: "-0.03em" }],
        display: ["2.5rem", { lineHeight: "1.1", letterSpacing: "-0.035em" }],
        "body-lg": ["1.0625rem", { lineHeight: "1.6", letterSpacing: "-0.01em" }],
      },
      colors: {
        canvas: "hsl(var(--canvas) / <alpha-value>)",
        elevated: "hsl(var(--elevated) / <alpha-value>)",
        "elevated-2": "hsl(var(--elevated-2) / <alpha-value>)",
        border: "hsl(var(--border) / <alpha-value>)",
        "border-strong": "hsl(var(--border-strong) / <alpha-value>)",
        fg: {
          DEFAULT: "hsl(var(--fg) / <alpha-value>)",
          muted: "hsl(var(--fg-muted) / <alpha-value>)",
          subtle: "hsl(var(--fg-subtle) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          foreground: "hsl(var(--accent-fg) / <alpha-value>)",
          muted: "hsl(var(--accent-muted) / <alpha-value>)",
        },
        mint: "hsl(var(--mint) / <alpha-value>)",
        iris: "hsl(var(--iris) / <alpha-value>)",
        surface: {
          DEFAULT: "hsl(var(--surface) / <alpha-value>)",
          muted: "hsl(var(--surface-muted) / <alpha-value>)",
        },
        glow: "hsl(var(--glow) / <alpha-value>)",
      },
      boxShadow: {
        lift: "0 1px 0 0 rgba(255,255,255,0.06), 0 18px 48px -24px rgba(0,0,0,0.55)",
        "lift-sm": "0 1px 0 0 rgba(255,255,255,0.04), 0 8px 24px -16px rgba(0,0,0,0.45)",
        inset: "inset 0 1px 0 0 rgba(255,255,255,0.06)",
        glow: "0 0 0 1px rgba(167,119,255,0.12), 0 24px 80px -32px rgba(167,119,255,0.35)",
        "glow-mint": "0 0 0 1px rgba(43,214,180,0.2), 0 20px 60px -28px rgba(43,214,180,0.25)",
      },
      backgroundImage: {
        mesh:
          "radial-gradient(900px 520px at 12% -8%, rgba(167,119,255,0.22), transparent 58%), radial-gradient(700px 480px at 88% 4%, rgba(43,214,180,0.12), transparent 52%), radial-gradient(560px 400px at 50% 108%, rgba(186,140,255,0.14), transparent 55%)",
        "mesh-light":
          "radial-gradient(900px 520px at 10% -4%, rgba(124,58,237,0.08), transparent 52%), radial-gradient(640px 400px at 94% 6%, rgba(20,184,166,0.06), transparent 48%)",
        "grid-soft":
          "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
        "grid-soft-light":
          "linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)",
        shimmer: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)",
      },
      animation: {
        "scan-beam": "scan-beam 2.4s cubic-bezier(0.45, 0, 0.55, 1) infinite",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 8s ease-in-out infinite",
      },
      keyframes: {
        "scan-beam": {
          "0%, 100%": { top: "10%" },
          "50%": { top: "86%" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%, 100%": { opacity: "0.45", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
