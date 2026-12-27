import { clamp, smooth, type RGB, type Scene } from './dots'
import { EMPTY, loadModel, pixelDots, rasterizer } from './mesh'

/**
 * Партнёры: рукопожатие. Рука в файле одна, вторая: та же, повёрнутая на пол-оборота.
 * Руки дважды плавно пожимают друг друга, потом замирают.
 */
export async function handshake(url: string): Promise<Scene> {
  // Размеры модели в миллиметрах, начало координат между ладонями. x вправо, y вверх, z к зрителю.
  const { count, at, normal, groove, faces: single } = await loadModel(url, [0.1, 0.1, 0.1])
  const W = 1200
  const H = 725
  const GRID = 6.4
  const ROW = GRID * 0.866
  const CELL = GRID / 2
  const LINE = ROW / 2
  const BW = Math.ceil(W / CELL)
  const BH = Math.ceil(H / LINE)
  const SCALE = 3.5
  const INK: RGB = [17, 17, 17]
  const RED: RGB = [220, 36, 24]
  const dots = pixelDots(W, [INK, RED])
  const buffer = rasterizer(BW, BH)
  const { depth, dark, heat: side } = buffer
  const faces = new Uint16Array(single.length * 2)
  faces.set(single)
  faces.set(single.map((v) => v + count), single.length)
  const seen = new Float32Array(count * 2 * 5)
  // Свет сверху слева, ближе к зрителю.
  const LIGHT = [-0.42, 0.66, 0.62]
  const CYCLE = 5200

  return {
    w: W,
    h: H,
    reveal: 1500,
    fps: 30,
    draw: (ctx, t) => {
      const on = t / 1500
      const yaw = Math.sin(t / 3600) * 0.2
      const pitch = 0.2 + Math.sin(t / 4700) * 0.05
      const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
      // Два качка с мягким началом и концом, затем пауза.
      const p = ((t - 1500) % CYCLE) / 2200
      const shake = t > 1500 && p < 1 ? Math.sin(p * Math.PI * 4) * Math.sin(p * Math.PI) * 11 : 0

      for (let half = 0; half < 2; half++) {
        const turn = half ? -1 : 1
        for (let i = 0; i < count; i++) {
          const k = i * 3
          const o = (half * count + i) * 5
          const x = at[k] * turn
          // Кисти ходят вверх-вниз, а рукава у краёв почти стоят.
          const y = at[k + 1] + shake * (1 - smooth(Math.abs(x) / 250))
          const z = at[k + 2] * turn
          const nx = normal[k] * turn
          const ny = normal[k + 1]
          const nz = normal[k + 2] * turn
          const z1 = z * cy - x * sy
          const nz1 = nz * cy - nx * sy
          seen[o] = (W / 2 + (x * cy + z * sy) * SCALE) / CELL
          seen[o + 1] = (H / 2 + 14 - (y * cp - z1 * sp) * SCALE) / LINE
          seen[o + 2] = y * sp + z1 * cp
          const lit = (nx * cy + nz * sy) * LIGHT[0] + (ny * cp - nz1 * sp) * LIGHT[1] + (ny * sp + nz1 * cp) * LIGHT[2]
          // Свет огибает форму: в тени остаются полутона.
          seen[o + 3] = 1 - clamp(lit * 0.72 + 0.24) * (1 - 0.7 * groove[i])
          seen[o + 4] = half
        }
      }
      buffer.run(seen, faces)

      dots.start(ctx)
      for (let row = 2; row * 2 + 3 < BH; row++) {
        const shift = row % 2
        for (let col = 2; col * 2 + 3 + shift < BW; col++) {
          const corner = row * 2 * BW + col * 2 + shift
          let [hits, shade, owner, own] = [0, 0, 0, -999]
          for (const q of [corner, corner + 1, corner + BW, corner + BW + 1]) {
            if (depth[q] < EMPTY) continue
            hits++
            shade += dark[q]
            if (depth[q] > own) {
              own = depth[q]
              owner = side[q]
            }
          }
          if (hits < 2) continue
          shade /= hits
          // Рядом что-то заметно ближе: светлый зазор отделяет пальцы друг от друга.
          let gap = 0
          for (const q of [corner - 2, corner + 3, corner - BW * 2, corner + BW * 3]) gap = Math.max(gap, depth[q] - own)
          const x = (col * 2 + shift + 0.5) * CELL
          const y = (row * 2 + 0.5) * LINE
          // Рукава растворяются к краям, появление идёт от краёв к ладоням.
          const edge = Math.min(x, W - x)
          const grow = smooth(on * 1.6 - (edge / (W / 2)) * 0.6) * smooth((edge - 14) / 190)
          const size = Math.sqrt(clamp(0.07 + 0.93 * clamp(shade) ** 1.3)) * (1 - 0.8 * smooth((gap - 5) / 5))
          dots.add(owner > 0.5 ? 1 : 0, x, y, GRID * 0.56 * size * grow)
        }
      }
      dots.paint(ctx)
    },
  }
}
