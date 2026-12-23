// Cena 3D do herói: o SUV se monta com o scroll, acende, vira raio-x e a câmera entra pelo vidro traseiro.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { HorizontalBlurShader } from 'three/examples/jsm/shaders/HorizontalBlurShader.js'
import { VerticalBlurShader } from 'three/examples/jsm/shaders/VerticalBlurShader.js'
import { criarMateriais, discoDeFreio, amortecedor, motor, bateria, type Materiais } from './pecas'
import { criarAmbiente, criarPiso, faixa, suave, catmull } from './util'

export type Rotulo = { chave: string; el: HTMLElement }

export type TemaCena = 'claro' | 'escuro'

type Opcoes = {
  mobile: boolean
  tema: TemaCena
  url: string
  onCarregando?: (p: number) => void
  onPronto?: () => void
  onErro?: (e: unknown) => void
}

// Quadros-chave da câmera: [progresso, azimute°, elevação°, distância, alvoY, fov, deslocamento lateral do quadro]
const CAMERA: number[][] = [
  [0.0, 30, 7, 9.6, 0.95, 27, -0.24],
  [0.1, 34, 8, 8.4, 0.95, 27, -0.2],
  [0.2, 70, 5, 9.6, 1.15, 27, -0.13],
  [0.3, 92, 3, 9.2, 1.3, 27, -0.12],
  [0.42, 72, 20, 8.6, 1.0, 28, 0.08],
  [0.55, 54, 31, 9.4, 0.95, 28, 0.19],
  [0.64, 62, 28, 9.2, 0.95, 28, 0.17],
  [0.79, 176, 9, 7.8, 0.95, 28, 0.0],
  [0.88, 180, 7, 6.4, 1.05, 30, 0.0],
  // no fim a câmera avança reto e encosta no vidro traseiro (onde o vídeo continua)
  [1.0, 180, 2, 2.9, 1.38, 34, 0.0],
]

const LARANJA = new THREE.Color('#F2681D')

// No celular os textos ficam em cima ou embaixo do carro; isto sobe (+) ou desce (-) o carro
// na tela para nunca ficar atrás do texto. Termina em 0 para casar com o primeiro quadro do vídeo.
const ALTURA_CELULAR: [number, number][] = [
  [0, 0.31], [0.08, 0.31], [0.17, -0.02], [0.24, -0.11], [0.36, -0.11], [0.44, -0.16],
  [0.66, -0.16], [0.74, -0.07], [0.9, -0.05], [1, 0],
]
function alturaCelular(p: number) {
  for (let i = 0; i < ALTURA_CELULAR.length - 1; i++) {
    const [a, va] = ALTURA_CELULAR[i]
    const [b, vb] = ALTURA_CELULAR[i + 1]
    if (p <= b) return va + (vb - va) * suave(faixa(p, a, b))
  }
  return 0
}
// giro da oficina em volta do carro (radianos)
const ROT_OFICINA = 2.09

export class CenaSUV {
  private renderer: THREE.WebGLRenderer
  private cena = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(28, 1, 0.05, 120)
  private composer?: EffectComposer
  private bloom?: UnrealBloomPass
  private relogio = new THREE.Clock()
  private raf = 0
  private ativo = false
  private alvo = 0
  private atual = 0
  private intro = 0
  private pronto = false
  private rotulos: Rotulo[] = []
  private ancoras = new Map<string, THREE.Vector3>()
  private ultimoRotulo = new Map<string, string>()
  private materiais: Materiais
  private carro = new THREE.Group()
  private pecas = new THREE.Group()
  private sombra?: THREE.Mesh
  private piso!: THREE.Mesh
  private uCarro = {
    uScan: { value: -0.02 },
    uSolido: { value: 1 },
    uLuz: { value: 0 },
    uMin: { value: new THREE.Vector3() },
    uMax: { value: new THREE.Vector3(1, 1, 1) },
    uHolo: { value: 0 },
    uXray: { value: 0 },
    uTempo: { value: 0 },
    uBorda: { value: 1 },
  }
  private alvoCam = new THREE.Vector3()
  private tmp = new THREE.Vector3()
  private largura = 1
  private altura = 1
  private ultimaCam = ''
  private dpr = 1
  private dprMax = 1
  private mediaQuadro = 16
  private quadrosMedidos = 0
  private tema: TemaCena = 'claro'
  private panos = new Map<TemaCena, { fundo: THREE.Texture; amb: THREE.Texture }>()
  private pmrem: THREE.PMREMGenerator
  private recortes: THREE.SpotLight[] = []
  private hemi!: THREE.HemisphereLight
  private holoMat?: THREE.ShaderMaterial

