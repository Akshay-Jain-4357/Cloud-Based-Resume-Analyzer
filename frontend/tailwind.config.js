/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FAFAFA',
        surface: '#FFFFFF',
        primary: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
        },
        secondary: '#F3F4F6',
        accent: '#0EA5E9',
        success: '#16A34A',
        warning: '#F59E0B',
        error: '#DC2626',
        border: '#E5E7EB',
        textPrimary: '#111827',
        textSecondary: '#4B5563',
        mutedText: '#6B7280',
      },
    },
  },
  plugins: [],
}
