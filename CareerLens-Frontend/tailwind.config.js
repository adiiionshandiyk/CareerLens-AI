/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0F131D',
        surface: {
          lowest: '#0A0E18',
          low: '#171B26',
          DEFAULT: '#1C1F2A',
          high: '#262A35',
          highest: '#313540',
        },
        border: '#4A4455',
        outline: '#958DA1',
        foreground: '#DFE2F1',
        muted: '#CCC3D8',
        primary: {
          DEFAULT: '#7C3AED',
          foreground: '#EDE0FF',
          ink: '#D2BBFF',
        },
        secondary: {
          DEFAULT: '#03B5D3',
          foreground: '#00424E',
          ink: '#4CD7F6',
        },
        success: {
          DEFAULT: '#34D399',
          container: '#064E3B',
          foreground: '#A7F3D0',
        },
        warning: {
          DEFAULT: '#FBBF24',
          container: '#78350F',
          foreground: '#FDE68A',
        },
        danger: {
          DEFAULT: '#FFB4AB',
          container: '#93000A',
          foreground: '#FFDAD6',
        },
      },
      fontFamily: {
        display: ['"Red Hat Text"', 'sans-serif'],
        headline: ['"Red Hat Text"', 'sans-serif'],
        body: ['"Instrument Sans"', 'sans-serif'],
        mono: ['"Spline Sans Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
