// Peças mecânicas modeladas direto no código (sem arquivo para baixar, nítidas em qualquer tela).
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type Materiais = ReturnType<typeof criarMateriais>

export function criarMateriais() {
  return {
    ferro: new THREE.MeshPhysicalMaterial({ color: 0x9a9da2, metalness: 0.9, roughness: 0.38 }),
    ferroEscuro: new THREE.MeshPhysicalMaterial({ color: 0x55585d, metalness: 0.85, roughness: 0.5 }),
    aco: new THREE.MeshPhysicalMaterial({ color: 0xd4d7db, metalness: 1, roughness: 0.2 }),
    cromo: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.06 }),
    grafite: new THREE.MeshPhysicalMaterial({ color: 0x2b2e33, metalness: 0.55, roughness: 0.42, clearcoat: 0.3 }),
    preto: new THREE.MeshPhysicalMaterial({ color: 0x151618, metalness: 0.15, roughness: 0.6 }),
    borracha: new THREE.MeshStandardMaterial({ color: 0x0e0e0f, roughness: 0.92 }),
    laranja: new THREE.MeshPhysicalMaterial({ color: 0xf2681d, metalness: 0.05, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }),
    laranjaFosco: new THREE.MeshPhysicalMaterial({ color: 0xe25d14, metalness: 0.1, roughness: 0.55 }),
    ceramica: new THREE.MeshPhysicalMaterial({ color: 0xf3f0ea, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
    friccao: new THREE.MeshStandardMaterial({ color: 0x3b3735, roughness: 0.96 }),
    oco: new THREE.MeshStandardMaterial({ color: 0x060607, roughness: 1 }),
  }
}

const TAU = Math.PI * 2

function circulo(r: number, seg = 48, cx = 0, cy = 0) {
  const p = new THREE.Path()
  p.absarc(cx, cy, r, 0, TAU, true)
  return p
}

// ------------------------------------------------------------
// DISCO DE FREIO + PINÇA (eixo ao longo de Z local)
// ------------------------------------------------------------
export function discoDeFreio(m: Materiais, R = 0.17) {
  const g = new THREE.Group()
  g.name = 'disco'
  const placa = 0.055 * R
  const vao = 0.05 * R

  const forma = () => {
    const s = new THREE.Shape()
    s.absarc(0, 0, R, 0, TAU, false)
    s.holes.push(circulo(R * 0.47, 48))
    // furos de ventilação em 3 fileiras desencontradas
    for (let fila = 0; fila < 3; fila++) {
      const rr = R * (0.62 + fila * 0.12)
      const n = 18
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + fila * 0.12
        s.holes.push(circulo(R * 0.028, 10, Math.cos(a) * rr, Math.sin(a) * rr))
      }
    }
    return s
  }
  const geoPlaca = new THREE.ExtrudeGeometry(forma(), { depth: placa, bevelEnabled: true, bevelSize: R * 0.006, bevelThickness: R * 0.006, bevelSegments: 2, curveSegments: 32 })
  const p1 = new THREE.Mesh(geoPlaca, m.ferro)
  const p2 = new THREE.Mesh(geoPlaca, m.ferro)
  p1.position.z = vao / 2
  p2.position.z = -vao / 2 - placa
  g.add(p1, p2)

  // aletas internas (aparecem no vão entre as placas)
  const aleta = new THREE.BoxGeometry(R * 0.5, R * 0.035, vao)
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU
    const v = new THREE.Mesh(aleta, m.ferroEscuro)
    v.position.set(Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.74, 0)
    v.rotation.z = a + 0.35
    g.add(v)
  }

  // chapéu (cubo central) em perfil de torno
  const perfil = [
    new THREE.Vector2(R * 0.16, -vao / 2 - placa),
    new THREE.Vector2(R * 0.5, -vao / 2 - placa),
    new THREE.Vector2(R * 0.5, R * 0.18),
    new THREE.Vector2(R * 0.44, R * 0.27),
    new THREE.Vector2(R * 0.16, R * 0.27),
  ]
  const chapeu = new THREE.Mesh(new THREE.LatheGeometry(perfil, 64), m.aco)
  chapeu.rotation.x = Math.PI / 2
  g.add(chapeu)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU
    const furo = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.04, R * 0.04, R * 0.02, 16), m.oco)
    furo.rotation.x = Math.PI / 2
    furo.position.set(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, R * 0.272)
    g.add(furo)
  }

  // pinça laranja abraçando o disco
  const a0 = Math.PI * 0.28
  const a1 = Math.PI * 0.72
  const pinca = new THREE.Shape()
  pinca.absarc(0, 0, R * 1.07, a0, a1, false)
  pinca.absarc(0, 0, R * 0.6, a1, a0, true)
  const espessura = placa * 2 + vao + R * 0.3
  const geoPinca = new THREE.ExtrudeGeometry(pinca, { depth: espessura, bevelEnabled: true, bevelSize: R * 0.05, bevelThickness: R * 0.05, bevelSegments: 4, curveSegments: 32 })
  geoPinca.translate(0, 0, -espessura / 2)
  const corpo = new THREE.Mesh(geoPinca, m.laranja)
  corpo.name = 'pinca'
  g.add(corpo)
  // parafusos da pinça
  for (const a of [a0 + 0.12, a1 - 0.12]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.045, R * 0.045, espessura + R * 0.14, 6), m.aco)
    b.rotation.x = Math.PI / 2
    b.position.set(Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84, 0)
    g.add(b)
  }
  return g
}