  constructor(private canvas: HTMLCanvasElement, private op: Opcoes) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !op.mobile, alpha: false, powerPreference: 'high-performance' })
    this.dprMax = Math.min(window.devicePixelRatio, op.mobile ? 1.25 : 1.5)
    this.dpr = this.dprMax
    this.renderer.setPixelRatio(this.dpr)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.outputColorSpace = THREE.SRGBColorSpace

    this.pmrem = new THREE.PMREMGenerator(this.renderer)
    this.cena.background = new THREE.Color(op.tema === 'claro' ? '#e9e8e5' : '#0b0c0e')
    this.cena.environment = criarAmbiente(this.renderer)
    this.cena.environmentIntensity = 0.85
    // a oficina gira junto para o fundo certo aparecer atrás do carro
    this.cena.backgroundRotation.set(0, ROT_OFICINA, 0)
    this.cena.environmentRotation.set(0, ROT_OFICINA, 0)

    // luzes de estúdio
    const chave = new THREE.DirectionalLight('#f2f5ff', 1.6)
    chave.position.set(3, 8, 5)
    const recorte = new THREE.SpotLight(LARANJA, 12, 16, 0.5, 0.7, 1.8)
    recorte.position.set(-4, 1.4, -6.5)
    const recorte2 = new THREE.SpotLight(LARANJA, 8, 16, 0.5, 0.7, 1.8)
    recorte2.position.set(4.5, 1.2, -6.5)
    const topo = new THREE.SpotLight('#ffffff', 55, 20, 0.55, 0.8, 1.5)
    topo.position.set(0, 9, 1)
    const preench = new THREE.DirectionalLight('#9fb4ff', 0.25)
    preench.position.set(-6, 3, 6)
    this.hemi = new THREE.HemisphereLight('#20242a', '#050506', 0.6)
    this.recortes = [recorte, recorte2]
    this.cena.add(chave, recorte, recorte2, topo, preench, this.hemi)

    this.piso = criarPiso()
    this.cena.add(this.piso)

    this.materiais = criarMateriais()
    this.cena.add(this.carro)
    this.cena.add(this.pecas)
    this.pecas.visible = false

    if (!op.mobile) {
      this.composer = new EffectComposer(this.renderer)
      this.composer.addPass(new RenderPass(this.cena, this.camera))
      this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.5, 0.86)
      this.composer.addPass(this.bloom)
      this.composer.addPass(new OutputPass())
    }

    this.redimensionar()
    this.setTema(op.tema)
    this.carregar()
  }

  // Troca entre a oficina clara (dia) e a escura (noite)
  setTema(tema: TemaCena) {
    this.tema = tema
    const claro = tema === 'claro'
    this.renderer.toneMappingExposure = claro ? 0.98 : 1.05
    this.recortes.forEach((r, i) => (r.intensity = claro ? 0 : i === 0 ? 12 : 8))
    this.hemi.color.set(claro ? '#f4f4f2' : '#20242a')
    this.hemi.groundColor.set(claro ? '#8b8a86' : '#050506')
    this.hemi.intensity = claro ? 0.9 : 0.6
    if (this.bloom) {
      this.bloom.strength = claro ? 0.12 : 0.36
      this.bloom.threshold = claro ? 0.96 : 0.86
    }
    const up = (this.piso.material as THREE.ShaderMaterial).uniforms
    up.uClaro.value = claro ? 1 : 0
    if (this.holoMat) this.aplicarTemaHolo()
    const pronto = this.panos.get(tema)
    if (pronto) this.usarPano(pronto)
    else {
      new THREE.TextureLoader().load(`/oficina/${tema}.webp`, tex => {
        tex.mapping = THREE.EquirectangularReflectionMapping
        tex.colorSpace = THREE.SRGBColorSpace
        const amb = this.pmrem.fromEquirectangular(tex).texture
        const par = { fundo: tex, amb }
        this.panos.set(tema, par)
        if (this.tema === tema) this.usarPano(par)
      })
    }
  }

  private usarPano(p: { fundo: THREE.Texture; amb: THREE.Texture }) {
    const claro = this.tema === 'claro'
    this.cena.background = p.fundo
    this.cena.backgroundIntensity = claro ? 0.92 : 0.75
    this.cena.environment = p.amb
    this.cena.environmentIntensity = claro ? 0.9 : 0.75
  }

  private aplicarTemaHolo() {
    const m = this.holoMat!
    const claro = this.tema === 'claro'
    m.blending = claro ? THREE.NormalBlending : THREE.AdditiveBlending
    m.uniforms.uClaro.value = claro ? 1 : 0
    m.uniforms.uCorA.value.set(claro ? '#2d3238' : '#7f8b99')
    m.needsUpdate = true
  }

  setRotulos(r: Rotulo[]) {
    this.rotulos = r
  }

  setProgresso(p: number) {
    this.alvo = Math.min(1, Math.max(0, p))
  }

  // pula direto para um ponto (carregamento no meio da página, testes)
  saltar(p: number) {
    this.setProgresso(p)
    this.atual = this.alvo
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
    // a cena some: os rótulos do raio-x somem junto
    for (const r of this.rotulos) r.el.dataset.visivel = '0'
    this.ultimoRotulo.clear()
  }

  redimensionar() {
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.largura = w
    this.altura = h
    this.renderer.setSize(w, h, false)
    this.composer?.setSize(w, h)
    this.bloom?.setSize(w / 2, h / 2)
    this.camera.aspect = w / h
    this.ultimaCam = ''
    this.camera.updateProjectionMatrix()
  }

  descartar() {
    this.parar()
    this.renderer.dispose()
    this.composer?.dispose()
    this.cena.traverse(o => {
      const m = o as THREE.Mesh
      if (m.geometry) m.geometry.dispose()
    })
  }

  // ------------------------------------------------------------
  private carregar() {
    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
    loader.load(
      this.op.url,
      gltf => {
        try {
          this.montarCarro(gltf.scene)
          this.montarPecas()
          this.pronto = true
          this.op.onPronto?.()
        } catch (e) {
          this.op.onErro?.(e)
        }
      },
      ev => {
        if (ev.total) this.op.onCarregando?.(ev.loaded / ev.total)
      },
      e => this.op.onErro?.(e),
    )
  }

  private montarCarro(raiz: THREE.Object3D) {
    // escala para 4,6 m de comprimento, rodas no chão, centrado
    raiz.updateMatrixWorld(true)
    const caixa = new THREE.Box3().setFromObject(raiz)
    const dim = caixa.getSize(new THREE.Vector3())
    const s = 4.6 / dim.z
    raiz.scale.multiplyScalar(s)
    raiz.updateMatrixWorld(true)
    caixa.setFromObject(raiz)
    const c = caixa.getCenter(new THREE.Vector3())
    raiz.position.x -= c.x
    raiz.position.z -= c.z
    raiz.position.y -= caixa.min.y
    raiz.updateMatrixWorld(true)
    this.carro.add(raiz)

    let malha: THREE.Mesh | null = null
    raiz.traverse(o => {
      if ((o as THREE.Mesh).isMesh && !malha) malha = o as THREE.Mesh
    })
    if (!malha) throw new Error('Modelo sem malha')
    const m = malha as THREE.Mesh
    // coordenadas normalizadas no espaço do mundo (x largura, y altura, z comprimento; frente em +Z)
    const bb = new THREE.Box3().setFromObject(raiz)
    this.uCarro.uMin.value.copy(bb.min)
    this.uCarro.uMax.value.copy(bb.max)

    const mat = m.material as THREE.MeshStandardMaterial
    mat.side = THREE.FrontSide
    mat.envMapIntensity = 1
    this.patchSolido(mat)

    this.holoMat = this.materialHolo()
    this.aplicarTemaHolo()
    const holo = new THREE.Mesh(m.geometry, this.holoMat)
    holo.position.copy(m.position)
    holo.quaternion.copy(m.quaternion)
    holo.scale.copy(m.scale)
    holo.renderOrder = 10
    m.parent!.add(holo)

    this.sombraContato()
  }

  // Injeta no material do carro: montagem por varredura, vidro escuro, faróis e transição para raio-x
  private patchSolido(mat: THREE.MeshStandardMaterial) {
    const u = this.uCarro
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u)
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uMin; uniform vec3 uMax; varying vec3 vN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvN = ((modelMatrix * vec4(transformed, 1.0)).xyz - uMin) / (uMax - uMin);')
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uScan; uniform float uSolido; uniform float uLuz; uniform float uBorda;
          varying vec3 vN;`,
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          if (vN.y > uScan) discard;
          if (uSolido < 0.999) {
            float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (ign > uSolido) discard;
          }`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          vec3 bc0 = diffuseColor.rgb;
          float lum0 = dot(bc0, vec3(0.2126, 0.7152, 0.0722));
          float mx0 = max(bc0.r, max(bc0.g, bc0.b));
          float mn0 = min(bc0.r, min(bc0.g, bc0.b));
          float sat0 = (mx0 - mn0) / max(mx0, 1e-4);
          float vidro = smoothstep(0.655, 0.705, vN.y) * smoothstep(0.09, 0.2, lum0) * (1.0 - smoothstep(0.2, 0.4, sat0));
          float laranjaM = smoothstep(0.25, 0.45, bc0.r - bc0.b * 2.0) * smoothstep(0.03, 0.08, bc0.g) * (1.0 - smoothstep(0.3, 0.5, bc0.g));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.010, 0.011, 0.013), vidro);
          // grafite fosco: corpo um pouco mais escuro e uniforme
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.92, (1.0 - vidro) * (1.0 - laranjaM));`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          roughnessFactor = mix(clamp(roughnessFactor, 0.42, 0.75), 0.05, vidro);
          roughnessFactor = mix(roughnessFactor, 0.3, laranjaM);`,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `#include <metalnessmap_fragment>
          metalnessFactor = mix(clamp(metalnessFactor, 0.15, 0.55), 0.0, max(vidro, laranjaM));`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float farol = smoothstep(0.88, 0.93, vN.z) * smoothstep(0.36, 0.42, vN.y) * (1.0 - smoothstep(0.62, 0.68, vN.y)) * smoothstep(0.35, 0.6, lum0) * (1.0 - smoothstep(0.25, 0.45, sat0));
          float lanterna = (1.0 - smoothstep(0.05, 0.11, vN.z)) * smoothstep(0.08, 0.2, bc0.r - bc0.g * 1.5) * smoothstep(0.5, 0.58, vN.y);
          totalEmissiveRadiance += (vec3(1.0, 0.95, 0.88) * farol * 4.0 + vec3(1.0, 0.2, 0.05) * lanterna * 2.2) * uLuz;
          totalEmissiveRadiance += vec3(1.0, 0.35, 0.08) * laranjaM * 0.35 * (0.4 + uLuz);
          float bordaScan = (1.0 - smoothstep(0.0, 0.022, uScan - vN.y)) * uBorda;
          totalEmissiveRadiance += vec3(1.0, 0.42, 0.1) * bordaScan * 5.0;`,
        )
    }
    mat.needsUpdate = true
  }

  private materialHolo() {
    const u = this.uCarro
    return new THREE.ShaderMaterial({
      uniforms: {
        ...u,
        uCorA: { value: new THREE.Color('#7f8b99') },
        uCorB: { value: new THREE.Color('#ff7a2e') },
        uClaro: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform vec3 uMin; uniform vec3 uMax;
        varying vec3 vN; varying vec3 vNormalV; varying vec3 vViewPos;
        void main() {
          vN = ((modelMatrix * vec4(position, 1.0)).xyz - uMin) / (uMax - uMin);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          vNormalV = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uScan; uniform float uHolo; uniform float uXray; uniform float uTempo;
        uniform vec3 uCorA; uniform vec3 uCorB; uniform float uClaro;
        varying vec3 vN; varying vec3 vNormalV; varying vec3 vViewPos;
        float linha(float v) {
          float g = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-4);
          return 1.0 - min(g, 1.0);
        }
        void main() {
          vec3 V = normalize(vViewPos);
          vec3 N = normalize(vNormalV);
          if (!gl_FrontFacing) N = -N;
          float fres = pow(1.0 - abs(dot(N, V)), 2.4);
          float lh = linha(vN.y * 64.0);
          float lv = linha(vN.z * 44.0) * 0.55;
          float grade = max(lh, lv);
          float acima = step(uScan, vN.y);
          float mascara = max(acima * uHolo, uXray);
          float varre = (1.0 - smoothstep(0.0, 0.012, abs(vN.y - uScan))) * step(uScan, 1.0) * step(0.0, uScan) * uHolo;
          float pulso = (1.0 - smoothstep(0.0, 0.03, abs(fract(vN.z * 0.5 - uTempo * 0.18) - 0.5) )) * uXray;
          vec3 cor = mix(uCorA, uCorB, smoothstep(0.25, 0.9, fres));
          float a = (fres * 0.7 + grade * 0.22 + 0.018) * mascara;
          a += pulso * 0.25 * (0.3 + grade);
          vec3 col = cor * a + vec3(1.0, 0.45, 0.12) * varre * 2.2;
          if (uClaro > 0.5) {
            // fundo claro: traço de desenho técnico (grafite e laranja) por cima, sem somar luz
            float al = clamp(a * 2.6 + varre * 1.4, 0.0, 0.95);
            vec3 c = mix(cor, vec3(1.0, 0.42, 0.1), clamp(varre * 1.5, 0.0, 1.0));
            gl_FragColor = vec4(c, al);
          } else {
            gl_FragColor = vec4(col, 1.0);
          }
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
  }

  // Sombra de contato: renderiza o carro de baixo uma vez e desfoca
  private sombraContato() {
    const tam = 7
    const res = 512
    const rt = new THREE.WebGLRenderTarget(res, res)
    const rtBlur = new THREE.WebGLRenderTarget(res, res)
    rt.texture.generateMipmaps = false
    rtBlur.texture.generateMipmaps = false
    const cam = new THREE.OrthographicCamera(-tam / 2, tam / 2, tam / 2, -tam / 2, 0, 2.2)
    cam.rotation.x = Math.PI / 2
    const prof = new THREE.MeshDepthMaterial()
    prof.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace(
        'gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
        'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * 1.6 );',
      )
    }
    prof.depthTest = false
    prof.depthWrite = false

    const cena = new THREE.Scene()
    const clone = this.carro.clone(true)
    cena.add(clone)
    cena.overrideMaterial = prof
    const r = this.renderer
    const bgAnterior = r.getClearColor(new THREE.Color())
    const alfaAnterior = r.getClearAlpha()
    r.setClearColor(0x000000, 0)
    r.setRenderTarget(rt)
    r.clear()
    r.render(cena, cam)

    const plano = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam))
    const blurH = new THREE.ShaderMaterial(HorizontalBlurShader)
    const blurV = new THREE.ShaderMaterial(VerticalBlurShader)
    blurH.depthTest = blurV.depthTest = false
    const camQ = new THREE.OrthographicCamera(-tam / 2, tam / 2, tam / 2, -tam / 2, -1, 1)
    const blur = (q: number) => {
      plano.material = blurH
      blurH.uniforms.tDiffuse.value = rt.texture
      blurH.uniforms.h.value = q / 256
      r.setRenderTarget(rtBlur)
      r.render(plano, camQ)
      plano.material = blurV
      blurV.uniforms.tDiffuse.value = rtBlur.texture
      blurV.uniforms.v.value = q / 256
      r.setRenderTarget(rt)
      r.render(plano, camQ)
    }
    blur(1.6)
    blur(0.6)
    r.setRenderTarget(null)
    r.setClearColor(bgAnterior, alfaAnterior)

    const geo = new THREE.PlaneGeometry(tam, tam).rotateX(Math.PI / 2)
    const matSombra = new THREE.MeshBasicMaterial({ map: rt.texture, transparent: true, opacity: 0, depthWrite: false, color: 0x000000 })
    matSombra.map!.flipY = false
    this.sombra = new THREE.Mesh(geo, matSombra)
    this.sombra.scale.y = -1
    this.sombra.position.y = 0.004
    this.sombra.renderOrder = 1
    this.cena.add(this.sombra)
    rtBlur.dispose()
    clone.traverse(() => {})
  }

  // Peças por dentro do carro (aparecem no raio-x)
  private montarPecas() {
    const m = this.materiais
    const L = 4.6
    const zf = -L / 2 + 0.819 * L
    const zt = -L / 2 + 0.191 * L
    const yr = 0.49
    const xr = 0.95
    const rodas: [number, number, number][] = [[xr, yr, zf], [-xr, yr, zf], [xr, yr, zt], [-xr, yr, zt]]
    rodas.forEach(([x, y, z], i) => {
      const d = discoDeFreio(m, 0.21)
      d.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2
      d.rotation.z = i < 2 ? 0.25 : -0.25
      d.position.set(x * 0.86, y, z)
      this.pecas.add(d)
      const a = amortecedor(m, 0.62)
      a.position.set(x * 0.7, 0.38, z + (i < 2 ? -0.05 : 0.05))
      a.rotation.z = x > 0 ? 0.14 : -0.14
      this.pecas.add(a)
    })
    this.ancoras.set('freios', new THREE.Vector3(xr * 0.86, yr + 0.08, zt))
    this.ancoras.set('suspensao', new THREE.Vector3(xr * 0.72, 0.86, zf - 0.05))

    const mo = motor(m)
    mo.scale.setScalar(1.25)
    mo.position.set(0, 0.36, 1.55)
    this.pecas.add(mo)
    this.ancoras.set('motor', new THREE.Vector3(0, 1.02, 1.5))

    const ba = bateria(m)
    ba.scale.setScalar(1.3)
    ba.position.set(0.58, 0.78, 1.92)
    this.pecas.add(ba)
    this.ancoras.set('eletrica', new THREE.Vector3(0.58, 1.02, 1.92))

    // semieixos dianteiros e eixo traseiro
    const tubo = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
      const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, r, 14), mat)
      this.pecas.add(t)
    }
    tubo(new THREE.Vector3(0.25, yr, zf), new THREE.Vector3(xr * 0.8, yr, zf), 0.03, m.aco)
    tubo(new THREE.Vector3(-0.25, yr, zf), new THREE.Vector3(-xr * 0.8, yr, zf), 0.03, m.aco)
    tubo(new THREE.Vector3(-xr * 0.8, yr, zt), new THREE.Vector3(xr * 0.8, yr, zt), 0.045, m.grafite)

    // linha de escapamento
    const esc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.42, 1.2), new THREE.Vector3(0.12, 0.26, 0.85), new THREE.Vector3(0.2, 0.24, 0.0),
      new THREE.Vector3(0.22, 0.24, -1.0), new THREE.Vector3(0.3, 0.28, -1.55),
    ])
    this.pecas.add(new THREE.Mesh(new THREE.TubeGeometry(esc, 80, 0.035, 12), m.aco))
    const abafador = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.42, 8, 24), m.ferro)
    abafador.rotation.x = Math.PI / 2
    abafador.scale.set(1.4, 1, 0.8)
    abafador.position.set(0.35, 0.3, -1.85)
    this.pecas.add(abafador)
    const ponteira = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.25, 24, 1, true), m.cromo)
    ponteira.rotation.x = Math.PI / 2
    ponteira.position.set(0.55, 0.3, -2.18)
    this.pecas.add(ponteira)

    // tanque
    const tanque = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.7, 6, 20), m.preto)
    tanque.rotation.z = Math.PI / 2
    tanque.scale.set(1, 1, 1.6)
    tanque.position.set(-0.1, 0.36, -0.75)
    this.pecas.add(tanque)

    for (const filho of this.pecas.children) filho.userData.escala = filho.scale.clone()
  }

  // ------------------------------------------------------------
  private quadro() {
    const dtReal = this.relogio.getDelta()
    const dt = Math.min(dtReal, 0.05)
    this.ajustarQualidade(dtReal)
    const t = this.relogio.elapsedTime
    this.uCarro.uTempo.value = t

    // amortece o progresso para um movimento de câmera sedoso
    this.atual += (this.alvo - this.atual) * (1 - Math.exp(-dt * 14))
    if (Math.abs(this.alvo - this.atual) < 1e-5) this.atual = this.alvo
    const p = this.atual

    if (this.pronto) this.intro = Math.min(1, this.intro + dt / 1.8)
    const intro = suave(this.intro)

    // 1) montagem: holograma aparece, depois a varredura sobe e o carro fica sólido
    const montagem = faixa(p, 0.015, 0.16)
    this.uCarro.uHolo.value = intro * (1 - faixa(p, 0.15, 0.2))
    this.uCarro.uScan.value = THREE.MathUtils.lerp(-0.02, 1.03, suave(montagem))
    this.uCarro.uBorda.value = 1 - faixa(p, 0.15, 0.18)
    // 2) faróis acendem com uma piscada
    const luz = faixa(p, 0.17, 0.215)
    const pisca = luz > 0 && luz < 1 ? (Math.sin(luz * 40) > -0.2 ? 1 : 0.15) : 1
    this.uCarro.uLuz.value = luz * pisca
    // 3) raio-x
    const xr = faixa(p, 0.36, 0.43) * (1 - faixa(p, 0.64, 0.7))
    this.uCarro.uSolido.value = 1 - xr
    this.uCarro.uXray.value = xr
    this.pecas.visible = xr > 0.001
    if (this.pecas.visible) {
      const ent = suave(faixa(p, 0.38, 0.47)) * (1 - suave(faixa(p, 0.63, 0.69)))
      let i = 0
      for (const filho of this.pecas.children) {
        const atraso = (i % 7) * 0.035
        const k = suave(Math.min(1, Math.max(0, (ent - atraso) / (1 - atraso))))
        filho.visible = k > 0.001
        filho.scale.copy(filho.userData.escala as THREE.Vector3).multiplyScalar(0.6 + 0.4 * k)
        i++
      }
    }

    // sombra e piso
    if (this.sombra) (this.sombra.material as THREE.MeshBasicMaterial).opacity = 0.85 * suave(montagem) * (1 - 0.6 * xr)
    const up = (this.piso.material as THREE.ShaderMaterial).uniforms
    up.uTempo.value = t
    up.uScan.value = montagem > 0 && montagem < 1 ? montagem : 0
    up.uIntro.value = intro
    up.uGrade.value = 0.35 + 0.65 * xr

    // câmera
    const k = catmull(CAMERA, p)
    const az = THREE.MathUtils.degToRad(k[1] + Math.sin(t * 0.25) * 0.6 * (1 - faixa(p, 0.8, 0.95)))
    const el = THREE.MathUtils.degToRad(k[2])
    // em tela vertical o carro precisa de mais distância, principalmente de perfil
    const lateral = Math.abs(Math.sin(az))
    let mult = this.camera.aspect < 0.8 ? 1.45 + 0.75 * lateral : this.camera.aspect < 1.2 ? 1.2 + 0.25 * lateral : 1
    // tela de celular bem baixa: carro um pouco menor na abertura para o título caber
    if (this.camera.aspect < 0.8 && this.altura < 620) mult *= 1 + 0.25 * (1 - faixa(p, 0.06, 0.18))
    // no fim, o enquadramento vira exatamente o primeiro quadro do vídeo (que no celular é cortado ao centro)
    mult = THREE.MathUtils.lerp(mult, 1, suave(faixa(p, 0.86, 1)))
    const dist = k[3] * mult
    this.alvoCam.set(0, k[4], 0)
    this.camera.position.set(Math.sin(az) * Math.cos(el) * dist, k[4] + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist)
    this.camera.lookAt(this.alvoCam)
    // desloca o enquadramento (carro à direita enquanto o título ocupa a esquerda); no celular fica centralizado
    const vertical = this.camera.aspect < 1.2
    const desloc = vertical ? 0 : k[6]
    // no celular o carro sobe na abertura para o título caber embaixo
    const deslocY = vertical ? alturaCelular(p) : 0
    const chaveCam = `${k[5].toFixed(3)}|${desloc.toFixed(4)}|${deslocY.toFixed(4)}`
    if (this.ultimaCam !== chaveCam) {
      this.ultimaCam = chaveCam
      this.camera.fov = k[5]
      if (Math.abs(desloc) > 0.0005 || Math.abs(deslocY) > 0.0005) this.camera.setViewOffset(this.largura, this.altura, desloc * this.largura, deslocY * this.altura, this.largura, this.altura)
      else this.camera.clearViewOffset()
      this.camera.updateProjectionMatrix()
    }

    if (this.bloom) this.bloom.strength = this.tema === 'claro' ? 0.12 + 0.1 * this.uCarro.uLuz.value : 0.36 + 0.3 * xr + 0.12 * this.uCarro.uLuz.value

    if (this.composer) this.composer.render(dt)
    else this.renderer.render(this.cena, this.camera)

    this.atualizarRotulos(xr)
  }

  // se o aparelho não aguenta, baixa a resolução da cena em vez de travar a rolagem
  private ajustarQualidade(dt: number) {
    if (dt <= 0 || dt > 0.5) return
    this.mediaQuadro = this.mediaQuadro * 0.94 + dt * 1000 * 0.06
    if (++this.quadrosMedidos < 45) return
    this.quadrosMedidos = 0
    let novo = this.dpr
    if (this.mediaQuadro > 26 && this.dpr > 0.75) novo = Math.max(0.75, this.dpr - 0.25)
    else if (this.mediaQuadro < 14 && this.dpr < this.dprMax) novo = Math.min(this.dprMax, this.dpr + 0.25)
    if (novo !== this.dpr) {
      this.dpr = novo
      this.renderer.setPixelRatio(novo)
      this.redimensionar()
    }
  }

  private atualizarRotulos(xr: number) {
    for (const r of this.rotulos) {
      const ancora = this.ancoras.get(r.chave)
      if (!ancora) continue
      this.tmp.copy(ancora).project(this.camera)
      const x = (this.tmp.x * 0.5 + 0.5) * this.largura
      const y = (-this.tmp.y * 0.5 + 0.5) * this.altura
      const visivel = xr > 0.85 && this.tmp.z < 1
      const chave = `${Math.round(x)}|${Math.round(y)}|${visivel ? 1 : 0}`
      if (this.ultimoRotulo.get(r.chave) === chave) continue
      this.ultimoRotulo.set(r.chave, chave)
      r.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      r.el.dataset.visivel = visivel ? '1' : '0'
      // mantém a caixa do rótulo dentro da tela (o ponto continua na peça)
      const caixa = r.el.querySelector<HTMLElement>('.rotulo-caixa')
      if (caixa) {
        // mede a largura uma vez só (medir a cada quadro força o navegador a recalcular a página)
        let w = Number(caixa.dataset.largura || 0)
        if (!w && visivel) {
          w = caixa.offsetWidth
          if (w) caixa.dataset.largura = String(w)
        }
        const esq = r.el.dataset.lado === 'esq'
        const off = this.largura < 640 ? 26 : 50
        const ini = esq ? x - off - w : x + off
        let aj = 0
        if (ini < 8) aj = 8 - ini
        else if (ini + w > this.largura - 8) aj = this.largura - 8 - (ini + w)
        caixa.style.setProperty('--ajuste', `${aj.toFixed(0)}px`)
      }
    }
  }
}
