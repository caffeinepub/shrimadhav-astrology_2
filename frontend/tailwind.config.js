import typography from '@tailwindcss/typography';
import containerQueries from '@tailwindcss/container-queries';
import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['index.html', 'src/**/*.{js,ts,jsx,tsx,html,css}'],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px'
      }
    },
    extend: {
      colors: {
        border: 'oklch(var(--border))',
        input: 'oklch(var(--input))',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        background: 'oklch(var(--background))',
        foreground: 'oklch(var(--foreground))',
        primary: {
          DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'oklch(var(--secondary) / <alpha-value>)',
          foreground: 'oklch(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'oklch(var(--destructive) / <alpha-value>)',
          foreground: 'oklch(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground) / <alpha-value>)'
        },
        accent: {
          DEFAULT: 'oklch(var(--accent) / <alpha-value>)',
          foreground: 'oklch(var(--accent-foreground))'
        },
        popover: {
          DEFAULT: 'oklch(var(--popover))',
          foreground: 'oklch(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'oklch(var(--card))',
          foreground: 'oklch(var(--card-foreground))'
        },
        chart: {
          1: 'oklch(var(--chart-1))',
          2: 'oklch(var(--chart-2))',
          3: 'oklch(var(--chart-3))',
          4: 'oklch(var(--chart-4))',
          5: 'oklch(var(--chart-5))'
        },
        sidebar: {
          DEFAULT: 'oklch(var(--sidebar))',
          foreground: 'oklch(var(--sidebar-foreground))',
          primary: 'oklch(var(--sidebar-primary))',
          'primary-foreground': 'oklch(var(--sidebar-primary-foreground))',
          accent: 'oklch(var(--sidebar-accent))',
          'accent-foreground': 'oklch(var(--sidebar-accent-foreground))',
          border: 'oklch(var(--sidebar-border))',
          ring: 'oklch(var(--sidebar-ring))'
        },
        // Custom Cosmic Light palette
        ivory: 'oklch(0.985 0.008 85)',
        'ivory-dark': 'oklch(0.96 0.012 85)',
        gold: {
          DEFAULT: 'oklch(0.68 0.12 75)',
          light: 'oklch(0.82 0.1 80)',
          dark: 'oklch(0.55 0.1 65)',
          50: 'oklch(0.97 0.02 80)',
          100: 'oklch(0.94 0.04 78)',
          200: 'oklch(0.88 0.07 76)',
          300: 'oklch(0.82 0.1 75)',
          400: 'oklch(0.75 0.12 74)',
          500: 'oklch(0.68 0.12 75)',
          600: 'oklch(0.62 0.11 70)',
          700: 'oklch(0.55 0.1 65)',
          800: 'oklch(0.48 0.09 62)',
          900: 'oklch(0.38 0.07 60)',
        },
        saffron: {
          DEFAULT: 'oklch(0.65 0.2 45)',
          light: 'oklch(0.75 0.18 50)',
          dark: 'oklch(0.55 0.2 40)',
          50: 'oklch(0.97 0.03 55)',
          100: 'oklch(0.93 0.07 52)',
          500: 'oklch(0.65 0.2 45)',
          600: 'oklch(0.58 0.2 42)',
          700: 'oklch(0.52 0.19 40)',
        },
        charcoal: 'oklch(0.18 0.02 60)',
        'warm-gray': 'oklch(0.52 0.02 60)',
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        body: ['Open Sans', 'sans-serif'],
        sans: ['Open Sans', 'sans-serif'],
      },
      fontSize: {
        'display': ['3.5rem', { lineHeight: '1.1', fontWeight: '700' }],
        'hero': ['2.75rem', { lineHeight: '1.15', fontWeight: '700' }],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(0,0,0,0.05)',
        gold: '0 4px 20px oklch(0.68 0.12 75 / 0.25)',
        'gold-lg': '0 8px 40px oklch(0.68 0.12 75 / 0.3)',
        card: '0 2px 16px oklch(0.18 0.02 60 / 0.08)',
        'card-hover': '0 8px 32px oklch(0.18 0.02 60 / 0.14)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' }
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' }
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 4s ease-in-out infinite',
      }
    }
  },
  plugins: [typography, containerQueries, animate]
};
