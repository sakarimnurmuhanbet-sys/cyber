/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        void: '#050807',
        panel: '#0a0f0d',
        raise: '#0f1613',
        line: '#1c2b24',
        grid: '#132019',
        neon: {
          50: '#e7fff0',
          100: '#c4ffdb',
          200: '#8dffb8',
          300: '#55ff97',
          400: '#2bff7c',
          500: '#00e65c',
          600: '#00b849',
          700: '#008a38',
          800: '#005c26',
          900: '#00301a',
        },
        amber: {
          DEFAULT: '#ffb347',
          dim: '#8a5a1a',
        },
        crimson: {
          DEFAULT: '#ff4757',
          dim: '#7a1f27',
        },
      },
      boxShadow: {
        glow: '0 0 12px rgba(0, 230, 92, 0.25)',
        'glow-sm': '0 0 6px rgba(0, 230, 92, 0.2)',
        scan: 'inset 0 0 60px rgba(0,0,0,0.5)',
      },
      animation: {
        blink: 'blink 1.1s step-end infinite',
        pulseSlow: 'pulse 3s ease-in-out infinite',
        scanline: 'scanline 8s linear infinite',
        fadeIn: 'fadeIn 0.25s ease-out',
        slideUp: 'slideUp 0.3s ease-out',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
