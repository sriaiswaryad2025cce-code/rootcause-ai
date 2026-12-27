/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#070b17',
          900: '#0b1120',
          800: '#111a2f',
          700: '#1a2542',
          600: '#26335a',
        },
        brand: {
          400: '#6c8cff',
          500: '#4f6dff',
          600: '#3b54e0',
        },
        accent: {
          400: '#a78bfa',
          500: '#8b5cf6',
        },
        sev: {
          critical: '#f43f5e',
          high: '#f97316',
          medium: '#eab308',
          low: '#38bdf8',
          ok: '#22c55e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
