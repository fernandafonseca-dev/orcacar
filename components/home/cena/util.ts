import * as THREE from 'three'

export const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const faixa = (p: number, a: number, b: number) => limitar((p - a) / (b - a))
export const suave = (t: number) => t * t * (3 - 2 * t)

// Interpola quadros-chave [tempo, ...valores] com Catmull-Rom (movimento contínuo, sem trancos)
export function catmull(chaves: number[][], p: number): number[] {
  const n = chaves.length
  if (p <= chaves[0][0]) return chaves[0].slice()
  if (p >= chaves[n - 1][0]) return chaves[n - 1].slice()
  let i = 0
  while (i < n - 2 && p > chaves[i + 1][0]) i++
  const p0 = chaves[Math.max(0, i - 1)]
  const p1 = chaves[i]
  const p2 = chaves[i + 1]
  const p3 = chaves[Math.min(n - 1, i + 2)]
  const t = (p - p1[0]) / (p2[0] - p1[0])
  const t2 = t * t
  const t3 = t2 * t
  const out = [p]
  for (let k = 1; k < p1.length; k++) {
    const a = p0[k], b = p1[k], c = p2[k], d = p3[k]
    out.push(0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3))
  }
  return out
}

// Ambiente de estúdio: sala escura com softbox no teto, réguas de luz laterais e um friso laranja
export function criarAmbiente(renderer: THREE.WebGLRenderer) {
  const cena = new THREE.Scene()
  cena.background = new THREE.Color('#050506')
  const sala = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 30), new THREE.MeshBasicMaterial({ color: '#0b0c0e', side: THREE.BackSide }))
  sala.position.y = 5
  cena.add(sala)
  const painel = (w: number, h: number, cor: string, intens: number, pos: [number, number, number], rot: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(intens), side: THREE.DoubleSide }))
    m.position.set(...pos)
    m.rotation.set(...rot)
    cena.add(m)
  }
  painel(10, 4, '#ffffff', 2.4, [0, 11, 0], [Math.PI / 2, 0, 0])
  painel(0.6, 7, '#ffffff', 2.2, [-12, 4, -2], [0, Math.PI / 2, 0])
  painel(0.6, 7, '#ffffff', 2.2, [12, 4, 2], [0, -Math.PI / 2, 0])
  painel(9, 0.3, '#ff6a1d', 1.8, [0, 1.2, -14], [0, 0, 0])
  painel(9, 0.3, '#ff6a1d', 0.8, [0, 1.2, 14], [0, Math.PI, 0])
  painel(14, 2.5, '#cfd6e0', 0.5, [0, 3, 14], [0, Math.PI, 0])
  const pm = new THREE.PMREMGenerator(renderer)
  const tex = pm.fromScene(cena, 0.03).texture
  pm.dispose()
  return tex
}

// Piso do estúdio: concreto escuro, poça de luz, grade técnica e anel de varredura
export function criarPiso() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTempo: { value: 0 },
      uScan: { value: 0 },
      uIntro: { value: 0 },
      uGrade: { value: 0.35 },
      uClaro: { value: 0 },
    },
    fog: false,
    transparent: true,
    vertexShader: `
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform float uTempo; uniform float uScan; uniform float uIntro; uniform float uGrade; uniform float uClaro;
      varying vec3 vW;
      float linha(float v, float w) {
        float g = abs(fract(v - 0.5) - 0.5) / max(fwidth(v), 1e-4);
        return 1.0 - min(g / w, 1.0);
      }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 p = vW.xz;
        float d = length(p * vec2(1.0, 0.72));
        float poca = exp(-d * d / (2.0 * 2.6 * 2.6));
        vec3 baseE = vec3(0.012, 0.0128, 0.0145);
        float ruido = hash(floor(p * 40.0)) * 0.006;
        vec3 colE = baseE * (0.55 + 3.2 * poca) + ruido * poca;
        vec3 colC = vec3(0.5, 0.5, 0.49) * (0.92 + 0.12 * poca) + ruido * 0.6;
        vec3 col = mix(colE, colC, uClaro);
        float g = max(linha(p.x, 1.0), linha(p.y, 1.0));
        float g2 = max(linha(p.x * 4.0, 1.0), linha(p.y * 4.0, 1.0)) * 0.35;
        float fadeGrade = exp(-d * 0.22) * uIntro;
        float traco = (g * 0.05 + g2 * 0.02) * fadeGrade * uGrade * 2.0;
        col += mix(vec3(0.5, 0.55, 0.62) * traco, -vec3(0.25) * traco * 1.4, uClaro);
        // anel laranja que acompanha a varredura
        float r = mix(1.2, 3.6, uScan);
        float anel = (1.0 - smoothstep(0.0, 0.035, abs(d - r))) * step(0.001, uScan) * (1.0 - uScan);
        col += vec3(1.0, 0.4, 0.1) * anel * 1.6;
        // contorno elíptico permanente sob o carro
        float marca = (1.0 - smoothstep(0.0, 0.012, abs(length(p * vec2(1.0, 0.5)) - 1.55))) * 0.25 * uIntro;
        col += vec3(1.0, 0.42, 0.12) * marca * (0.6 + 0.4 * sin(uTempo * 1.2));
        // o piso some aos poucos e revela o chão da oficina ao fundo
        float alfa = 1.0 - smoothstep(4.5, 10.5, length(p));
        gl_FragColor = vec4(col, alfa);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), mat)
  piso.renderOrder = 0
  return piso
}
