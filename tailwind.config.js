module.exports = {
  content: [
    "./extension/Frontend/**/*.html",
    "./extension/Frontend/js/**/*.js"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#3b82f6",
        "neon-cyan": "#00f3ff",
        "neon-purple": "#bc13fe",
        "neon-rose": "#ff007c",
        "background-dark": "#050505",
        "card-start": "#1a1a1a",
        "card-end": "#0a0a0a",
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        full: "9999px"
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
}