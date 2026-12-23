// Sequência de quadros WebP desenhada num canvas (o "vídeo" controlado pelo scroll).
// Carrega do grosso para o fino (a cada 16, 8, 4, 2, 1 quadros) para funcionar cedo.

// inicio: quantos quadros pular no começo da pasta
export type Parte = { pasta: string; total: number; inicio?: number }

export class Quadros {
  private ctx: CanvasRenderingContext2D
  private lista: string[] = []
  private imgs: (HTMLImageElement | null)[] = []
  private geracao = 0
  private desenhado = -1
  private carregando = false

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!
  }

  get total() {
    return this.lista.length
  }

  setPartes(partes: Parte[]) {
    this.geracao++
    this.lista = partes.flatMap(p => {
      const ini = p.inicio ?? 0
      return Array.from({ length: p.total - ini }, (_, i) => `${p.pasta}${String(ini + i + 1).padStart(4, '0')}.webp`)
    })
    this.imgs = new Array(this.lista.length).fill(null)
    this.desenhado = -1
    this.carregando = false
  }

  carregar() {
    if (this.carregando || !this.lista.length) return
    this.carregando = true
    const ger = this.geracao
    const N = this.lista.length
    const ordem: number[] = []
    const visto = new Set<number>()
    // primeiro os quadros logo depois da emenda, um a um; depois o resto do grosso para o fino
    for (let i = 0; i < Math.min(36, N); i++) { visto.add(i); ordem.push(i) }
    for (const passo of [16, 8, 4, 2, 1]) {
      for (let i = 0; i < N; i += passo) if (!visto.has(i)) { visto.add(i); ordem.push(i) }
    }
    let k = 0
    const trabalhador = async () => {
      while (ger === this.geracao && k < ordem.length) {
        const i = ordem[k++]
        const img = new Image()
        img.decoding = 'async'
        img.src = this.lista[i]
        try {
          await img.decode()
          if (ger !== this.geracao) return
          this.imgs[i] = img
          if (this.desenhado < 0 || Math.abs(i - this.desenhado) < 20) this.desenhado = -2
        } catch { /* ignora quadro com erro */ }
      }
    }
    for (let t = 0; t < 6; t++) trabalhador()
  }

  redimensionar() {
    const dpr = Math.min(window.devicePixelRatio, 1.5)
    this.canvas.width = Math.round(this.canvas.clientWidth * dpr)
    this.canvas.height = Math.round(this.canvas.clientHeight * dpr)
    this.desenhado = -1
  }

  // fracao de 0 a 1 do vídeo; desenha só quando o quadro muda
  desenhar(fracao: number) {
    const N = this.imgs.length
    if (!N) return
    const alvo = Math.round(Math.min(1, Math.max(0, fracao)) * (N - 1))
    let i = -1
    for (let d = 0; d < N; d++) {
      if (alvo - d >= 0 && this.imgs[alvo - d]) { i = alvo - d; break }
      if (alvo + d < N && this.imgs[alvo + d]) { i = alvo + d; break }
    }
    if (i < 0 || i === this.desenhado) return
    const img = this.imgs[i]!
    const W = this.canvas.width
    const H = this.canvas.height
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight)
    const w = img.naturalWidth * s
    const h = img.naturalHeight * s
    this.ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
    this.desenhado = i
  }
}
