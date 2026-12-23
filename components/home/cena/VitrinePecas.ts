// Vitrine 3D em carrossel: as peças deslizam em fila com o scroll, cada uma para um pouco no centro.
import * as THREE from 'three'
import { criarMateriais, discoDeFreio, pastilha, amortecedor, kitCorreia, vela, bateria, normalizar } from './pecas'
import { criarAmbiente, suave, limitar } from './util'
import { centroVitrine } from './carrossel'

type Montagem = { obj: THREE.Group; base: THREE.Euler; giro: number }


export const ORDEM_PECAS = ['disco', 'pastilha', 'amortecedor', 'correia', 'vela', 'bateria'] as const

export class VitrinePecas {
  private renderer: THREE.WebGLRenderer
  private cena = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50)
  private pecas: Montagem[] = []
  private anel: THREE.Mesh
  private raf = 0
  private ativo = false
  private alvo = 0
  private atual = 0
  private relogio = new THREE.Clock()
  private arrasto = 0
  private arrastoAlvo = 0
  private recorte!: THREE.DirectionalLight
  private espaco = 2.4

  constructor(private canvas: HTMLCanvasElement, mobile: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.setClearColor(0x000000, 0)
    this.cena.environment = criarAmbiente(this.renderer)
    this.cena.environmentIntensity = 1.1

    const chave = new THREE.DirectionalLight('#ffffff', 2.2)
    chave.position.set(2, 4, 3)
    const recorte = new THREE.DirectionalLight('#ff7a2e', 2.4)
    recorte.position.set(-3, 1, -2.5)
    this.recorte = recorte
    const recorte2 = new THREE.DirectionalLight('#9fb4ff', 0.6)
    recorte2.position.set(3, -1, -2)
    this.cena.add(chave, recorte, recorte2)

    const m = criarMateriais()
    for (const mat of Object.values(m)) mat.side = THREE.DoubleSide

    const add = (obj: THREE.Object3D, rot: [number, number, number], tam = 1.35, giro = Math.PI * 1.1) => {
      const g = normalizar(obj, tam)
      const pai = new THREE.Group()
      pai.add(g)
      pai.visible = false
      this.cena.add(pai)
      this.pecas.push({ obj: pai, base: new THREE.Euler(...rot), giro })
    }
    add(discoDeFreio(m, 0.17), [0.15, 0, 0], 1.35, 1.3)
    add(pastilha(m), [0.35, 0, 0.1], 1.2, 1.2)
    add(amortecedor(m, 0.6), [0.12, 0, -0.22], 1.45)
    add(kitCorreia(m), [0.2, 0, 0], 1.3, 1.1)
    add(vela(m), [0.25, 0, -0.5], 1.3)
    add(bateria(m), [0.38, -0.65, 0], 1.2)

    // pedestal: anel laranja no chão sob a peça do centro
    this.anel = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 0.815, 128).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff6a1d').multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    )

    this.redimensionar()
  }

  setTema(tema: 'claro' | 'escuro') {
    const claro = tema === 'claro'
    this.recorte.intensity = claro ? 1.0 : 2.4
    this.renderer.toneMappingExposure = claro ? 1.2 : 1
    this.cena.environmentIntensity = claro ? 1.7 : 1.1
    const mat = this.anel.material as THREE.MeshBasicMaterial
    mat.blending = claro ? THREE.NormalBlending : THREE.AdditiveBlending
    mat.color.set('#ff6a1d').multiplyScalar(claro ? 1 : 3)
    mat.needsUpdate = true
  }

  setProgresso(p: number) {
    this.alvo = limitar(p)
  }

  girar(dx: number) {
    this.arrastoAlvo += dx * 0.01
  }

  iniciar() {
    if (this.ativo) return
    this.ativo = true
    this.relogio.getDelta()
    const loop = () => {
      if (!this.ativo) return
      this.raf = requestAnimationFrame(loop)
      this.quadro()
    }
    this.raf = requestAnimationFrame(loop)
  }

  parar() {
    this.ativo = false
    cancelAnimationFrame(this.raf)
  }

  redimensionar() {
    const w = this.canvas.clientWidth || 1
    const h = this.canvas.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    const vertical = w / h < 0.9
    this.espaco = vertical ? 2.1 : 2.5
    // a ficha agora fica embaixo do palco, então a peça vai para o centro
    this.camera.position.set(0, 0.25, vertical ? 5.2 : 4.05)
    this.camera.lookAt(0, -0.1, 0)
    this.camera.updateProjectionMatrix()
  }

  descartar() {
    this.parar()
    this.renderer.dispose()
  }

  private quadro() {
    const dt = Math.min(this.relogio.getDelta(), 0.05)
    const t = this.relogio.elapsedTime
    this.atual += (this.alvo - this.atual) * (1 - Math.exp(-dt * 10))
    this.arrasto += (this.arrastoAlvo - this.arrasto) * (1 - Math.exp(-dt * 6))
    const n = this.pecas.length
    const c = centroVitrine(this.atual, n)
    const s = limitar(this.atual, 0, 0.99999) * n

    this.pecas.forEach((pc, k) => {
      const d = k - c
      const ad = Math.abs(d)
      pc.obj.visible = ad < 1.45
      if (!pc.obj.visible) return
      // desliza para o lado, recua e diminui ao sair do centro
      const e = Math.sign(d) * Math.pow(Math.min(ad, 1.45), 0.85)
      pc.obj.position.set(e * this.espaco, Math.sin(t * 0.9 + k) * 0.03 - ad * 0.08, -ad * 1.1)
      pc.obj.scale.setScalar(1 - 0.35 * Math.min(ad, 1))
      // gira continuamente com o scroll (a peça do centro mostra todos os lados)
      pc.obj.rotation.set(
        pc.base.x + Math.sin(t * 0.6 + k) * 0.03,
        pc.base.y + (s - k - 0.5) * pc.giro * 0.9 + d * -0.5 + (ad < 0.5 ? this.arrasto : 0),
        pc.base.z,
      )
    })

    this.renderer.render(this.cena, this.camera)
  }
}
