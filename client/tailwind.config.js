export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { cream: '#fff0f3', blush: '#ffe0e7', pink: '#ff758f', berry: '#a81f48', ink: '#4a1c2c', soft: '#854557' },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        server: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: { glow: '0 18px 45px -22px rgba(255, 117, 143, 0.75)' },
    },
  },
};
