/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        paper: {
          bg: "#f7f4ee",
          card: "#fdfbf7",
          raised: "#efe9df",
          text: "#1f1b16",
          secondary: "#5e554a",
          muted: "#7b7266",
        },
        ink: {
          deep: "#12110f",
          bg: "#161513",
          card: "#1c1a18",
          raised: "#262421",
          text: "#efe9de",
          secondary: "#aaa398",
          muted: "#8a847a",
        },
        seal: {
          500: "#e04f3d",
          600: "#c23b2b",
          700: "#a32e20",
        },
      },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        display: ["Newsreader", "Georgia", "serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      animation: {
        "fade-in": "fadeIn 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        "slide-up": "slideUp 200ms cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
