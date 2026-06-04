import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        espresso: "#1c1714",
        espresso2: "#272019",
        cream: "#f6f1e9",
        cream2: "#efe7da",
        paper: "#fbf8f3",
        bronze: "#b67a3d",
        bronzed: "#9c6630",
        ink: "#2a221c",
        muted: "#8a7d6e",
        line: "#e3d8c7",
        ok: "#3f7d52",
        danger: "#b4513f",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["'Plus Jakarta Sans'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
