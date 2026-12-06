import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        ink: "#20242D",
        muted: "#737987",
        line: "#ECEEF2",
        brand: "#7659E8",
        mint: "#DDF5E9",
        peach: "#FFF0E5",
        lilac: "#F0ECFF"
      },
      boxShadow: {
        soft: "0 12px 36px rgba(27, 31, 42, 0.06)",
        card: "0 2px 12px rgba(27, 31, 42, 0.035)"
      }
    }
  },
  plugins: []
};
export default config;