// ------------------------------------------------------------
// AMORTECEDOR COM MOLA (coilover), ao longo de Y
// ------------------------------------------------------------
export function amortecedor(m: Materiais, h = 0.6) {
  const g = new THREE.Group()
  g.name = 'amortecedor'
  const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, h * 0.56, 40), m.grafite)
  corpo.position.y = h * 0.3
  const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, h * 0.05, 40), m.aco)
  anel.position.y = h * 0.56
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h * 0.4, 24), m.cromo)
  haste.position.y = h * 0.78
  g.add(corpo, anel, haste)

  // mola helicoidal laranja
  const voltas = 7
  const r = 0.064
  const y0 = h * 0.28
  const y1 = h * 0.93
  const pontos: THREE.Vector3[] = []
  for (let i = 0; i <= 280; i++) {
    const t = i / 280
    const a = t * voltas * TAU
    pontos.push(new THREE.Vector3(Math.cos(a) * r, y0 + (y1 - y0) * t, Math.sin(a) * r))
  }
  const helice = new THREE.CatmullRomCurve3(pontos)
  const mola = new THREE.Mesh(new THREE.TubeGeometry(helice, 420, 0.0105, 12, false), m.laranja)
  mola.name = 'mola'
  g.add(mola)

  for (const y of [y0 - 0.012, y1 + 0.012]) {
    const prato = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.016, 48), m.aco)
    prato.position.y = y
    g.add(prato)
  }
  const topo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.035, 48), m.preto)
  topo.position.y = h * 0.98
  g.add(topo)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU
    const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.04, 10), m.aco)
    pino.position.set(Math.cos(a) * 0.038, h * 1.01, Math.sin(a) * 0.038)
    g.add(pino)
  }
  const olhal = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.01, 12, 32), m.aco)
  olhal.position.y = h * 0.0
  g.add(olhal)
  return g
}

