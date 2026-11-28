/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'sans-serif'],
        hanzi: ['"Noto Serif SC"', 'serif'],
      },
      colors: {
        paper: '#F8F7F4',
        surface: '#FFFFFF',
        ink: '#1C1B19',
        muted: '#6E6A63',
        cinnabar: '#B83B33',
        jade: '#2A6F5E',
        brick: '#C93B3B',
        border: '#E6E2DA',
        tactile: '#DCD7CD'
      }
    },
  },
  plugins: [],
}
