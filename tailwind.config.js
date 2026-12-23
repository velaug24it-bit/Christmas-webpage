/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050a18',
          900: '#081024',
          800: '#0d1838',
          700: '#16254f',
          600: '#21366e',
        },
        gold: {
          100: '#fff6d6',
          200: '#ffe8a3',
          300: '#ffd97d',
          400: '#f4c453',
          500: '#e0a82e',
          600: '#b88318',
        },
        crimson: {
          400: '#ef5350',
          500: '#d62839',
          600: '#b21e2b',
          700: '#8a1420',
        },
        pine: {
          400: '#2d8a5b',
          500: '#1d6142',
          600: '#14452f',
          700: '#0d3121',
          800: '#082015',
        },
        snow: {
          50: '#f8fbff',
          100: '#eef4fc',
          200: '#dbe7f7',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(244, 196, 83, 0.35)',
        'glow-strong': '0 0 36px rgba(255, 217, 125, 0.55)',
        lantern: '0 0 18px rgba(255, 193, 77, 0.65)',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.35', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        warmPulse: {
          '0%, 100%': { opacity: '0.78' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        twinkle: 'twinkle 3.2s ease-in-out infinite',
        float: 'float 4.5s ease-in-out infinite',
        'warm-pulse': 'warmPulse 2.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
