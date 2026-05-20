/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0d0d0d',
        surface: '#1a1a1a',
        tile: '#1f1f1f',
        'surface-elevated': '#252525',
        border: '#2a2a2a',
        netflix: '#e50914',
        capas: '#46d369',
        success: '#46d369',
        warning: '#f5a623',
        imminent: '#f5a623',
        'text-primary': '#ffffff',
        'text-secondary': '#808080',
        muted: '#808080',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '8px',
        btn: '6px',
      },
      fontSize: {
        'metric': ['1.8rem', { lineHeight: '1.1', fontWeight: '700' }],
      },
      letterSpacing: {
        label: '0.12em',
      },
    },
  },
  plugins: [],
};
