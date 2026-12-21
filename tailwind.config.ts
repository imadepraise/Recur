import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#F5F3FF",
        muted: "#A6A0B8",
        violet: "#8B5CF6",
        canvas: "#0B0B12",
      },
      boxShadow: {
        soft: "0 12px 40px rgba(0, 0, 0, 0.28)",
      },
    },
  },
  plugins: [],
};
export default config;
