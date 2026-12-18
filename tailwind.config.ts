import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f3f1ff", 100: "#e9e5ff", 200: "#d4ccff", 300: "#b6a9ff",
          400: "#9580fb", 500: "#7c5cf5", 600: "#6a3fe8", 700: "#5a31cc",
          800: "#4a2ba5", 900: "#3d2784",
        },
      },
      boxShadow: { card: "0 1px 2px rgba(30,27,75,.05), 0 4px 16px rgba(30,27,75,.05)" },
    },
  },
  plugins: [],
};
export default config;
