/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        muted: '#4b5563',
        line: '#e5e7eb',
        surface: '#f8fafc',
        brand: {
          DEFAULT: '#6B204D',
          deep: '#6B204D',
        },
        gold: '#C49C23',
      },
      fontFamily: {
        sans: ['"Anek Devanagari"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Anek Devanagari"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
