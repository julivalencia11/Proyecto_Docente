/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        wine: {
          50:  '#fdf8f3',
          100: '#f5e9d9',
          200: '#eacfb0',
          300: '#dcaf80',
          400: '#cc8a4f',
          500: '#b8722e',
          600: '#9a5c22',
          700: '#7d4a1c',
          800: '#623a17',
          900: '#4a2c12',
          950: '#2e1a0a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
