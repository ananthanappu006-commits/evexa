/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "background": "#0a0e1a",
        "surface": "#0f1524",
        "surface-container": "#141c2e",
        "surface-container-low": "#111828",
        "surface-container-high": "#1a2438",
        "surface-container-highest": "#202c42",
        "surface-container-lowest": "#0a0e1a",
        "primary": "#7dd3fc",
        "primary-container": "#0e4d6e",
        "secondary": "#88b4cc",
        "secondary-container": "#1a3a4e",
        "tertiary": "#c8a0f0",
        "tertiary-container": "#3d2060",
        "error": "#ff6b6b",
        "error-container": "#3d1414",
        "on-background": "#e0e8f0",
        "on-surface": "#e0e8f0",
        "on-surface-variant": "#a0b4c4",
        "on-primary": "#001f2e",
        "on-primary-container": "#c8eaff",
        "on-secondary": "#001f2e",
        "on-secondary-container": "#c0d8e8",
        "on-tertiary": "#1a002e",
        "on-tertiary-container": "#e8d0ff",
        "on-error": "#1a0000",
        "on-error-container": "#ffb3b3",
        "outline": "#4a6070",
        "outline-variant": "#2a3a48",
        "surface-tint": "#7dd3fc",
        "inverse-surface": "#e0e8f0",
        "inverse-on-surface": "#0a0e1a",
        "inverse-primary": "#0a4c6e",
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        lg: "1rem",
        xl: "1.5rem",
        full: "9999px"
      },
      fontFamily: {
        headline: ["Inter", "sans-serif"],
        display: ["Inter", "sans-serif"],
        body: ["Inter", "sans-serif"],
        label: ["Inter", "sans-serif"]
      }
    },
  },
  plugins: [],
}
