/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0F172A',
        surfaceDark: '#1E293B',
        surfaceLight: '#F8FAFC',
      },
    },
  },
  plugins: [],
};
