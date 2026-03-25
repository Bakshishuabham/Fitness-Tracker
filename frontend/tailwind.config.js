/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Defining the FitPulse Brand Palette
        slate: {
          950: '#020617', // Deepest background
          900: '#0f172a', // Card backgrounds
          800: '#1e293b', // Borders and input fields
        },
        emerald: {
          400: '#34d399', // Highlights
          500: '#10b981', // Primary buttons and icons
          600: '#059669', // Hover states
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      }
    },
  },
  plugins: [],
}