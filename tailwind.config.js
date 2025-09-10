/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2',
        'warm-stone': '#F0EBE3',
        sage: '#E8E2D4',
        'warm-beige': '#D4C5B0',
        'soft-taupe': '#B8A690',
        charcoal: '#3A3A3A',
        emerald: '#2D7D6B',
        'gold-accent': '#D4AF37',
        'warm-white': '#FEFCF8',
        // Keep some original colors for backward compatibility
        stone: {
          50: '#FEFCF8',
          100: '#FAF7F2',
          200: '#F0EBE3',
          300: '#E8E2D4',
          400: '#D4C5B0',
          500: '#B8A690',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        script: ['"Dancing Script"', 'cursive'],
      },
      fontWeight: {
        light: '300',
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      letterSpacing: {
        'wider': '0.05em',
        'widest': '0.1em',
        'luxury': '0.15em',
      },
      backgroundImage: {
        'warm-gradient': 'linear-gradient(135deg, #FAF7F2 0%, #F0EBE3 50%, #E8E2D4 100%)',
        'hero-gradient': 'linear-gradient(135deg, #FEFCF8 0%, #FAF7F2 30%, #F0EBE3 70%, #E8E2D4 100%)',
        'emerald-gradient': 'linear-gradient(135deg, #2D7D6B 0%, #10B981 100%)',
        'gold-gradient': 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
      },
      boxShadow: {
        'luxury': '0 4px 20px rgba(58, 58, 58, 0.08)',
        'luxury-lg': '0 8px 30px rgba(58, 58, 58, 0.12)',
        'warm': '0 4px 20px rgba(212, 175, 55, 0.15)',
        'emerald': '0 4px 20px rgba(45, 125, 107, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'gentle-bounce': 'gentleBounce 2s infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        gentleBounce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
}