import type { Config } from 'tailwindcss'
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sf)', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['var(--font-mono)', 'SF Mono', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        // Matte metallic palette — Apple-inspired, no neon
        titanium: { 50:'#f5f5f0', 100:'#e8e8e0', 200:'#d0d0c4', 300:'#b0b0a0', 400:'#8a8a78', 500:'#6b6b58', 600:'#545445', 700:'#3e3e34', 800:'#2a2a22', 900:'#1a1a14', 950:'#0d0d09' },
        silver:   { 50:'#f7f7f5', 100:'#efefec', 200:'#dcdcd6', 300:'#c4c4bb', 400:'#a8a89c', 500:'#8c8c7e', 600:'#6e6e62', 700:'#525248', 800:'#38382f', 900:'#222219', 950:'#111110' },
        slate:    { 50:'#f0f0f2', 100:'#e0e0e4', 200:'#c2c2ca', 300:'#9d9daa', 400:'#77778a', 500:'#5a5a6e', 600:'#454558', 700:'#323244', 800:'#222230', 900:'#14141e', 950:'#0a0a10' },
        graphite: { 50:'#f2f2f0', 100:'#e4e4e0', 200:'#cacac4', 300:'#a8a8a0', 400:'#848478', 500:'#686860', 600:'#525048', 700:'#3c3c35', 800:'#282822', 900:'#181815', 950:'#0c0c09' },
        chrome:   { 50:'#f8f8f7', 100:'#f0f0ee', 200:'#e0e0dc', 300:'#cbcbc4', 400:'#b2b2a8', 500:'#96968a', 600:'#78786c', 700:'#5c5c52', 800:'#40403a', 900:'#282824', 950:'#141412' },
        accent:   { DEFAULT:'#8b8b7a', light:'#a8a895', dark:'#6b6b5a' },
      },
      backgroundImage: {
        'metal-gradient': 'linear-gradient(135deg, #2a2a22 0%, #1a1a14 30%, #222219 60%, #1a1a14 100%)',
        'metal-light': 'linear-gradient(135deg, #f5f5f0 0%, #e8e8e0 30%, #efefec 60%, #f0f0ee 100%)',
        'chrome-shine': 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.04) 50%, transparent 80%)',
        'grid-dark': 'linear-gradient(rgba(139,139,122,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(139,139,122,0.06) 1px, transparent 1px)',
        'grid-light': 'linear-gradient(rgba(90,90,78,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(90,90,78,0.08) 1px, transparent 1px)',
      },
      backgroundSize: { 'grid': '40px 40px' },
      boxShadow: {
        'metal': '0 1px 0 rgba(255,255,255,0.05), 0 8px 32px rgba(0,0,0,0.4)',
        'metal-light': '0 1px 0 rgba(255,255,255,0.8), 0 8px 32px rgba(0,0,0,0.08)',
        'inset-metal': 'inset 0 1px 0 rgba(255,255,255,0.07), inset 0 -1px 0 rgba(0,0,0,0.2)',
        'card-dark': '0 0 0 1px rgba(139,139,122,0.12), 0 16px 48px rgba(0,0,0,0.5)',
        'card-light': '0 0 0 1px rgba(90,90,78,0.1), 0 8px 32px rgba(0,0,0,0.06)',
      },
      animation: {
        'shimmer': 'shimmer 2.5s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 4s linear infinite',
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float:   { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' } },
        scan:    { '0%': { top: '0%' }, '100%': { top: '100%' } },
      }
    },
  },
  plugins: [],
}
export default config
