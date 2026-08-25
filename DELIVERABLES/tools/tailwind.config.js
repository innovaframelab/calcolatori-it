/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        // brand-* mappato a CSS variables per supportare dark/light toggle.
        brand: {
          DEFAULT: 'var(--accent)',
          500: 'var(--accent)',
          600: 'var(--accent-hover)',
          700: 'var(--accent-hover)'
        },
        bg: {
          base: 'var(--bg-base)',
          surface: 'var(--bg-surface)',
          'surface-strong': 'var(--bg-surface-strong)'
        },
        fg: {
          primary: 'var(--fg-primary)',
          secondary: 'var(--fg-secondary)',
          tertiary: 'var(--fg-tertiary)'
        },
        accent: {
          glow: 'var(--accent-glow)',
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)'
        }
      },
      fontFamily: {
        // Inter (sans geometrica) e Lora (serif heading) caricati via next/font.
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['var(--font-lora)', 'Georgia', 'Times New Roman', 'serif']
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        glow: 'var(--shadow-glow)'
      },
      backgroundImage: {
        'gradient-radial': 'var(--gradient-radial)'
      }
    }
  },
  plugins: [
    // Plugin custom per utilities che dipendono dai token CSS.
    function ({ addUtilities, addComponents }) {
      addUtilities({
        '.bg-base': { 'background-color': 'var(--bg-base)' },
        '.bg-surface': { 'background-color': 'var(--bg-surface)' },
        '.bg-surface-strong': { 'background-color': 'var(--bg-surface-strong)' },
        '.border-glass': { 'border-color': 'var(--bg-surface-border)' },
        '.text-primary-fg': { color: 'var(--fg-primary)' },
        '.text-secondary-fg': { color: 'var(--fg-secondary)' },
        '.text-tertiary-fg': { color: 'var(--fg-tertiary)' }
      });
    }
  ]
};