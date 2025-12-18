import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "class",

  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx,scss}",
  ],

  theme: {
    extend: {
      colors: {
        transparent: "transparent",
        current: "currentColor",

        neutral: {
          0: "#FFFFFF",
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
        },

        cool: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          300: "#93C5FD",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
          800: "#1E40AF",
          900: "#1E3A8A",
        },

        warm: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316",
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
        },

        primary: {
          DEFAULT: "#2563EB",
          hover: "#1D4ED8",
          active: "#1E40AF",
          subtle: "#DBEAFE",
          foreground: "#FFFFFF",
        },

        success: {
          DEFAULT: "#16A34A",
          hover: "#15803D",
          active: "#166534",
          subtle: "#DCFCE7",
          foreground: "#FFFFFF",
        },

        info: {
          DEFAULT: "#0284C7",
          hover: "#0369A1",
          active: "#075985",
          subtle: "#E0F2FE",
          foreground: "#FFFFFF",
        },

        warning: {
          DEFAULT: "#D97706",
          hover: "#B45309",
          active: "#92400E",
          subtle: "#FEF3C7",
          foreground: "#1F2937",
        },

        error: {
          DEFAULT: "#DC2626",
          hover: "#B91C1C",
          active: "#991B1B",
          subtle: "#FEE2E2",
          foreground: "#FFFFFF",
        },

        danger: {
          DEFAULT: "#BE123C",
          hover: "#9F1239",
          active: "#881337",
          subtle: "#FFE4E6",
          foreground: "#FFFFFF",
        },

        highlight: "#FACC15",
        focus: "#2563EB",
        disabled: "#CBD5E1",
        overlay: "rgba(15, 23, 42, 0.6)",
      },

      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },

      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
        "3xl": ["1.875rem", { lineHeight: "2.25rem" }],
        "4xl": ["2.25rem", { lineHeight: "2.5rem" }],
        "5xl": ["3rem", { lineHeight: "1" }],
      },

      spacing: {
        18: "4.5rem",
        22: "5.5rem",
        26: "6.5rem",
        30: "7.5rem",
      },

      borderRadius: {
        xs: "0.125rem",
        sm: "0.25rem",
        md: "0.375rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
      },

      boxShadow: {
        xs: "0 1px 2px rgba(0,0,0,0.05)",
        sm: "0 1px 3px rgba(0,0,0,0.1)",
        md: "0 4px 6px rgba(0,0,0,0.1)",
        lg: "0 10px 15px rgba(0,0,0,0.15)",
        xl: "0 20px 25px rgba(0,0,0,0.2)",
        focus: "0 0 0 3px rgba(37, 99, 235, 0.4)",
      },

      transitionTimingFunction: {
        smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },

  plugins: [],
}

export default config
