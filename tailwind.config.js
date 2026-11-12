/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0B',
        coal: '#060607',
        surface: '#141416',
        raised: '#1B1B20',
        hairline: '#26262C',
        lime: '#D8FF3E',
        limedeep: '#B9E01F',
        violet: '#7C5CFF',
        lav: '#B9A9FF',
        blush: '#FF7CAB',
        sky: '#6FC4F5',
        copper: '#C87B4A',
        chalk: '#F4F4F2',
        mute: '#8E8E96',
      },
      fontFamily: {
        display: ['Outfit', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '26px',
        slab: '32px',
        pill: '999px',
      },
      boxShadow: {
        card: '0 18px 40px -24px rgba(0,0,0,0.9)',
        nav: '0 22px 45px -18px rgba(0,0,0,0.85)',
        lime: '0 22px 50px -26px rgba(216,255,62,0.55)',
        sheet: '0 -18px 50px -20px rgba(0,0,0,0.65)',
      },
      transitionTimingFunction: {
        rep: 'cubic-bezier(.2,.8,.2,1)',
      },
      keyframes: {
        riseIn: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        sheetUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseDot: {
          '0%,100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.35', transform: 'scale(0.85)' },
        },
        breathe: {
          '0%,100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        riseIn: 'riseIn .42s cubic-bezier(.2,.8,.2,1) both',
        sheetUp: 'sheetUp .38s cubic-bezier(.2,.8,.2,1) both',
        fadeIn: 'fadeIn .25s ease-out both',
        pulseDot: 'pulseDot 1.6s ease-in-out infinite',
        breathe: 'breathe 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
