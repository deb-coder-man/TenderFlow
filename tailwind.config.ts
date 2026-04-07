import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary — teal
        primary: {
          DEFAULT: '#14b8a6',
          hover:   '#0d9488',
          light:   '#ccfbf1',
          50:  '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        // Accent — amber (deadlines, urgency)
        accent: {
          DEFAULT: '#f59e0b',
          light:   '#fef3c7',
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        },
        // Semantic
        success:     '#22c55e',
        warning:     '#f59e0b',
        destructive: '#ef4444',
        // Surfaces
        surface: {
          DEFAULT: 'var(--color-surface)',
          raised:  'var(--color-surface-raised)',
        },
        // Text
        'text-primary':   'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-muted':     'var(--color-text-muted)',
        // Sidebar
        sidebar: {
          bg:     '#0f172a',
          text:   '#e2e8f0',
          muted:  '#64748b',
          active: '#14b8a6',
          hover:  '#1e293b',
        },
        // Design system dark mode backgrounds
        dark: {
          bg:      '#0f172a',
          surface: '#1e293b',
          border:  '#334155',
        },
      },
      fontFamily: {
        sans:   ['var(--font-inter)', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        vendor: ['system-ui', '-apple-system', "'Segoe UI'", 'sans-serif'],
      },
      fontSize: {
        xs:   ['0.75rem',  { lineHeight: '1rem' }],
        sm:   ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem',     { lineHeight: '1.5rem' }],
        lg:   ['1.125rem', { lineHeight: '1.75rem' }],
        xl:   ['1.25rem',  { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem',  { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem',    { lineHeight: '1' }],
      },
      spacing: {
        // 4px grid extensions
        '4.5':  '1.125rem',
        '5.5':  '1.375rem',
        '13':   '3.25rem',
        '15':   '3.75rem',
        '18':   '4.5rem',
        '22':   '5.5rem',
        // Layout
        'sidebar': '240px',
        'header':  '64px',
      },
      borderRadius: {
        sm:   '0.25rem',
        md:   '0.5rem',   // default
        lg:   '0.75rem',
        xl:   '1rem',
        '2xl': '1.5rem',
        full: '9999px',
      },
      boxShadow: {
        sm:  '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        md:  '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        lg:  '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
        xl:  '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.05)',
        // Colored glow for primary CTA buttons
        'primary-glow': '0 0 0 3px rgb(20 184 166 / 0.2)',
        'focus':        '0 0 0 3px rgb(20 184 166 / 0.3)',
        inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.06)',
      },
      animation: {
        'fade-in':    'fadeIn 200ms ease-out',
        'slide-up':   'slideUp 250ms ease-out',
        'slide-down': 'slideDown 200ms ease-out',
        'spin-slow':  'spin 2s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%':   { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      screens: {
        xs: '375px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
      transitionDuration: {
        '150': '150ms',
        '200': '200ms',
        '250': '250ms',
        '300': '300ms',
      },
      gridTemplateColumns: {
        'stat-cards': 'repeat(auto-fit, minmax(200px, 1fr))',
        'vendor-grid': 'repeat(auto-fill, minmax(280px, 1fr))',
        'tender-grid': 'repeat(auto-fill, minmax(320px, 1fr))',
      },
      zIndex: {
        sidebar:  '40',
        header:   '30',
        modal:    '50',
        overlay:  '45',
        toast:    '60',
        dropdown: '35',
      },
    },
  },
  plugins: [
    // Add tailwindcss-animate if available; gracefully skip if not installed yet
    ...((() => {
      try {
        return [require('tailwindcss-animate')]
      } catch {
        return []
      }
    })()),
  ],
}

export default config
