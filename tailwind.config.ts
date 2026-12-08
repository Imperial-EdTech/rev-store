import type { Config } from "tailwindcss";

const config: Config = {
content: [
  "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  "./src/lib/**/*.{js,ts,jsx,tsx,mdx}"
],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: "#7A1820",
          deep: "#5E1118",
          light: "#9E2430",
          bright: "#9E2430"
        },
        ink: {
          DEFAULT: "#111113",
          soft: "#151517"
        },
        rev: {
          // Buy orange is dropped; these names now hold the brand gold.
          orange: "#F3C46B",
          orangeDeep: "#E5B055",
          peach: "#FFD9A8",
          peachSoft: "#FFE9CC"
        },
        cream: "#F5EDEA",
        paper: "#F3F1EF",
        slate: {
          ink: "#1E1B1A",
          body: "#5C5552"
        },
        glass: "rgba(255,255,255,0.06)"
      },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(243,196,107,.3), 0 30px 80px -10px rgba(0,0,0,.6)",
        card: "0 20px 60px -15px rgba(0,0,0,.5)",
        glass: "0 8px 32px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.08)"
      },
      backdropBlur: {
        xs: "2px"
      },
      borderRadius: {
        xl2: "1.25rem"
      }
    }
  },
  plugins: []
};

export default config;