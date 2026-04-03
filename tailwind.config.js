/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Menlo', 'monospace'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      animation: {
        'in': 'in 0.15s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'zoom-in-95': 'zoomIn95 0.15s ease-out',
        'slide-in-from-bottom-2': 'slideInFromBottom2 0.2s ease-out',
        // New animations
        'fade-slide-up': 'fadeSlideUp 0.5s ease-out forwards',
        'shake': 'shake 0.5s ease-in-out',
        'count-up': 'countUp 0.3s ease-out',
        'progress-fill': 'progressFill 1s ease-out forwards',
        'stagger-in': 'fadeSlideUp 0.4s ease-out forwards',
        'row-slide-in': 'rowSlideIn 0.4s ease-out forwards',
        'green-pulse': 'greenPulse 1.5s ease-out',
        'shimmer': 'shimmer 1.5s infinite',
        'toast-slide-in': 'toastSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'bar-grow': 'barGrow 0.8s ease-out forwards',
        'page-enter': 'pageEnter 0.3s ease-out forwards',
        'expand': 'expand 0.3s ease-out forwards',
        'collapse': 'collapse 0.3s ease-out forwards',
      },
      keyframes: {
        in: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        zoomIn95: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        slideInFromBottom2: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        // New keyframes
        fadeSlideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '15%': { transform: 'translateX(-8px)' },
          '30%': { transform: 'translateX(8px)' },
          '45%': { transform: 'translateX(-6px)' },
          '60%': { transform: 'translateX(6px)' },
          '75%': { transform: 'translateX(-4px)' },
          '90%': { transform: 'translateX(4px)' },
        },
        progressFill: {
          from: { width: '0%' },
          to: { width: 'var(--progress-width)' },
        },
        rowSlideIn: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        greenPulse: {
          '0%': { backgroundColor: 'transparent' },
          '20%': { backgroundColor: 'rgba(16, 185, 129, 0.2)' },
          '60%': { backgroundColor: 'rgba(16, 185, 129, 0.1)' },
          '100%': { backgroundColor: 'transparent' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        toastSlideIn: {
          from: { opacity: '0', transform: 'translateX(100%) translateY(-10px)' },
          to: { opacity: '1', transform: 'translateX(0) translateY(0)' },
        },
        barGrow: {
          from: { transform: 'scaleY(0)', transformOrigin: 'bottom' },
          to: { transform: 'scaleY(1)', transformOrigin: 'bottom' },
        },
        pageEnter: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        expand: {
          from: { opacity: '0', maxHeight: '0', overflow: 'hidden' },
          to: { opacity: '1', maxHeight: '500px', overflow: 'hidden' },
        },
        collapse: {
          from: { opacity: '1', maxHeight: '500px', overflow: 'hidden' },
          to: { opacity: '0', maxHeight: '0', overflow: 'hidden' },
        },
      },
    },
  },
  plugins: [],
};