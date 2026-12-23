// Posição do carrossel da vitrine (0 = primeira peça no centro, n-1 = última).
// Cada peça fica parada no centro na maior parte da sua vez e desliza para a próxima no fim.
// Fica num arquivo sem three.js para a página poder usar sem carregar o 3D.
const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const suave = (t: number) => t * t * (3 - 2 * t)

export function centroVitrine(p: number, n: number) {
  const s = limitar(p, 0, 0.99999) * n
  const i = Math.floor(s)
  const f = s - i
  if (i >= n - 1) return n - 1
  return i + suave(limitar((f - 0.55) / 0.45))
}
