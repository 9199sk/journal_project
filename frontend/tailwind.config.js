/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#091529',
          900: '#0F2342',
          800: '#16325C',
          700: '#1F447A',
          100: '#E8EEF7',
          50: '#F4F7FB',
        },
        gold: {
          700: '#8A6400',
          600: '#A67C00',
          500: '#B8860B',
          100: '#FDF6E3',
        },
        teal: {
          800: '#095252',
          700: '#0D6E6E',
          50: '#EFF8F8',
        },
      },
      fontFamily: {
        serif: ['"Libre Baskerville"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
