/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4f6ff',
          100: '#e8ecff',
          200: '#cfd8ff',
          300: '#a9baff',
          400: '#7d94ff',
          500: '#5c6cff',
          600: '#454cf7',
          700: '#393edb',
          800: '#3136b0',
          900: '#2f358a'
        }
      }
    }
  },
  plugins: []
};
