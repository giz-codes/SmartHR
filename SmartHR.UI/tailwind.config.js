/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  // Uygulama tek tema (koyu) olarak yayınlanır; <html class="dark"> sabittir.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Ana vurgu: İndigo / mor
        brand: {
          DEFAULT: '#6366F1',
          soft: '#A5B4FC',
          deep: '#4F46E5',
          violet: '#8B5CF6',
        },
        // İkincil vurgu: Zümrüt
        accent: {
          DEFAULT: '#10B981',
          soft: '#34D399',
        },
        canvas: {
          light: '#0B0E1A',
          dark: '#0B0E1A',
        },
        panel: {
          light: '#141832',
          dark: '#141832',
        },
        sidebar: {
          light: '#0F1229',
          dark: '#0F1229',
        },
        surface: {
          dark: '#1B2042',
        },
        line: {
          light: '#262B52',
          dark: '#262B52',
        },
        ink: {
          light: '#E2E8F0',
          dark: '#F1F5F9',
          muted: '#94A3B8',
        },
        danger: {
          DEFAULT: '#EF4444',
          soft: '#FEE2E2',
          deep: '#7F1D1D',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 12px 32px -18px rgba(3, 6, 23, 0.9)',
        glow: '0 10px 30px -10px rgba(99, 102, 241, 0.55)',
      },
    },
  },
  plugins: [],
};
