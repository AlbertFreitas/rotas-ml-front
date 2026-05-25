/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#1E2F7D',
          yellow: '#F3D735',
          page: '#EEF2F7',
          card: '#F8FAFC',
          text: '#102042',
          muted: '#64748B',
          border: '#DCE3EE',
          green: '#34A853',
          orange: '#FB8C00',
          red: '#E53935',
        },
      },
      boxShadow: {
        soft: '0 2px 8px rgba(16, 32, 66, 0.08)',
      },
      borderRadius: {
        xl2: '1.2rem',
      },
    },
  },
  plugins: [],
};
