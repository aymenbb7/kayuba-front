/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kayuba: {
          black: '#050505',
          gold: '#d4af37',
          cream: '#f5efe4',
          brown: '#8b5a2b',
        }
      },
      fontFamily: {
        heading: ['Playfair Display', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'luxury': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'luxury-gold': '0 4px 30px rgba(212, 175, 55, 0.15)',
      },
      backgroundImage: {
        'luxury-gradient': 'linear-gradient(to right, #050505, #1a1a1a)',
      }
    },
  },
  plugins: [],
}
