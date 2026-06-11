/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        rose: {
          DEFAULT: '#C9A9A6',
          deep: '#A67C7A',
          muted: '#E8D5D3',
        },
        sage: {
          DEFAULT: '#8FA68E',
          deep: '#6B8570',
          muted: '#C5D4C4',
        },
        slate: {
          soft: '#5C6670',
          muted: '#8B939C',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
