/**
 * Génère la tuile de grain du papier : `node scripts/build-grain.ts`.
 * PNG indexé sur 4 bits, 16 niveaux de noir translucide. Le bruit boucle sur les bords et la
 * graine est fixe : relancer le script redonne le même fichier.
 */
import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

const SIZE = 256
const LEVELS = 16
/** Opacité du grain le plus sombre, sur 255. */
const MAX_ALPHA = 22
const OUTPUT = new URL('../src/ui/assets/paper-grain.png', import.meta.url)

/** Générateur pseudo-aléatoire mulberry32. */
function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

function chunk(type: string, data: Uint8Array): Buffer {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc32(body), body.length + 4)
  return out
}

const random = createRandom(1)
const noise = Float32Array.from({ length: SIZE * SIZE }, random)
const at = (x: number, y: number): number =>
  noise[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)] ?? 0

/** Grain fin mêlé à des amas de 3 pixels de côté, sans direction marquée. */
function level(x: number, y: number): number {
  let clump = 0
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) clump += at(x + dx, y + dy)
  }
  const value = 0.5 * at(x, y) + 0.5 * (0.5 + (clump / 9 - 0.5) * 2)
  return Math.min(LEVELS - 1, Math.max(0, Math.floor(value * LEVELS)))
}

const stride = SIZE / 2 + 1
const rows = new Uint8Array(stride * SIZE)
for (let y = 0; y < SIZE; y += 1) {
  for (let x = 0; x < SIZE; x += 2) {
    rows[y * stride + 1 + x / 2] = (level(x, y) << 4) | level(x + 1, y)
  }
}

const header = Buffer.alloc(13)
header.writeUInt32BE(SIZE, 0)
header.writeUInt32BE(SIZE, 4)
header[8] = 4 // bits par pixel
header[9] = 3 // couleurs indexées

const alphas = Uint8Array.from({ length: LEVELS }, (_, i) =>
  Math.round((i / (LEVELS - 1)) * MAX_ALPHA),
)
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', header),
  chunk('PLTE', new Uint8Array(LEVELS * 3)),
  chunk('tRNS', alphas),
  chunk('IDAT', deflateSync(rows, { level: 9 })),
  chunk('IEND', new Uint8Array()),
])
writeFileSync(OUTPUT, png)
console.log(`paper-grain.png : ${String(png.length)} octets`)
