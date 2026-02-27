/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#FDE68A',
          DEFAULT: '#F59E0B', // Golden Amber
          dark: '#B45309',
        },
        secondary: {
          light: '#334155',
          DEFAULT: '#0F172A', // Slate Dark
          dark: '#020617',
        },
        accent: {
          light: '#34D399',
          DEFAULT: '#10B981', // Emerald
          dark: '#059669',
        },
        background: '#020617',
        surface: '#1E293B',
      },
      fontFamily: {
        outfit: ["Outfit-Regular"],
        'outfit-bold': ["Outfit-Bold"],
        inter: ["Inter-Regular"],
      },
    },
  },
  plugins: [],
};
