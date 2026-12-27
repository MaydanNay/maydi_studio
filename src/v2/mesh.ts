import { type RGB } from './dots'

export type Model = { count: number; at: Float32Array; normal: Float32Array; groove: Float32Array; faces: Uint16Array }

/** Сжатая модель: координаты хранятся целыми, scale возвращает им размер по каждой оси. */
export async function loadModel(url: string, scale: number[]): Promise<Model> {
  const response = await fetch(url)
  if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`)
  const data = new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  const count = data[0] | (data[1] << 8)
  const total = (data[2] | (data[3] << 8)) * 3
  let from = 4
  const at = new Float32Array(count * 3)
  for (let axis = 0; axis < 3; axis++) {
    let value = 0
    for (let i = 0; i < count; i++) {
      const code = data[from + i] | (data[from + count + i] << 8)
      value += code & 1 ? -(code + 1) / 2 : code / 2
      at[i * 3 + axis] = value * scale[axis]
    }
    from += count * 2
  }
  const groove = Float32Array.from(data.subarray(from, from + count), (v) => v / 248)
  from += count
  const faces = new Uint16Array(total)
  let next = 0
  for (let i = 0; i < total; i++) {
    faces[i] = next - (data[from + i] | (data[from + total + i] << 8))
    if (faces[i] === next) next++
  }
  // Нормаль вершины: сумма нормалей соседних граней.
  const normal = new Float32Array(count * 3)
  for (let i = 0; i < total; i += 3) {
    const [a, b, c] = [faces[i] * 3, faces[i + 1] * 3, faces[i + 2] * 3]
    const [ux, uy, uz] = [at[b] - at[a], at[b + 1] - at[a + 1], at[b + 2] - at[a + 2]]
    const [vx, vy, vz] = [at[c] - at[a], at[c + 1] - at[a + 1], at[c + 2] - at[a + 2]]
    for (const v of [a, b, c]) {
      normal[v] += uy * vz - uz * vy
      normal[v + 1] += uz * vx - ux * vz
      normal[v + 2] += ux * vy - uy * vx
    }
  }
  for (let i = 0; i < normal.length; i += 3) {
    const size = Math.hypot(normal[i], normal[i + 1], normal[i + 2]) || 1
    for (let k = 0; k < 3; k++) normal[i + k] /= size
  }
  return { count, at, normal, groove, faces }
}

/**
 * Круги сразу в пиксели холста. Обычная заливка тысяч кругов на каждом кадре тормозит слабые телефоны.
 * Координаты в единицах сцены шириной w.
 */
export function pixelDots(w: number, colors: RGB[]) {
  const inks = colors.map(([r, g, b]) => (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r))
  let image: ImageData | null = null
  let pixels = new Uint32Array(0)
  let scale = 1
  return {
    start: (ctx: CanvasRenderingContext2D) => {
      const { width, height } = ctx.canvas
      if (image?.width !== width || image.height !== height) {
        image = ctx.createImageData(width, height)
        pixels = new Uint32Array(image.data.buffer)
      } else pixels.fill(0)
      scale = width / w
    },
    add: (color: number, cx: number, cy: number, radius: number) => {
      if (!image || radius <= 0.15) return
      // Центр пикселя смещён на половину.
      const x = cx * scale - 0.5
      const y = cy * scale - 0.5
      const reach = radius * scale + 0.5
      const x1 = Math.min(image.width - 1, Math.floor(x + reach))
      const y1 = Math.min(image.height - 1, Math.floor(y + reach))
      for (let py = Math.max(0, Math.ceil(y - reach)); py <= y1; py++) {
        for (let px = Math.max(0, Math.ceil(x - reach)); px <= x1; px++) {
          const cover = reach - Math.sqrt((px - x) ** 2 + (py - y) ** 2)
          if (cover <= 0) continue
          // Точка мельче пикселя бледнее, а не крупнее.
          const alpha = Math.round(Math.min(1, cover, radius * scale * 2) * 255)
          const at = py * image.width + px
          if (alpha > pixels[at] >>> 24) pixels[at] = ((alpha << 24) | inks[color]) >>> 0
        }
      }
    },
    paint: (ctx: CanvasRenderingContext2D) => {
      if (image) ctx.putImageData(image, 0, 0)
    },
  }
}

/** Глубина ниже этой: в клетке ничего нет. */
export const EMPTY = -1e5

/**
 * Рисует модель в буферы с учётом того, что ближе.
 * seen: по пять чисел на вершину: x и y в клетках буфера, глубина, темнота, цвет.
 */
export function rasterizer(BW: number, BH: number) {
  const depth = new Float32Array(BW * BH)
  const dark = new Float32Array(BW * BH)
  const heat = new Float32Array(BW * BH)
  return {
    depth,
    dark,
    heat,
    run: (seen: Float32Array, faces: Uint16Array) => {
      depth.fill(-1e6)
      for (let f = 0; f < faces.length; f += 3) {
        const [a, b, c] = [faces[f] * 5, faces[f + 1] * 5, faces[f + 2] * 5]
        const ax = seen[a], ay = seen[a + 1], bx = seen[b], by = seen[b + 1], cx = seen[c], cyy = seen[c + 1]
        const area = (bx - ax) * (cyy - ay) - (cx - ax) * (by - ay)
        // Грань смотрит от зрителя.
        if (area >= 0) continue
        const y1 = Math.min(BH - 1, Math.floor(Math.max(ay, by, cyy)))
        const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx)))
        const x1 = Math.min(BW - 1, Math.floor(Math.max(ax, bx, cx)))
        for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cyy))); y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const v = ((x - ax) * (cyy - ay) - (cx - ax) * (y - ay)) / area
            const w = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area
            const u = 1 - v - w
            if (u < -0.001 || v < -0.001 || w < -0.001) continue
            const at = y * BW + x
            const z = u * seen[a + 2] + v * seen[b + 2] + w * seen[c + 2]
            if (z <= depth[at]) continue
            depth[at] = z
            dark[at] = u * seen[a + 3] + v * seen[b + 3] + w * seen[c + 3]
            heat[at] = u * seen[a + 4] + v * seen[b + 4] + w * seen[c + 4]
          }
        }
      }
    },
  }
}
