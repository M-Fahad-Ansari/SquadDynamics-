/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background) / <alpha-value>)',
        foreground: 'hsl(var(--foreground) / <alpha-value>)',
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary) / <alpha-value>)',
          foreground: 'hsl(var(--secondary-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
          foreground: 'hsl(var(--muted-foreground) / <alpha-value>)',
        },
        card: {
          DEFAULT: 'hsl(var(--card) / <alpha-value>)',
          foreground: 'hsl(var(--card-foreground) / <alpha-value>)',
        },
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input) / <alpha-value>)',
        ring: 'hsl(var(--ring) / <alpha-value>)',
        destructive: {
          DEFAULT: 'hsl(var(--destructive) / <alpha-value>)',
          foreground: 'hsl(var(--destructive-foreground) / <alpha-value>)',
        },
        role: {
          dl: 'hsl(var(--role-dl) / <alpha-value>)',
          lse: 'hsl(var(--role-lse) / <alpha-value>)',
          tl: 'hsl(var(--role-tl) / <alpha-value>)',
          po: 'hsl(var(--role-po) / <alpha-value>)',
          engineer: 'hsl(var(--role-engineer) / <alpha-value>)',
          admin: 'hsl(var(--role-admin) / <alpha-value>)',
        },
        tech: {
          be: 'hsl(var(--tech-be) / <alpha-value>)',
          web: 'hsl(var(--tech-web) / <alpha-value>)',
          automation: 'hsl(var(--tech-automation) / <alpha-value>)',
          ios: 'hsl(var(--tech-ios) / <alpha-value>)',
          android: 'hsl(var(--tech-android) / <alpha-value>)',
        },
        brand: {
          red: 'hsl(var(--brand-red) / <alpha-value>)',
          blue: 'hsl(var(--brand-blue) / <alpha-value>)',
          green: 'hsl(var(--brand-green) / <alpha-value>)',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-down': {
          from: { opacity: '0', transform: 'translateY(-6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(30px, -40px) scale(1.1)' },
          '66%': { transform: 'translate(-25px, 25px) scale(0.95)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out both',
        'slide-down': 'slide-down 0.15s ease-out both',
        blob: 'blob 14s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
