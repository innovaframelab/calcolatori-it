/** @type {import('tailwindcss').Config} */
// Sostituisce DELIVERABLES/tools/tailwind.config.js
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: { DEFAULT: 'var(--canvas)', 2: 'var(--canvas-2)', 3: 'var(--canvas-3)' },
        surface: { DEFAULT: 'var(--surface)', soft: 'var(--surface-soft)', sunk: 'var(--surface-sunk)' },
        ink: { DEFAULT: 'var(--ink)', 2: 'var(--ink-2)', 3: 'var(--ink-3)' },
        line: { DEFAULT: 'var(--line)', soft: 'var(--line-soft)' },
        btn: { DEFAULT: 'var(--btn)', ink: 'var(--btn-ink)' },
        accent: { DEFAULT: 'var(--accent)', ink: 'var(--accent-ink)' }
      },
      fontFamily: {
        // next/font: Geist + Geist_Mono. Inter e Lora rimossi.
        sans: ['var(--font-geist)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace']
      },
      borderRadius: {
        pill: 'var(--r-pill)',
        sm: 'var(--r-sm)',
        md: 'var(--r-md)',
        lg: 'var(--r-lg)',
        xl: 'var(--r-xl)'
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)'
      },
      backgroundImage: {
        olive: 'var(--grad-olive)',
        clay: 'var(--grad-clay)',
        mist: 'var(--grad-mist)',
        bone: 'var(--grad-bone)',
        'glow-1': 'var(--glow-1)',
        'glow-2': 'var(--glow-2)',
        'glow-3': 'var(--glow-3)'
      },
      fontWeight: { hairline: '200', light: '300' }
    }
  },
  plugins: []
};
