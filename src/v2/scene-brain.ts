import { clamp, mix, smooth, type RGB, type Scene } from './dots'

type Model = { count: number; at: Float32Array; normal: Float32Array; groove: Float32Array; faces: Uint16Array }

/** Чуть длиннее и ниже оригинала: в изометрии длина сжимается, и мозг кажется круглым. */
const STRETCH = [1, 1.2, 0.95]

/** Модель мозга: сжатый файл, размер координат от -1 до 1. x вправо, y вперёд, z вверх. */
async function loadModel(url: string): Promise<Model> {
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
      at[i * 3 + axis] = (value / 600) * STRETCH[axis]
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
function pixelDots(w: number, colors: RGB[]) {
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

/**
 * Манифест: анатомический мозг в изометрии, медленно поворачивается, по коре пробегают вспышки.
 * Модель каждый кадр освещается заново, а тень передаёт размер точек.
 */
export async function brain(url: string): Promise<Scene> {
  const { count, at, normal, groove, faces } = await loadModel(url)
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
  const depth = new Float32Array(BW * BH)
  const dark = new Float32Array(BW * BH)
  const heat = new Float32Array(BW * BH)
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

      depth.fill(-9)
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

      dots.start(ctx)
      for (let row = 1; row * 2 + 1 < BH; row++) {
        const shift = row % 2
        for (let col = 1; col * 2 + 2 + shift < BW; col++) {
          const corner = row * 2 * BW + col * 2 + shift
          let [hits, shade, hot, near, far] = [0, 0, 0, -9, 9]
          for (const q of [corner, corner + 1, corner + BW, corner + BW + 1]) {
            if (depth[q] < -8) continue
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
