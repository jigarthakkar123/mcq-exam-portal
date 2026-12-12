/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        swiss: {
          bg: "#FFFFFF",
          surface: "#F7F7F8",
          border: "#E2E4E9",
          ink: "#111318",
          muted: "#5A6070",
          accent: "#002FA7",
          accentHover: "#002382",
          danger: "#E4002B",
          success: "#059669",
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Helvetica Neue"', "Helvetica", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
