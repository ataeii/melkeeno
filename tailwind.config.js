/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'sans-serif'],
      },
      gridTemplateColumns: {
        '70/30': '70% 28%',
      },
      colors: {
        // Coral accent scale in the style of Airbnb's palette (white surfaces, #FF385C accent); previously sampled from the official
        // خانه‌داده logo mark — overrides Tailwind's default `blue`, so every
        // existing bg-blue-*/text-blue-* class rebrands in place site-wide.
        blue: {
          50: '#FFF1F3', 100: '#FFE0E5', 200: '#FFC7D0', 300: '#FF9DAD', 400: '#FF6B86',
          500: '#FF385C', 600: '#E31C5F', 700: '#BD1E59', 800: '#99194B', 900: '#7A1740', 950: '#430A21',
        },
        // Deep navy from the logo mark, used for the logo/wordmark and
        // headings instead of the gold scale above.
        navy: {
          50: '#F0F4FA',
          100: '#DAE5F1',
          200: '#B4CAE4',
          300: '#87ABD4',
          400: '#5689C2',
          500: '#39689D',
          600: '#2E547F',
          700: '#27486D',
          800: '#203A58',
          900: '#182C43',
          950: '#0E1925',
        },
        // Background cream, sampled from the logo mark's backdrop.
        cream: {
          DEFAULT: '#FFFFFF',
          dark: '#EBEBEB',
        },
      },
    },
  },
  plugins: [],
};
