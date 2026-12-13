import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg-canvas)",
        surface: "var(--bg-card)",
        "surface-elevated": "var(--bg-subtle)",
        "surface-alt": "var(--bg-subtle)",
        border: "var(--border-hairline)",
        "border-strong": "var(--border-hover)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "accent-soft": "var(--accent-glow)",
        "accent-lime": "var(--accent-indicator)",
        foreground: "var(--text-primary)",
        heading: "var(--text-primary)",
        body: "var(--text-secondary)",
        muted: "var(--text-secondary)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
