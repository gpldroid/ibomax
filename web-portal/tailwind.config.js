/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Tajawal", "system-ui", "sans-serif"],
      },
      colors: {
        midnight: "#090d18",
        panel: "#111827",
        accent: "#7c5cff",
      },
      boxShadow: {
        glow: "0 18px 60px rgba(0,0,0,.28)",
      },
    },
  },
  plugins: [],
};
