/** @type {import('tailwindcss').Config} */
export default {
  // Mitigate third-party browser extensions (e.g. Tradelink) that inject broad CSS
  // against common class names: raise Tailwind utility specificity globally.
  important: true,
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
