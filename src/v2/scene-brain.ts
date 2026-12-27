import { clamp, mix, smooth, type RGB, type Scene } from './dots'
import { EMPTY, loadModel, pixelDots, rasterizer } from './mesh'

/** Чуть длиннее и ниже оригинала: в изометрии длина сжимается, и мозг кажется круглым. */
const SCALE_XYZ = [1 / 600, 1.2 / 600, 0.95 / 600]

/**
 * Манифест: анатомический мозг в изометрии, медленно поворачивается, по коре пробегают вспышки.
 * Модель каждый кадр освещается заново, а тень передаёт размер точек.
 */
export async function brain(url: string): Promise<Scene> {
  const { count, at, normal, groove, faces } = await loadModel(url, SCALE_XYZ)
  const W = 1060
  const H = 714
  const GRID = 5.8
  const ROW = GRID * 0.866
  // Буфер вдвое чаще точек по каждой оси: края складок получаются ровными.
  const CELL = GRID / 2
  const LINE = ROW / 2
  const BW = Math.ceil(W / CELL)
  const BH = Math.ceil(H / LINE)
  const SCALE = 348
  const HEAT = 7
  const INK: RGB = [17, 17, 17]
  const RED: RGB = [220, 36, 24]
  const dots = pixelDots(W, Array.from({ length: HEAT }, (_, i) => mix(INK, RED, i / (HEAT - 1))))
  const buffer = rasterizer(BW, BH)
  const { depth, dark, heat } = buffer
  // Вершина на экране: x, y, глубина, темнота, накал.
  const seen = new Float32Array(count * 5)
  // Свет сверху слева, чуть к зрителю.
  const LIGHT = [-0.5, 0.68, 0.54]

  return {
    w: W,
    h: H,
    reveal: 1600,
    fps: 30,
    draw: (ctx, t) => {
      const yaw = -1.98 + Math.sin(t / 3400) * 0.26
      const pitch = 0.58 + Math.sin(t / 5200) * 0.06
      const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
      const on = t / 1600
      // Очаги активности обходят кору, каждый загорается и гаснет в своём ритме.
      const spots = [0, 1, 2].map((i) => {
        const a = t / (2300 + i * 500) + i * 2.1
        return [-0.42 + 0.3 * Math.sin(a * 1.3 + i), 0.74 * Math.cos(a), 0.32 + 0.3 * Math.sin(a * 0.9 + i * 2), smooth(0.62 + 0.6 * Math.sin(t / 900 + i * 2.1))]
      })

      for (let i = 0; i < count; i++) {
        const [k, o] = [i * 3, i * 5]
        const [x, y, z] = [at[k], at[k + 1], at[k + 2]]
        const [nx, ny, nz] = [normal[k], normal[k + 1], normal[k + 2]]
        const back = y * cy - x * sy
        const nback = ny * cy - nx * sy
        seen[o] = (W / 2 + 4 + (x * cy + y * sy) * SCALE) / CELL
        seen[o + 1] = (H / 2 + 24 - (z * cp + back * sp) * SCALE) / LINE
        seen[o + 2] = z * sp - back * cp
        const lit = clamp((nx * cy + ny * sy) * LIGHT[0] + (nz * cp + nback * sp) * LIGHT[1] + (nz * sp - nback * cp) * LIGHT[2])
        seen[o + 3] = 1 - (0.14 + 0.86 * lit) * (1 - 0.62 * groove[i])
        let hot = 0
        for (const s of spots) {
          const far = (x - s[0]) ** 2 + (y - s[1]) ** 2 + (z - s[2]) ** 2
          if (far < 0.085) hot = Math.max(hot, (1 - far / 0.085) * s[3])
        }
        seen[o + 4] = hot
      }

      buffer.run(seen, faces)

      dots.start(ctx)
      for (let row = 1; row * 2 + 1 < BH; row++) {
        const shift = row % 2
        for (let col = 1; col * 2 + 2 + shift < BW; col++) {
          const corner = row * 2 * BW + col * 2 + shift
          let [hits, shade, hot, near, far] = [0, 0, 0, -9, 9]
          for (const q of [corner, corner + 1, corner + BW, corner + BW + 1]) {
            if (depth[q] < EMPTY) continue
            hits++
            shade += dark[q]
            hot += heat[q]
            near = Math.max(near, depth[q])
            far = Math.min(far, depth[q])
          }
          if (hits < 2) continue
          shade /= hits
          hot = smooth((hot / hits) * 1.7)
          // Контур силуэта и уступы между складками.
          if (hits < 4) shade = Math.max(shade, 0.42)
          shade = Math.max(shade, smooth((near - far - 0.08) / 0.16) * 0.62)
          const x = (col * 2 + shift + 0.5) * CELL
          const y = (row * 2 + 0.5) * LINE
          const grow = smooth(on * 1.7 - (x / W) * 0.7)
          const size = Math.sqrt(clamp(0.05 + 0.95 * shade ** 1.5 + hot * 0.16))
          dots.add(Math.round(hot * (HEAT - 1)), x, y, GRID * 0.56 * size * grow)
        }
      }
      dots.paint(ctx)
    },
  }
}
