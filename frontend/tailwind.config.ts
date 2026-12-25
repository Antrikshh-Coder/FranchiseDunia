import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/context/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#071530',
          900: '#0B1F44',
          800: '#122D5E',
        },
        royal: {
          600: '#0F4EC7',
        },
        electric: {
          500: '#1D7AFC',
          400: '#4DA3FF',
        },
        cyan: {
          300: '#7DD3FC',
        },
        ice: {
          50: '#F4F8FD',
          100: '#E8F0FB',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        glass: '0 12px 36px -8px rgba(7, 21, 48, 0.14), 0 2px 6px rgba(7, 21, 48, 0.06)',
        card: '0 4px 20px -2px rgba(11, 31, 68, 0.06), 0 1px 3px rgba(11, 31, 68, 0.04)',
        'card-hover': '0 16px 36px -6px rgba(15, 78, 199, 0.14), 0 4px 12px rgba(11, 31, 68, 0.06)',
        'dark-glass': '0 18px 40px -10px rgba(7, 21, 48, 0.42), inset 0 1px 0 rgba(125, 211, 252, 0.25)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
