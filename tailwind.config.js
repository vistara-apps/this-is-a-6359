/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(240 10% 3%)',
        accent: 'hsl(270 70% 50%)',
        primary: 'hsl(240 70% 50%)',
        surface: 'hsl(240 10% 10%)',
        surfaceLight: 'hsl(240 10% 15%)',
        textPrimary: 'hsl(240 10% 90%)',
        textSecondary: 'hsl(240 10% 60%)',
        border: 'hsl(240 10% 20%)',
        success: 'hsl(120 70% 50%)',
        warning: 'hsl(45 70% 50%)',
        error: 'hsl(0 70% 50%)',
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'xxl': '32px',
      },
      borderRadius: {
        'sm': '6px',
        'md': '10px',
        'lg': '16px',
        'xl': '24px',
      },
      boxShadow: {
        'card': '0 4px 16px hsla(0, 0%, 0%, 0.3)',
        'dropdown': '0 8px 24px hsla(0, 0%, 0%, 0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.22,1,0.36,1)',
        'slide-up': 'slideUp 0.25s cubic-bezier(0.22,1,0.36,1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}