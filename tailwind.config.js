/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'vibration-green': '#22c55e',
        'vibration-yellow': '#eab308',
        'vibration-red': '#ef4444',
        'temp-blue': '#3b82f6',
        'sound-purple': '#a855f7',
      },
    },
  },
  plugins: [],
}
