/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    }
  },
  plugins: []
};
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0D2B4E',
        accent: '#E8522A',
        appbg: '#EDF3FA',
        surface: '#FFFFFF',
        borderline: '#D6E1EE',
        mint: '#D8F3E5',
        mintText: '#1D7A4E',
        salmon: '#FAD4CC',
        salmonText: '#A63B28',
        muted: '#5E748D'
      },
      borderRadius: {
        xl2: '1rem'
      }
    }
  },
  plugins: []
};
