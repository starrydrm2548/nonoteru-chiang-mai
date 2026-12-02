import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#1E4D3B",
          50: "#EEF5F2",
          100: "#D7E8E0",
          200: "#B1D1C3",
          300: "#82B39E",
          400: "#549178",
          500: "#347259",
          600: "#1E4D3B",
          700: "#193F31",
          800: "#143327",
          900: "#0E241C",
        },
        sage: {
          DEFAULT: "#E8F3EE",
          light: "#F4F9F6",
          muted: "#D4E7DE",
        },
        earth: {
          DEFAULT: "#6B705C",
          olive: "#5C6848",
          brown: "#7F5539",
          sand: "#F3EFE9",
          border: "#DED6C8",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          warm: "#F9FAF9",
          stone: "#F3F5F4",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Noto Sans Thai", "sans-serif"],
        serif: ["var(--font-serif)", "Noto Serif Thai", "serif"],
      },
      boxShadow: {
        soft: "0 10px 35px -10px rgba(30, 77, 59, 0.08)",
        card: "0 4px 24px -6px rgba(20, 51, 39, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
