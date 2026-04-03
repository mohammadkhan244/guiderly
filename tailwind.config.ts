import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette
        cream: '#F5F0E8',
        brown: {
          DEFAULT: '#7B5E3A',
          light: '#A07B52',
          dark: '#5A4228',
        },
        gold: {
          DEFAULT: '#8B7340',
          light: '#C4A96B',
        },
        cobalt: '#1A56DB',
        flame: '#E8600A',
        olive: '#4A5C2A',
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}

export default config
