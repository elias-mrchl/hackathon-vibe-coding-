/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Anti-Slop Solid Architecture
        canvas: '#09090b',       // Fond principal opaque (zinc-950)
        panel: '#121215',        // Surface secondaire (panneaux, barres)
        surface: '#18181b',      // Surface carte / container (zinc-900)
        surfaceElevated: '#202024',
        hairline: '#27272a',     // Bordure solide 1px (zinc-800)
        hairlineHover: '#3f3f46',
        accent: {
          DEFAULT: '#3b82f6',    // Bleu franc pour les actions interactives
          hover: '#2563eb',
          subtle: '#1d4ed8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.035em',
      },
    },
  },
  plugins: [],
}
