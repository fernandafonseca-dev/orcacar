import type { Config } from 'tailwindcss'

// Cores vêm de variáveis CSS (canais RGB) definidas em globals.css para o modo claro e o escuro
const v = (nome: string) => `rgb(var(--c-${nome}) / <alpha-value>)`

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:       v('bg'),
        fundo2:   v('fundo2'),
        surface:  v('surface'),
        elevated: v('elevated'),
        border:   v('border'),
        nevoa:    v('texto'),
        suave:    v('suave'),
        muted:    v('muted'),
        linha:    v('linha'),
        primary:  { DEFAULT: v('laranja'), 600: v('laranja-600'), 400: v('laranja-400') },
      },
      fontFamily: {
        sans:    ['var(--font-texto)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
