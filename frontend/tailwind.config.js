/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // "Confetti & Ink" palette: white/near-black poster foundation with a
      // single disciplined spotlight color (sun) plus a deeper amber (spark)
      // for tonal range, and a neutral charcoal for muted text/dividers.
      colors: {
        sun: { DEFAULT: '#FFD400', light: '#FFEB66', deep: '#E6B800' },
        spark: { DEFAULT: '#FFB700', light: '#FFD466', deep: '#CC8F00' },
        ink: { DEFAULT: '#121212', light: '#3A3A3A', deep: '#000000' },
        paper: { DEFAULT: '#FFFFFF', light: '#FFFFFF', deep: '#F6F4EC' },
        charcoal: { DEFAULT: '#6B6B6B', light: '#9E9E9E', deep: '#454545' },
      },
      fontFamily: {
        script: ['"Dancing Script"', 'cursive'],
        display: ['Poppins', 'Georgia', 'serif'],
        body: ['Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%, 100%': { opacity: '0.45' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        shimmer: 'shimmer 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
