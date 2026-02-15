/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./pages/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Theme tokens (pulled from CSS variables in globals.css)
        clinicBg: "rgb(var(--clinic-bg) / <alpha-value>)",
        clinicCard: "rgb(var(--clinic-card) / <alpha-value>)",
        clinicBorder: "rgb(var(--clinic-border) / <alpha-value>)",
        clinicText: "rgb(var(--clinic-text) / <alpha-value>)",
        clinicMuted: "rgb(var(--clinic-muted) / <alpha-value>)",

        // Brand colors: dark red + dark yellow (gold)
        clinicRed: "rgb(var(--clinic-red) / <alpha-value>)",
        clinicGold: "rgb(var(--clinic-gold) / <alpha-value>)",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.25)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