// ------------------------------------------------------------
// VELA DE IGNIÇÃO, ao longo de Y (tamanho real ~8 cm)
// ------------------------------------------------------------
export function vela(m: Materiais) {
  const g = new THREE.Group()
  g.name = 'vela'
  // rosca
  const rosca: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(0.0058, 0)]
  const passos = 15
  for (let i = 0; i < passos; i++) {
    const y = 0.0015 + i * 0.00125
    rosca.push(new THREE.Vector2(0.0072, y), new THREE.Vector2(0.006, y + 0.000625))
  }
  rosca.push(new THREE.Vector2(0.0066, 0.021), new THREE.Vector2(0.0098, 0.0215), new THREE.Vector2(0.0098, 0.0235), new THREE.Vector2(0, 0.0235))
  g.add(new THREE.Mesh(new THREE.LatheGeometry(rosca, 48), m.aco))

  const sextavado = new THREE.Mesh(new THREE.CylinderGeometry(0.0102, 0.0102, 0.013, 6), m.aco)
  sextavado.position.y = 0.0305
  g.add(sextavado)

  const isolante: THREE.Vector2[] = [new THREE.Vector2(0, 0.037), new THREE.Vector2(0.0068, 0.037)]
  for (let i = 0; i < 5; i++) {
    const y = 0.042 + i * 0.0055
    isolante.push(new THREE.Vector2(0.0064, y), new THREE.Vector2(0.0056, y + 0.0028))
  }
  isolante.push(new THREE.Vector2(0.0048, 0.071), new THREE.Vector2(0.0042, 0.073), new THREE.Vector2(0, 0.073))
  g.add(new THREE.Mesh(new THREE.LatheGeometry(isolante, 48), m.ceramica))

  const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.0076, 0.0082, 0.004, 32), m.laranja)
  anel.position.y = 0.0385
  g.add(anel)

  const terminal = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0, 0.073), new THREE.Vector2(0.0024, 0.073), new THREE.Vector2(0.0024, 0.077),
    new THREE.Vector2(0.0036, 0.078), new THREE.Vector2(0.0036, 0.0815), new THREE.Vector2(0.0028, 0.083), new THREE.Vector2(0, 0.083),
  ], 32), m.aco)
  g.add(terminal)

  const eletrodo = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0009, 0.004, 12), m.cromo)
  eletrodo.position.y = -0.002
  const massa = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.0045, 0.0022), m.aco)
  massa.position.set(0.0045, -0.002, 0)
  const massa2 = new THREE.Mesh(new THREE.BoxGeometry(0.0055, 0.0014, 0.0022), m.aco)
  massa2.position.set(0.0025, -0.0045, 0)
  g.add(eletrodo, massa, massa2)
  return g
}

// ------------------------------------------------------------
// PASTILHA DE FREIO
// ------------------------------------------------------------
export function pastilha(m: Materiais) {
  const g = new THREE.Group()
  g.name = 'pastilha'
  const R = 0.16
  const a0 = Math.PI * 0.3
  const a1 = Math.PI * 0.7
  const base = new THREE.Shape()
  base.absarc(0, 0, R * 1.02, a0 - 0.06, a1 + 0.06, false)
  base.absarc(0, 0, R * 0.58, a1 + 0.06, a0 - 0.06, true)
  const chapa = new THREE.Mesh(new THREE.ExtrudeGeometry(base, { depth: 0.005, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 40 }), m.aco)
  g.add(chapa)
  const metade = (b0: number, b1: number) => {
    const s = new THREE.Shape()
    s.absarc(0, 0, R * 0.98, b0, b1, false)
    s.absarc(0, 0, R * 0.63, b1, b0, true)
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 3, curveSegments: 40 }), m.friccao)
    mesh.position.z = 0.0065
    return mesh
  }
  const meio = (a0 + a1) / 2
  g.add(metade(a0, meio - 0.02), metade(meio + 0.02, a1))
  // indicador de desgaste laranja
  const ind = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.03, 0.004), m.laranja)
  ind.position.set(Math.cos(a1) * R * 0.8 - 0.01, Math.sin(a1) * R * 0.8 + 0.012, 0.0)
  ind.rotation.z = a1 - Math.PI / 2
  g.add(ind)
  // centraliza na origem
  const caixa = new THREE.Box3().setFromObject(g)
  const c = caixa.getCenter(new THREE.Vector3())
  g.children.forEach(ch => ch.position.sub(c))
  return g
}

// ------------------------------------------------------------
// KIT CORREIA DENTADA
// ------------------------------------------------------------
function engrenagem(m: Materiais, r: number, dentes: number, esp: number, mat: THREE.Material, furos = 0) {
  const s = new THREE.Shape()
  const n = dentes * 4
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU
    const fase = i % 4
    const rr = fase === 0 || fase === 1 ? r : r * 0.93
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr)
    else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
  }
  s.holes.push(circulo(r * 0.16, 24))
  for (let i = 0; i < furos; i++) {
    const a = (i / furos) * TAU
    s.holes.push(circulo(r * 0.17, 24, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55))
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 1, curveSegments: 24 })
  geo.translate(0, 0, -esp / 2)
  const mesh = new THREE.Mesh(geo, mat)
  const cubo = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.24, r * 0.24, esp * 1.5, 32), m.aco)
  cubo.rotation.x = Math.PI / 2
  const grupo = new THREE.Group()
  grupo.add(mesh, cubo)
  void m
  return grupo
}

