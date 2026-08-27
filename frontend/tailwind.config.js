/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
          900: 'hsl(var(--primary-900) / <alpha-value>)',
          700: 'hsl(var(--primary-700) / <alpha-value>)',
          500: 'hsl(var(--primary-500) / <alpha-value>)',
          100: 'hsl(var(--primary-100) / <alpha-value>)',
          50: 'hsl(var(--primary-50) / <alpha-value>)',
        },
        accent: {
          teal: 'hsl(var(--accent-teal) / <alpha-value>)',
        },
        teal: {
          100: 'hsl(var(--teal-100) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        pass: {
          DEFAULT: 'hsl(var(--pass) / <alpha-value>)',
          bg: 'hsl(var(--pass-bg) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'hsl(var(--warning) / <alpha-value>)',
          bg: 'hsl(var(--warning-bg) / <alpha-value>)',
        },
        fail: {
          DEFAULT: 'hsl(var(--fail) / <alpha-value>)',
          bg: 'hsl(var(--fail-bg) / <alpha-value>)',
        },
        info: {
          DEFAULT: 'hsl(var(--info) / <alpha-value>)',
          bg: 'hsl(var(--info-bg) / <alpha-value>)',
        },
        neutral: {
          950: 'hsl(var(--neutral-950) / <alpha-value>)',
          600: 'hsl(var(--neutral-600) / <alpha-value>)',
          200: 'hsl(var(--neutral-200) / <alpha-value>)',
          50: 'hsl(var(--neutral-50) / <alpha-value>)',
        },
        /* Landing-page-only palette. Values come from --land-* vars so the
           page can switch between its own light and dark themes. */
        land: {
          bg: 'hsl(var(--land-bg) / <alpha-value>)',
          surface: 'hsl(var(--land-surface) / <alpha-value>)',
          raised: 'hsl(var(--land-raised) / <alpha-value>)',
          line: 'hsl(var(--land-line) / <alpha-value>)',
          ink: 'hsl(var(--land-ink) / <alpha-value>)',
          muted: 'hsl(var(--land-muted) / <alpha-value>)',
          ember: 'hsl(var(--land-ember) / <alpha-value>)',
          'ember-deep': 'hsl(var(--land-ember-deep) / <alpha-value>)',
          saffron: 'hsl(var(--land-saffron) / <alpha-value>)',
          jade: 'hsl(var(--land-jade) / <alpha-value>)',
          plum: 'hsl(var(--land-plum) / <alpha-value>)',
          hi: 'hsl(var(--land-hi) / <alpha-value>)',
          lo: 'hsl(var(--land-lo) / <alpha-value>)',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['Hanken Grotesk Variable', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        heading: ['Schibsted Grotesk Variable', 'Noto Sans Devanagari', 'sans-serif'],
        ai: ['Newsreader Variable', 'Noto Sans Devanagari', 'Georgia', 'serif'],
        mono: ['Spline Sans Mono Variable', 'ui-monospace', 'monospace'],
        hero: ['Fraunces Variable', 'Schibsted Grotesk Variable', 'serif'],
        hi: ['Noto Sans Devanagari', 'Hanken Grotesk Variable', 'sans-serif'],
      },
      fontSize: {
        h1: ['2rem', { lineHeight: '1.25', fontWeight: '700' }],
        h2: ['1.5rem', { lineHeight: '1.3', fontWeight: '700' }],
        h3: ['1.125rem', { lineHeight: '1.4', fontWeight: '600' }],
        body: ['1rem', { lineHeight: '1.5', fontWeight: '400' }],
        small: ['0.8125rem', { lineHeight: '1.5', fontWeight: '400' }],
      },
      spacing: {
        18: '4.5rem',
      },
      maxWidth: {
        reading: '52.5rem',
        '5xl': '64rem',
      },
      minHeight: {
        touch: '44px',
      },
    },
  },
  plugins: [],
}
