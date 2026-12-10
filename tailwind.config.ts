import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#070709',
        obsidian: '#0F1014',
        graphite: '#181A20',
        slateDark: '#23262F',
        crimson: {
          DEFAULT: '#E11D48',
          hot: '#FF2A4B',
          deep: '#9F1239',
          glow: 'rgba(225, 29, 72, 0.35)',
        },
        ember: '#F97316',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        pixel: ['var(--font-pixel)', 'monospace'],
      },
      keyframes: {
        'screen-shake-mild': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '20%': { transform: 'translate3d(-2px, 1px, 0)' },
          '40%': { transform: 'translate3d(2px, -1px, 0)' },
          '60%': { transform: 'translate3d(-2px, -1px, 0)' },
          '80%': { transform: 'translate3d(2px, 1px, 0)' },
        },
        'screen-shake-furious': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '15%': { transform: 'translate3d(-5px, 3px, 0) rotate(-0.6deg)' },
          '30%': { transform: 'translate3d(5px, -3px, 0) rotate(0.6deg)' },
          '45%': { transform: 'translate3d(-4px, -2px, 0) rotate(-0.4deg)' },
          '60%': { transform: 'translate3d(4px, 3px, 0) rotate(0.5deg)' },
          '75%': { transform: 'translate3d(-3px, 1px, 0) rotate(-0.3deg)' },
          '90%': { transform: 'translate3d(3px, -2px, 0) rotate(0.3deg)' },
        },
        'robot-float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        'flame-flicker': {
          '0%, 100%': { transform: 'scaleY(1) translateY(0)', opacity: '0.95' },
          '50%': { transform: 'scaleY(1.18) translateY(-2px)', opacity: '1' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.8' },
          '70%': { transform: 'scale(1.18)', opacity: '0' },
          '100%': { transform: 'scale(1.18)', opacity: '0' },
        },
      },
      animation: {
        'shake-mild': 'screen-shake-mild 0.35s ease-in-out infinite',
        'shake-furious': 'screen-shake-furious 0.28s ease-in-out infinite',
        'robot-float': 'robot-float 3s ease-in-out infinite',
        'flame-flicker': 'flame-flicker 0.22s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
