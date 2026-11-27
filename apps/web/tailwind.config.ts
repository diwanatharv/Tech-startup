import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* v2 brand tokens */
        paper: "var(--paper)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        "steel-700": "var(--steel-700)",
        "steel-500": "var(--steel-500)",
        "steel-300": "var(--steel-300)",
        "steel-200": "var(--steel-200)",
        "steel-100": "var(--steel-100)",
        "orange-600": "var(--orange-600)",
        "orange-700": "var(--orange-700)",
        "orange-800": "var(--orange-800)",
        select: "var(--select)",
        "success-text": "var(--success-text)",
        "warning-text": "var(--warning-text)",
        danger: "var(--danger)",
        stage: "var(--stage)",
        "stage-floor": "var(--stage-floor)",
        "stage-grid": "var(--stage-grid)",
        "stage-raised": "var(--stage-raised)",
        "stage-line": "var(--stage-line)",
        "stage-text": "var(--stage-text)",
        "stage-muted": "var(--stage-muted)",
        "success-stage": "var(--success-stage)",
        "warning-stage": "var(--warning-stage)",
        "danger-stage": "var(--danger-stage)",

        /* legacy aliases kept so existing components compile */
        background: "var(--background)",
        foreground: "var(--foreground)",
        "muted-foreground": "var(--muted-foreground)",
        "subtle-foreground": "var(--subtle-foreground)",
        "surface-1": "var(--surface-1)",
        "surface-2": "var(--surface-2)",
        border: "var(--border)",
        "border-strong": "var(--border-strong)",
        input: "var(--border)",
        ring: "var(--primary)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        success: "var(--success)",
        warning: "var(--warning)",
        destructive: "var(--destructive)",
        accent: "var(--surface-2)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        /* v2 scale */
        "12": ["12px", "16px"],
        "14": ["14px", "20px"],
        "16": ["16px", "24px"],
        "20": ["20px", "28px"],
        "24": ["24px", "32px"],
        "32": ["32px", "40px"],
        "48": ["48px", "52px"],
        "64": ["64px", "68px"],
      },
      borderRadius: {
        lg: "10px",
        md: "6px",
        sm: "4px",
        chip: "999px",
      },
      boxShadow: {
        stage: "0 8px 24px rgba(0,0,0,0.35)",
      },
      transitionTimingFunction: {
        "out-ui": "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out-ui": "cubic-bezier(0.77, 0, 0.175, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
