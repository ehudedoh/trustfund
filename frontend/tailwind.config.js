/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      rotate: { 8: '8deg' },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        logo: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  corePlugins: { preflight: true },
  plugins: [],
};
