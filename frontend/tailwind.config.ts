import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: {
          teal: "#092C32",
          tealDeep: "#062329",
          tealSecondary: "#16464A",
          lime: "#C8F36A",
          limeLight: "#D9F995",
          limeDark: "#9ECB4A",
          offWhite: "#F8FAF7",
          white: "#FFFFFF",
          bodyText: "#526268",
          darkText: "#102E32",

          // Compatibility mappings
          deep: "#062329",
          navy: "#092C32",
          navyLight: "#16464A",
          surface: "#10383F",
          surfaceElevated: "#184F55",
          gold: "#C8F36A",
          goldLight: "#D9F995",
          goldDark: "#9ECB4A",
          goldMuted: "rgba(200, 243, 106, 0.18)",
          cream: "#F8FAF7",
          slate: "#526268",
          slateLight: "#7A8C93",
          slateDark: "#2B3D42",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "sans-serif"],
        heading: ["var(--font-heading)", "Space Grotesk", "sans-serif"],
        display: ["var(--font-display)", "Playfair Display", "serif"],
        data: ["var(--font-data)", "Manrope", "sans-serif"],
      },
      boxShadow: {
        lime: "0 0 25px -5px rgba(200, 243, 106, 0.4)",
        "lime-lg": "0 0 40px -5px rgba(200, 243, 106, 0.55)",
        gold: "0 0 25px -5px rgba(200, 243, 106, 0.4)",
        "gold-lg": "0 0 40px -5px rgba(200, 243, 106, 0.55)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.25)",
        card: "0 10px 30px -10px rgba(6, 35, 41, 0.12)",
        "card-hover": "0 20px 40px -15px rgba(6, 35, 41, 0.2)",
      },
      backgroundImage: {
        "teal-gradient": "linear-gradient(135deg, #092C32 0%, #062329 100%)",
        "teal-hero": "radial-gradient(circle at 70% 30%, #16464A 0%, #092C32 55%, #062329 100%)",
        "lime-gradient": "linear-gradient(135deg, #D9F995 0%, #C8F36A 100%)",
        "gold-gradient": "linear-gradient(135deg, #D9F995 0%, #C8F36A 100%)",
        "navy-radial": "radial-gradient(circle at 65% 30%, #16464A 0%, #092C32 55%, #062329 100%)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 6s ease-in-out infinite",
        "float-delayed": "float 6s ease-in-out 3s infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
