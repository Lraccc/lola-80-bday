/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Same palette as the main invitation site, for a matching look.
      colors: {
        cream: { DEFAULT: '#FBF7EA', deep: '#F3ECD8' },
        blush: { light: '#FBE9EF', DEFAULT: '#F6D7E0', deep: '#EFC2D1' },
        petal: { DEFAULT: '#EC9CBE', deep: '#E27FA9' },
        rose: { DEFAULT: '#B4718A', deep: '#9E5C77' },
        sage: { light: '#D5E2CC', DEFAULT: '#AEC6A1', deep: '#87A878' },
        forest: { DEFAULT: '#2E6B3E', deep: '#1F5230' },
        mauve: { DEFAULT: '#8E5265', deep: '#74404F' },
        gold: { DEFAULT: '#C9A24B', deep: '#A88431' },
        cocoa: { DEFAULT: '#5C4B41', light: '#7A695E' },
      },
      fontFamily: {
        script: ['"Great Vibes"', 'cursive'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
