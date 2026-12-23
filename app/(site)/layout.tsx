import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grao overflow-x-clip">
      <Header />
      {/* Páginas internas ganham espaço para o cabeçalho flutuante; a home anula com -mt-24 */}
      <div className="pt-24">{children}</div>
      <Footer />
    </div>
  )
}
