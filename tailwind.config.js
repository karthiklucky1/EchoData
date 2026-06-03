/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50:  "#f7f7f8",
          100: "#eeeef1",
          200: "#d9d9df",
          300: "#b8b8c2",
          400: "#8d8d9b",
          500: "#6b6b7a",
          600: "#52525e",
          700: "#3f3f48",
          800: "#27272e",
          900: "#17171c",
        },
        brand: {
          50:  "#eef4ff",
          100: "#dbe7ff",
          200: "#bdd2ff",
          300: "#90b4ff",
          400: "#5d8bff",
          500: "#3a66f5",
          600: "#2a4be0",
          700: "#243dbb",
          800: "#243695",
          900: "#243076",
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)',
      },
    },
  },
  plugins: [],
};
