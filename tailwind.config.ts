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
        grow: {
          goal:    '#6366f1', // indigo
          reality: '#f59e0b', // amber
          options: '#10b981', // emerald
          will:    '#3b82f6', // blue
        },
      },
    },
  },
  plugins: [],
}
export default config
