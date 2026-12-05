import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        aurora: {
          cyan: '#22d3ee',
          violet: '#8b5cf6',
          pink: '#f472b6',
          blue: '#3b82f6',
        },
        dark: {
          bg: '#06060e',
          card: '#0e0e1a',
          nav: '#08080f',
          border: '#1e1e33',
        }
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(139, 92, 246, 0.45)',
        'glow-cyan': '0 0 40px -8px rgba(34, 211, 238, 0.4)',
        'card-3d': '0 30px 60px -22px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.06) inset',
      },
    },
  },
  plugins: [],
};
export default config;