export function kitCorreia(m: Materiais) {
  const g = new THREE.Group()
  g.name = 'kit-correia'
  const esp = 0.024
  const polias = [
    { x: 0, y: 0, r: 0.055, dentes: 22, mat: m.aco, furos: 0 },
    { x: -0.07, y: 0.3, r: 0.1, dentes: 40, mat: m.ferro, furos: 5 },
    { x: 0.13, y: 0.32, r: 0.1, dentes: 40, mat: m.ferro, furos: 5 },
    { x: 0.1, y: 0.12, r: 0.034, dentes: 0, mat: m.laranja, furos: 0 },
  ]
  for (const p of polias) {
    let obj: THREE.Object3D
    if (p.dentes) obj = engrenagem(m, p.r, p.dentes, esp, p.mat, p.furos)
    else {
      obj = new THREE.Group()
      const roda = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, esp * 1.1, 48), p.mat)
      roda.rotation.x = Math.PI / 2
      const eixo = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.35, p.r * 0.35, esp * 1.6, 24), m.aco)
      eixo.rotation.x = Math.PI / 2
      obj.add(roda, eixo)
    }
    obj.position.set(p.x, p.y, 0)
    g.add(obj)
  }
  // correia: contorno externo das polias, suavizado
  const pts: THREE.Vector3[] = []
  const ordem = [0, 3, 2, 1]
  const centro = new THREE.Vector2(0.04, 0.18)
  for (const idx of ordem) {
    const p = polias[idx]
    const rr = p.r + 0.006
    const ang = Math.atan2(p.y - centro.y, p.x - centro.x)
    for (let k = -3; k <= 3; k++) {
      const a = ang + k * 0.42
      pts.push(new THREE.Vector3(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr, 0))
    }
  }
  pts.sort((a, b) => Math.atan2(a.y - centro.y, a.x - centro.x) - Math.atan2(b.y - centro.y, b.x - centro.x))
  const curva = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.5)
  g.add(new THREE.Mesh(fita(curva, esp * 0.95, 0.006, 400), m.borracha))
  const caixa = new THREE.Box3().setFromObject(g)
  const c = caixa.getCenter(new THREE.Vector3())
  g.children.forEach(ch => ch.position.sub(c))
  return g
}

// fita com espessura ao longo de uma curva fechada no plano XY
function fita(curva: THREE.Curve<THREE.Vector3>, largura: number, espessura: number, n: number) {
  const pos: number[] = []
  const idx: number[] = []
  const pts = curva.getSpacedPoints(n)
  for (let i = 0; i <= n; i++) {
    const p = pts[i % n]
    const q = pts[(i + 1) % n]
    const t = new THREE.Vector3().subVectors(q, p).normalize()
    const nrm = new THREE.Vector3(t.y, -t.x, 0)
    for (const [d, z] of [[0, -1], [0, 1], [espessura, 1], [espessura, -1]] as const) {
      pos.push(p.x + nrm.x * d, p.y + nrm.y * d, (z * largura) / 2)
    }
  }
  for (let i = 0; i < n; i++) {
    const a = i * 4
    const b = (i + 1) * 4
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4
      idx.push(a + k, b + k, b + k2, a + k, b + k2, a + k2)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

// ------------------------------------------------------------
// BATERIA
// ------------------------------------------------------------
export function bateria(m: Materiais) {
  const g = new THREE.Group()
  g.name = 'bateria'
  const caixa = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.18, 0.17, 4, 0.01), m.preto)
  const tampa = new THREE.Mesh(new RoundedBoxGeometry(0.276, 0.024, 0.176, 3, 0.008), m.grafite)
  tampa.position.y = 0.094
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(0.272, 0.028, 0.002), m.laranja)
  faixa.position.set(0, 0.03, 0.0855)
  g.add(caixa, tampa, faixa)
  for (const [x, mat] of [[-0.09, m.laranja], [0.09, m.preto]] as const) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.012, 24), m.grafite)
    base.position.set(x, 0.11, -0.04)
    const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.022, 24), m.aco)
    polo.position.set(x, 0.126, -0.04)
    const capa = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.016, 24), mat)
    capa.position.set(x, 0.142, -0.04)
    g.add(base, polo, capa)
  }
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.005, 10, 40, Math.PI), m.preto)
  alca.position.set(0, 0.106, 0.035)
  g.add(alca)
  // tampinhas de inspeção
  for (let i = 0; i < 6; i++) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 16), m.grafite)
    t.position.set(-0.05 + i * 0.02, 0.107, 0.035)
    g.add(t)
  }
  return g
}

