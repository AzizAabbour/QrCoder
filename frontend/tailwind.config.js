/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          pink: '#FE2C55',
          pinkHover: '#E02449',
          soft: '#FFF1F4',
          black: '#111111',
        },
      },
      boxShadow: {
        soft: '0 4px 24px rgba(17, 17, 17, 0.06)',
        card: '0 10px 35px rgba(17, 17, 17, 0.07)',
        pink: '0 8px 24px rgba(254, 44, 85, 0.22)',
      },
    },
  },
  plugins: [],
};
