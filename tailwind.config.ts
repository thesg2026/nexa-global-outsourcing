import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0B1F3B', 700: '#13305A', 600: '#1B4073', 50: '#EEF2F8' },
        gold: { DEFAULT: '#D4AF37', 600: '#B8942A', 100: '#F7EDC6' },
        warm: { DEFAULT: '#FAF7F0', 100: '#F2EDE0', 300: '#D9D2C0' },
        ink: { DEFAULT: '#1B2433', soft: '#4A5568' },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '1rem' },
      boxShadow: { card: '0 1px 2px rgba(11,31,59,.06), 0 8px 24px -12px rgba(11,31,59,.18)' },
    },
  },
  plugins: [],
};
export default config;
