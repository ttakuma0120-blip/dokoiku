/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans JP"', 'Hiragino Kaku Gothic ProN', 'sans-serif'],
        serif: ['"Shippori Mincho"', 'Georgia', 'serif'],
      },
      colors: {
        kaki: {
          50:  '#FEF4F0',
          100: '#FDE3D8',
          400: '#EF8060',
          500: '#E85D3A',
          600: '#C94A28',
        },
        forest: {
          50:  '#EEF4F0',
          100: '#D4E6D8',
          400: '#4A8C5C',
          500: '#2D6A42',
          600: '#1B3828',
          700: '#122A1C',
          800: '#0D1F14',
        },
        warm: {
          50:  '#F6F2EC',
          100: '#EDE6DA',
          200: '#DDD4C4',
          300: '#C8BAA5',
          400: '#A89880',
          500: '#7A6E60',
        },
      },
      boxShadow: {
        'card': '0 2px 12px rgba(27, 56, 40, 0.08)',
        'card-hover': '0 8px 24px rgba(27, 56, 40, 0.14)',
        'bottom-nav': '0 -1px 0 rgba(27, 56, 40, 0.08), 0 -4px 16px rgba(27, 56, 40, 0.06)',
      },
    },
  },
  plugins: [],
}
