/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Official OPERA BIO · MEDICAL AESTHETICS Brand Palette
        // Sampled directly from official logo: #041D31 -> #062A44 -> #0C3E63
        petrol: {
          950: '#041D31',
          900: '#062A44',
          800: '#093454',
          700: '#0C3E63',
          600: '#155482',
          400: '#63B3ED',
        },
        // Remapped to Official Deep Marine Navy (zero black)
        obsidian: {
          950: '#041D31',
          900: '#062A44',
          850: '#093454',
          800: '#0C3E63',
          700: '#155482',
        },
        // Glacial Ice Porcelain surfaces
        pearl: {
          50: '#FFFFFF',
          100: '#F3F7FB',
          200: '#E6EFF7',
          300: '#CDDFEE',
        },
        // Signature Medical Sapphire Accent (zero red)
        opera: {
          500: '#1C6BA0',
          600: '#13507C',
          400: '#63B3ED',
          glow: 'rgba(28, 107, 160, 0.28)',
        },
        // Cool Steel Blue-Silver typography
        titanium: {
          300: '#C5DCF0',
          400: '#7FA6C7',
          500: '#4A6C8A',
        },
      },
      fontFamily: {
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Pretendard"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Pretendard"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        clinical: '0 24px 64px -28px rgba(4, 29, 49, 0.14)',
        'clinical-lg': '0 36px 84px -32px rgba(4, 29, 49, 0.22)',
        'opera-glow': '0 14px 36px -12px rgba(28, 107, 160, 0.38)',
        'glass-dark': '0 24px 64px -24px rgba(4, 29, 49, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
      },
    },
  },
  plugins: [],
};
