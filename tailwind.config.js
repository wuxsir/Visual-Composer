/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef3ff",
          100: "#dde7ff",
          200: "#b8ccff",
          300: "#8baaff",
          400: "#5f83ff",
          500: "#3c5df0",
          600: "#2e47d1",
          700: "#263aa8",
          800: "#203187",
          900: "#1b296d",
          950: "#10183f",
        },
      },
    },
  },
  plugins: [],
};
