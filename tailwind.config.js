/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clay: '#C8896B',
        terracotta: '#D4735E',
        burnt: '#B85C4F',
        marigold: '#F4A460',
        saffron: '#F4B03E',
        coral: '#FF8C61',
        sand: '#E8D5C4',
        cream: '#F5EDE4',
        linen: '#FAF7F2',
        fuchsia: {
          DEFAULT: '#D946B5',
          50: '#FCE7F6',
          100: '#F9CEED',
          200: '#F59DDB',
          300: '#F06DC9',
          400: '#EC3CB7',
          500: '#D946B5',
          600: '#B83598',
          700: '#8A2772',
          800: '#5C1A4C',
          900: '#2E0D26',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
}
