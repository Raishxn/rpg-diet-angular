/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: 'var(--color-bg-primary)',
          secondary: 'var(--color-bg-secondary)',
          card: 'var(--color-bg-card)',
          glass: 'var(--color-bg-glass)',
        },
        border: {
          glass: 'var(--color-border-glass)',
        },
        primary: {
          gold: 'var(--color-primary-gold)',
          'gold-dim': 'var(--color-primary-gold-dim)',
          red: 'var(--color-primary-red)',
          blue: 'var(--color-primary-blue)',
          green: 'var(--color-primary-green)',
          orange: 'var(--color-primary-orange)',
          purple: 'var(--color-primary-purple)',
          cyan: 'var(--color-primary-cyan)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
        }
      },
      fontFamily: {
        main: ['Inter', '-apple-system', 'system-ui', 'sans-serif'],
        game: ['Orbitron', 'monospace'],
      },
      boxShadow: {
        'glow-gold': '0 0 20px var(--glow-gold)',
        'glow-blue': '0 0 15px var(--glow-blue)',
        'glow-red': '0 0 15px var(--glow-red)',
        'glow-green': '0 0 15px var(--glow-green)',
        'glow-purple': '0 0 20px var(--glow-purple)',
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite alternate',
        'toast-in': 'toast-in 0.4s ease',
        'toast-out': 'toast-out 0.4s ease forwards',
        'levelup-glow': 'levelup-glow 1s ease',
        'fade-in': 'fade-in 0.4s ease',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%': { filter: 'brightness(1)' },
          '100%': { filter: 'brightness(1.15)' },
        },
        'fade-in': {
          'from': { opacity: '0', transform: 'translateY(10px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        'toast-in': {
          'from': { opacity: '0', transform: 'translateX(40px)' },
          'to': { opacity: '1', transform: 'translateX(0)' },
        },
        'toast-out': {
          'from': { opacity: '1', transform: 'translateX(0)' },
          'to': { opacity: '0', transform: 'translateX(40px)' },
        },
        'levelup-glow': {
          '0%': { boxShadow: '0 0 0 0 rgba(107, 70, 193, 0.4)' },
          '50%': { boxShadow: '0 0 30px 10px rgba(107, 70, 193, 0.3)' },
          '100%': { boxShadow: '0 8px 32px rgba(0,0,0,0.4)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        }
      }
    },
  },
  plugins: [],
}
