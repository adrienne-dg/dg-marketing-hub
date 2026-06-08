import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dg: {
          navy: '#0e2340',
          'dark-navy': '#052c5b',
          teal: '#046596',
          blue: '#0088c8',
          indigo: '#263a7e',
          'light-blue': '#e6f7fd',
          cyan: '#43dafb',
          off: '#f5f5f5',
        },
      },
      lineClamp: {
        2: '2',
      },
    },
  },
  plugins: [],
};
export default config;
