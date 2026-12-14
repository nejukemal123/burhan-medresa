/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        emerald: {
          950: '#022c22',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#e8c547',
          500: '#d4af37',
          600: '#b8860b',
          700: '#92700c',
        },
      },
      fontFamily: {
        display: ['"Noto Sans Ethiopic"', '"Noto Naskh Arabic"', 'serif'],
        sans: ['"Noto Sans Ethiopic"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 10px 30px -12px rgba(184, 134, 11, 0.45)',
        card: '0 12px 40px -16px rgba(6, 78, 59, 0.35)',
      },
    },
  },
  plugins: [],
};
