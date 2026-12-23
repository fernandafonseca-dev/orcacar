import type { Metadata, Viewport } from 'next'
import { Archivo, Manrope, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { buildOrganizationJsonLd } from '@/lib/seo/schemas'

// Display: Archivo com eixo de largura (expandida = cara de catálogo automotivo)
const display = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display', display: 'swap' })
const texto   = Manrope({ subsets: ['latin'], variable: '--font-texto', display: 'swap' })
const mono    = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', weight: ['400', '500'] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL ?? 'https://orcacar.com.br'),
  title: {
    default: 'OrçaCar · Oficina mecânica com orçamento online e horário marcado',
    template: '%s | OrçaCar',
  },
  description:
    'Revisão, freios, suspensão, motor e elétrica. Peça seu orçamento de peças online, aprove cada item antes do serviço e marque o horário pelo site.',
  keywords: ['oficina mecânica', 'orçamento de peças', 'agendar revisão', 'freios', 'suspensão', 'mecânico', 'orçacar'],
  openGraph: {
    siteName: 'OrçaCar',
    locale: 'pt_BR',
    type: 'website',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'SUV grafite com detalhes laranja no estúdio da OrçaCar' }],
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F4F1' },
    { media: '(prefers-color-scheme: dark)', color: '#0D0E10' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-tema="claro" suppressHydrationWarning className={`${display.variable} ${texto.variable} ${mono.variable}`}>
      <head>
        {/* aplica o tema salvo antes de pintar a tela (sem piscar) */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('tema');document.documentElement.dataset.tema=t==='escuro'?'escuro':'claro'}catch(e){}" }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildOrganizationJsonLd()) }}
        />
      </head>
      <body className="bg-bg text-nevoa antialiased font-sans">{children}</body>
    </html>
  )
}
