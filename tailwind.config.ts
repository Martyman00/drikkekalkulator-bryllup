import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        rosewood: {
          50: "#fff7f6",
          100: "#ffe9e6",
          200: "#ffd7d2",
          300: "#f8b7b0",
          400: "#eb8f87",
          500: "#d96d67",
          600: "#bf514d",
          700: "#9e403e",
          800: "#813737",
          900: "#6b3232"
        },
        linen: "#fbf6ef",
        porcelain: "#f7faf9",
        ink: "#26302f",
        sage: "#dfe9e0"
      },
      boxShadow: {
        soft: "0 18px 45px rgba(71, 56, 48, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
