import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        brand: {
          primary: '#6425E8',
          dark: '#4B1BC7',
          navy: '#11112B',
          bg: '#F8F7FC',
          light: '#F0EAFF',
          grey: '#74738A',
        },
        primary: {
          DEFAULT: '#6425E8',
          foreground: '#FFFFFF',
        },
        navy: {
          DEFAULT: '#11112B',
          light: '#1B1B3D',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#11112B',
        },
        muted: {
          DEFAULT: '#F0EAFF',
          foreground: '#74738A',
        },
        border: '#E8E5F3',
        input: '#E8E5F3',
        ring: '#6425E8',
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(17, 17, 43, 0.05)',
        'card-hover': '0 12px 30px -4px rgba(100, 37, 232, 0.12)',
        brand: '0 10px 25px -5px rgba(100, 37, 232, 0.3)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
