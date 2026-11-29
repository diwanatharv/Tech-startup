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
        /* Brand palette */
        plum: "var(--plum)",
        plum2: "var(--plum2)",
        plum3: "var(--plum3)",
        control: "var(--control)",
        "control-selected": "var(--control-selected)",
        "segment-divider": "var(--segment-divider)",
        milk: "var(--milk)",
        lilac: "var(--lilac)",
        "lilac-text": "var(--lilac-text)",
        "muted-text": "var(--muted-text)",
        lime: "var(--lime)",
        "lime-press": "var(--lime-press)",
        "on-accent": "var(--on-accent)",
        "on-accent-62": "var(--on-accent-62)",

        /* App tokens (resolve to the brand palette in globals.css) */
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
        "accent-text": "var(--accent-text)",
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
        ring: "var(--select)",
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
        sans: ["var(--font-sans)"],
        display: ["var(--font-sans)"],
        /* One family. Numbers get tabular figures via `.font-mono` in globals.css. */
        mono: ["var(--font-sans)"],
      },
      fontSize: {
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
        /* Radii by role: 6 controls, 7 tracks, 10 nav items, 12 rows,
           14–16 pads and panels, 20 cards, full pills. */
        sm: "4px",
        md: "6px",
        track: "7px",
        lg: "12px",
        xl: "20px",
        panel: "16px",
        chip: "9999px",
      },
      boxShadow: {
        stage: "none",
        knob: "0 0.5px 2px #00000040",
        menu: "0 6px 32px #00000059",
      },
      transitionTimingFunction: {
        "out-ui": "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out-ui": "cubic-bezier(0.77, 0, 0.175, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
        spring: "cubic-bezier(0.3, 1.3, 0.5, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