// ------------------------------------------------------------
// MOTOR (estilizado, transversal, ao longo de X)
// ------------------------------------------------------------
export function motor(m: Materiais) {
  const g = new THREE.Group()
  g.name = 'motor'
  const bloco = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.34, 0.4, 3, 0.02), m.ferroEscuro)
  bloco.position.y = 0.17
  const carter = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.1, 0.34, 3, 0.02), m.preto)
  carter.position.y = -0.03
  const cabecote = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.1, 0.34, 3, 0.02), m.ferro)
  cabecote.position.y = 0.39
  const tampa = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.07, 0.3, 4, 0.025), m.laranja)
  tampa.position.y = 0.475
  g.add(bloco, carter, cabecote, tampa)
  // nervuras na tampa
  for (let i = 0; i < 6; i++) {
    const n = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.018, 0.24), m.laranjaFosco)
    n.position.set(-0.22 + i * 0.088, 0.515, 0)
    g.add(n)
  }
  // bobinas
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.05, 0.06, 2, 0.008), m.preto)
    b.position.set(-0.18 + i * 0.12, 0.535, 0)
    g.add(b)
  }
  // coletor de admissão: 4 dutos curvos para frente
  for (let i = 0; i < 4; i++) {
    const x = -0.18 + i * 0.12
    const curva = new THREE.CubicBezierCurve3(
      new THREE.Vector3(x, 0.4, 0.17), new THREE.Vector3(x, 0.42, 0.32),
      new THREE.Vector3(x * 0.6, 0.3, 0.36), new THREE.Vector3(x * 0.4, 0.22, 0.32),
    )
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, 0.022, 14, false), m.grafite))
  }
  // coletor de escape (atrás)
  for (let i = 0; i < 4; i++) {
    const x = -0.18 + i * 0.12
    const curva = new THREE.CubicBezierCurve3(
      new THREE.Vector3(x, 0.36, -0.2), new THREE.Vector3(x, 0.34, -0.3),
      new THREE.Vector3(x * 0.3, 0.18, -0.3), new THREE.Vector3(0.0, 0.08, -0.28),
    )
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, 0.018, 12, false), m.aco))
  }
  // polias e correia frontal (lado +X)
  const polias: [number, number, number][] = [[0.0, 0.05, 0.07], [0.13, 0.22, 0.05], [-0.05, 0.4, 0.06]]
  for (const [z, y, r] of polias) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 40), m.aco)
    p.rotation.z = Math.PI / 2
    p.position.set(0.335, y, z)
    g.add(p)
  }
  const correia = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.335, -0.025, 0.0), new THREE.Vector3(0.335, 0.05, 0.075), new THREE.Vector3(0.335, 0.22, 0.185),
    new THREE.Vector3(0.335, 0.28, 0.13), new THREE.Vector3(0.335, 0.46, -0.03), new THREE.Vector3(0.335, 0.4, -0.115),
    new THREE.Vector3(0.335, 0.2, -0.08), new THREE.Vector3(0.335, 0.05, -0.075),
  ], true)
  g.add(new THREE.Mesh(new THREE.TubeGeometry(correia, 120, 0.01, 8, true), m.borracha))
  return g
}

// Centraliza um grupo pelo volume e encaixa no tamanho pedido (maior dimensão)
export function normalizar(obj: THREE.Object3D, tamanho: number) {
  const caixa = new THREE.Box3().setFromObject(obj)
  const dim = caixa.getSize(new THREE.Vector3())
  const c = caixa.getCenter(new THREE.Vector3())
  const s = tamanho / Math.max(dim.x, dim.y, dim.z)
  const pai = new THREE.Group()
  obj.position.sub(c)
  pai.add(obj)
  pai.scale.setScalar(s)
  return pai
}
