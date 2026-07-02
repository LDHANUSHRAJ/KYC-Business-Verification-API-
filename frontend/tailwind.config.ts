import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "#EFEBE3",
        surface: "#FFFFFF",
        elevated: "#FFFFFF",
        border: "#E6E1D6",
        "border-strong": "#D3CCBC",
        accent: {
          DEFAULT: "#4F46E5",
          dim: "rgba(79,70,229,0.08)",
          glow: "rgba(79,70,229,0.22)",
        },
        muted: "#8C8677",
        subtle: "#A9A395",
        fg: "#1B1810",
        "fg-dim": "#5B5548",
        danger: "#DC2626",
        warning: "#D97706",
        info: "#2563EB",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "dot-grid": "radial-gradient(circle, rgba(27,24,16,0.10) 1px, transparent 1px)",
        "accent-glow":
          "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(79,70,229,0.08) 0%, transparent 70%)",
        "mesh-hero":
          "radial-gradient(at 15% 15%, rgba(129,140,248,0.55) 0, transparent 50%), radial-gradient(at 85% 5%, rgba(244,182,180,0.35) 0, transparent 45%), radial-gradient(at 50% 100%, rgba(79,70,229,0.5) 0, transparent 55%), linear-gradient(160deg, #1e1b4b 0%, #312e81 45%, #4c1d95 75%, #1e1b4b 100%)",
      },
      backgroundSize: {
        "dot-grid": "24px 24px",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        pulse2: "pulse2 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "border-spin": "borderSpin 3s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulse2: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        borderSpin: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      boxShadow: {
        "accent-sm": "0 0 12px rgba(79,70,229,0.18)",
        "accent-md": "0 0 24px rgba(79,70,229,0.25)",
        card: "0 1px 2px rgba(27,24,16,0.04), 0 1px 0px rgba(27,24,16,0.03)",
        glass: "0 8px 32px rgba(27,24,16,0.10)",
        floaty: "0 20px 50px -12px rgba(30,27,75,0.35)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
