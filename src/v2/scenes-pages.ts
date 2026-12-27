/** Анимации внутренних страниц: у каждого блока своя. Стиль тот же: точки, чёрный, серый и красный. */
import { clamp, css, layers, mix, seeded, smooth, type RGB, type Scene } from './dots'

const DARK: RGB = [17, 17, 17]
const RED: RGB = [220, 36, 24]
const GREY: RGB = [178, 176, 172]
const STEPS = 6
/** 0..STEPS-1: от чёрного к красному; STEPS..2*STEPS-1: от серого к красному. */
const PALETTE = [DARK, GREY].flatMap((from) => Array.from({ length: STEPS }, (_, i) => css(mix(from, RED, i / (STEPS - 1)))))
const INK = 0
const MUTED = STEPS
const HOT = STEPS - 1
const tone = (base: number, hot: number) => base + Math.round(clamp(hot) * (STEPS - 1))

type Put = (x: number, y: number) => void
function grid(x0: number, y0: number, x1: number, y1: number, step: number, fn: Put) {
  for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) fn(x, y)
}
/** Точки по отрезку с равным шагом. */
function line(ax: number, ay: number, bx: number, by: number, step: number, fn: Put) {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step))
  for (let i = 0; i <= n; i++) fn(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)
}
function arc(cx: number, cy: number, r: number, from: number, to: number, step: number, fn: Put) {
  const n = Math.max(1, Math.round((Math.abs(to - from) * r) / step))
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n
    fn(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
}

/** Креативы: версии получают баллы аудитории, лучшая поднимается наверх. */
export function ranking(): Scene {
  const W = 1048
  const H = 738
  const CYCLE = 10000
  const ROW = 168
  const SCORE = [0.42, 0.63, 0.94, 0.28]
  const PLACE = [2, 1, 0, 3]
  const paint = layers(PALETTE)
  return {
    w: W,
    h: H,
    reveal: 2600,
    draw: (ctx, t) => {
      const at = t % CYCLE
      const reset = smooth((at - 8700) / 1100)
      const sort = smooth((at - 3400) / 1300) * (1 - reset)
      const win = smooth((at - 4800) / 600) * (1 - reset)
      SCORE.forEach((score, i) => {
        const best = PLACE[i] === 0
        const hot = best ? win : 0
        // Без пересечений: строка гаснет и появляется уже на своём новом месте.
        const moves = PLACE[i] !== i
        const shown = moves ? smooth(Math.abs(sort * 2 - 1) * 1.15) : 1
        const y = 63 + (sort < 0.5 ? i : PLACE[i]) * ROW
        const dot = (color: number, x: number, py: number, r: number) => paint.add(color, x, py, r * shown)
        // Миниатюра макета: у всех одна сетка (рамка, картинка, две строки), различается только картинка.
        const thumb = tone(INK, hot)
        for (let c = 0; c <= 10; c++) {
          for (let r = 0; r <= 9; r++) {
            const x = 30 + c * 12
            const py = y + r * 12
            const edge = c === 0 || c === 10 || r === 0 || r === 9
            const art = c >= 2 && c <= 8 && r >= 2 && r <= 5
            const du = c - 5
            const dv = r - 3.5
            const shape =
              art &&
              [Math.hypot(du, dv) < 2.3, Math.abs(du) <= dv + 1.6, (r === 2 || r === 4) && Math.abs(du) <= 3, c % 2 === 0 && r >= 6 - c / 2][i]
            const text = r === 7 && c >= 2 && c <= 8
            if (edge) dot(tone(MUTED, hot), x, py, 2.6)
            else if (shape || text) dot(thumb, x, py, 4.8)
          }
        }
        // Полоса балла: пустая дорожка и заполнение.
        const grow = smooth((at - 300 - i * 250) / 1800) * (1 - reset)
        const end = 200 + score * 720 * grow
        grid(200, y + 36, 920, y + 72, 12, (x, py) => {
          if (x <= end) {
            const head = clamp(1 - (end - x) / 90)
            dot(tone(best ? INK : MUTED, hot), x, py, 4.6 + head * 1.2)
          } else dot(MUTED, x, py, 1.5)
        })
      })
      // Галочка у победителя.
      const top = 63 + 54
      line(964, top, 984, top + 22, 8, (x, y) => paint.add(HOT, x, y, 6.5 * win))
      line(984, top + 22, 1028, top - 26, 8, (x, y) => paint.add(HOT, x, y, 6.5 * win))
      paint.paint(ctx)
    },
  }
}

/** Прожарка: трафик идёт ровными струями по воронке и утекает через три дыры. */
export function funnel(): Scene {
  const W = 1048
  const H = 738
  const CX = 524
  const TOP = 86
  const NECK = 528
  const half = (y: number) => (y >= NECK ? 66 : 66 + 334 * (1 - (Math.max(TOP, y) - TOP) / (NECK - TOP)))
  const HOLES = [
    { y: 200, side: -1 },
    { y: 310, side: 1 },
    { y: 420, side: -1 },
  ]
  const GAP = 30
  const wall: { x: number; y: number }[] = []
  for (const side of [-1, 1]) {
    for (let y = TOP; y <= 606; y += 10) {
      if (HOLES.some((h) => h.side === side && Math.abs(y - h.y) < GAP)) continue
      wall.push({ x: CX + side * half(y), y })
    }
  }
  // Семь струй: по три крайних утекают в дыры, остальные доходят до конца.
  const LANES = [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78]
  const LEAK: Record<number, number> = { 0: 0, 1: 2, 5: 1 }
  const PER = 18
  const LIFE = 6500
  const FROM = 30
  const RUN = 622
  const paint = layers(PALETTE)
  return {
    w: W,
    h: H,
    reveal: 1200,
    draw: (ctx, t) => {
      const on = smooth(t / 1200)
      for (const d of wall) paint.add(INK, d.x, d.y, 4.6 * on)
      // Края дыр: красные, мягко пульсируют.
      HOLES.forEach((h, i) => {
        const r = (7 + 1.2 * Math.sin(t / 450 - i * 2)) * on
        for (const dy of [-GAP, GAP]) paint.add(HOT, CX + h.side * half(h.y + dy), h.y + dy, r)
      })
      LANES.forEach((u, lane) => {
        const hole = lane in LEAK ? HOLES[LEAK[lane]] : null
        for (let k = 0; k < PER; k++) {
          const p = (k / PER + lane * 0.031 + t / LIFE) % 1
          let y = FROM + p * RUN
          let x = CX + u * (half(y) - 24)
          let hot = 0
          let r = 6
          if (hole && y > hole.y - 80) {
            const near = smooth((y - (hole.y - 80)) / 80)
            const edge = CX + hole.side * half(hole.y)
            x += (edge - x) * near
            hot = near
            const out = (y - hole.y) / 150
            if (out > 0) {
              if (out >= 1) continue
              // Дальше по одной и той же дуге наружу.
              x = edge + hole.side * out * 120
              y = hole.y + out * out * 120
              r *= 1 - out
            }
          }
          paint.add(tone(MUTED, hot), x, y, r * smooth(p / 0.07) * smooth((1 - p) / 0.04) * on)
        }
      })
      // Что дошло: мало, ровной стопкой под горлышком.
      for (let c = -2; c <= 2; c++) for (let row = 0; row < 3; row++) paint.add(INK, CX + c * 20, 668 + row * 20, 6.4 * on)
      paint.paint(ctx)
    },
  }
}

/** Кастдев, боль: продукт собирают по блокам, а проверка приходит в самом конце и находит слабые. */
export function build(): Scene {
  const W = 1048
  const H = 738
  const CYCLE = 10000
  const BW = 168
  const BH = 110
  const ROWS = [5, 4, 3, 2]
  const BAD = new Set([1, 6, 10, 12])
  const blocks = ROWS.flatMap((n, row) =>
    Array.from({ length: n }, (_, i) => ({ x: 524 - (n * (BW + 14)) / 2 + i * (BW + 14), y: 494 - row * (BH + 14) })),
  )
  const rnd = seeded(12)
  const fall = blocks.map(() => ({ a: rnd(), b: rnd() }))
  const paint = layers(PALETTE)
  return {
    w: W,
    h: H,
    reveal: 3400,
    draw: (ctx, t) => {
      const at = t % CYCLE
      const reset = smooth((at - 9000) / 900)
      const lensAt = clamp((at - 3900) / 2600)
      const lx = 90 + lensAt * 860
      const ly = 362 - Math.sin(lensAt * Math.PI * 2) * 120
      const lens = smooth((at - 3600) / 300) * (1 - smooth((at - 6600) / 400))
      blocks.forEach((b, i) => {
        const drop = clamp((at - i * 210) / 520)
        if (drop <= 0) return
        const cx = b.x + BW / 2
        const bad = BAD.has(i)
        // Слабый блок краснеет, когда лупа до него дошла, потом рассыпается.
        const found = bad ? smooth((lx - cx + 40) / 90) * smooth((at - 3900) / 200) : 0
        const gone = bad ? smooth((at - 6800 - fall[i].a * 500) / 900) : 0
        const y = b.y - (1 - drop * drop) * 260
        let n = 0
        grid(b.x + 7, y + 7, b.x + BW - 7, y + BH - 7, 13, (x, py) => {
          const edge = x <= b.x + 8 || py <= y + 8 || x + 13 > b.x + BW - 7 || py + 13 > y + BH - 7
          const j = seeded(i * 97 + ++n)()
          const dx = gone * (j - 0.5) * 180
          const dy = gone * gone * (80 + j * 260)
          paint.add(tone(edge ? INK : MUTED, found), x + dx, py + dy, (edge ? 4.8 : 3.6 + found * 0.8) * (1 - gone) * (1 - reset) * smooth(drop * 3))
        })
      })
      // Лупа.
      arc(lx, ly, 92, 0, Math.PI * 2, 13, (x, y) => paint.add(HOT, x, y, 6.5 * lens))
      line(lx + 68, ly + 68, lx + 140, ly + 140, 11, (x, y) => paint.add(HOT, x, y, 8.5 * lens))
      // Земля.
      line(62, 632, 986, 632, 14, (x, y) => paint.add(MUTED, x, y, 3))
      paint.paint(ctx)
    },
  }
}

/** Кастдев, процесс: вопрос расходится по людям, каждый отвечает, часть возражает. */
export function interview(): Scene {
  const W = 1048
  const H = 738
  const CYCLE = 10000
  const PEOPLE = [
    { x: 234, y: 140 },
    { x: 814, y: 140 },
    { x: 100, y: 364 },
    { x: 948, y: 364 },
    { x: 234, y: 588 },
    { x: 814, y: 588 },
  ]
  const OBJECT = new Set([1, 4])
  const CX = 524
  const CY = 369
  const paint = layers(PALETTE)
  return {
    w: W,
    h: H,
    reveal: 4200,
    draw: (ctx, t) => {
      const at = t % CYCLE
      const reset = smooth((at - 9000) / 800)
      // Знак вопроса в круге.
      const beat = 1 + 0.06 * Math.sin(t / 380)
      arc(CX, CY, 108 * beat, 0, Math.PI * 2, 14, (x, y) => paint.add(HOT, x, y, 6))
      arc(CX, CY - 24, 34, Math.PI, Math.PI * 2.5, 15, (x, y) => paint.add(HOT, x, y, 8))
      line(CX, CY + 25, CX, CY + 25, 15, (x, y) => paint.add(HOT, x, y, 8))
      paint.add(HOT, CX, CY + 58, 10)
      PEOPLE.forEach((p, i) => {
        const start = 400 + i * 420
        const go = clamp((at - start) / 900)
        // Бегущие точки от вопроса к человеку.
        const far = Math.hypot(p.x - CX, p.y - CY)
        for (let s = 130; s < far - 80; s += 22) {
          const k = s / far
          const near = Math.max(0, 1 - Math.abs(k - go) * 7) * (go > 0 && go < 1 ? 1 : 0)
          paint.add(tone(MUTED, near), CX + (p.x - CX) * k, CY + (p.y - CY) * k, 2.4 + near * 4)
        }
        const heard = smooth((at - start - 800) / 350) * (1 - reset)
        const no = OBJECT.has(i)
        // Человек: голова и плечи.
        grid(p.x - 54, p.y - 50, p.x + 54, p.y + 62, 10, (x, y) => {
          const head = Math.hypot(x - p.x, y - p.y + 24) < 27
          const body = y > p.y + 10 && ((x - p.x) / 54) ** 2 + ((y - p.y - 62) / 52) ** 2 < 1
          if (head || body) paint.add(tone(INK, no ? heard : 0), x, y, 4.3)
        })
        // Реплика над человеком.
        const say = smooth((at - start - 1300) / 450) * (1 - reset)
        const side = p.x < CX ? 1 : -1
        const bx = p.x + side * 112
        const by = p.y - 14
        for (const [dy, len] of [[-22, 88], [0, 110], [22, 66]] as const) {
          const n = Math.round((len / 11) * smooth((at - start - 1400 - (dy + 22) * 10) / 500))
          // Строки прижаты к человеку: слева растут вправо, справа зеркально.
          for (let k = 0; k <= n; k++) paint.add(tone(no ? INK : MUTED, no ? 1 : 0), bx - side * (38 - k * 11), by + dy, 4.6 * say)
        }
      })
      paint.paint(ctx)
    },
  }
}

/** Шум для извилин: плавный, при каждом открытии один и тот же. */
function noise3(seed: number) {
  const rnd = seeded(seed)
  const table = Float32Array.from({ length: 4096 }, () => rnd() * 2 - 1)
  const at = (x: number, y: number, z: number) => table[((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 4095]
  const ease = (v: number) => v * v * (3 - 2 * v)
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t
  return (x: number, y: number, z: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const zi = Math.floor(z)
    const u = ease(x - xi)
    const v = ease(y - yi)
    const w = ease(z - zi)
    const face = (k: number) => lerp(lerp(at(xi, yi, k), at(xi + 1, yi, k), u), lerp(at(xi, yi + 1, k), at(xi + 1, yi + 1, k), u), v)
    return lerp(face(zi), face(zi + 1), w)
  }
}

/** Манифест: объёмный мозг. Модель крутится, кадр рисуется ровной сеткой точек. */
export function brain(): Scene {
  const W = 1060
  const H = 714
  const GRID = 8
  const ROW = GRID * 0.866
  const COLS = Math.ceil(W / GRID) + 1
  const ROWS = Math.ceil(H / ROW) + 1
  const SCALE = 318

  // Модель: x вперёд-назад (лоб слева), y вверх, z к зрителю. Считается один раз.
  type V = [number, number, number]
  const data: number[] = [] // x, y, z, нормаль, борозда
  const add = (p: V, n: V, groove: number) => {
    const len = Math.hypot(...n) || 1
    data.push(p[0], p[1], p[2], n[0] / len, n[1] / len, n[2] / len, groove)
  }
  const warp = noise3(11)
  const fold = noise3(29)
  /** Извивы: полосы вдоль линий плавного шума, поэтому вьются и идут на равном расстоянии. */
  const wave = (x: number, y: number, z: number) => {
    const k = 1.5
    const wx = x * k + warp(x * 1.8, y * 1.8, z * 1.8) * 0.5
    const wy = y * k * 1.25 + warp(y * 1.8 + 9, z * 1.8, x * 1.8) * 0.5
    const wz = z * k * 0.9 + warp(z * 1.8, x * 1.8 + 5, y * 1.8) * 0.5
    return Math.sin(fold(wx, wy, wz) * 10)
  }
  /** Расстояние до ближайшей борозды в единицах модели. */
  const groove = (x: number, y: number, z: number) => {
    const e = 0.008
    const f = wave(x, y, z)
    const slope = Math.hypot(wave(x + e, y, z) - f, wave(x, y + e, z) - f, wave(x, y, z + e) - f) / e
    // Две главные щели: боковая (отделяет височную долю) и центральная.
    const side = x > -0.66 && x < 0.5 ? Math.abs(y - (-0.2 + 0.3 * (x + 0.6) + 0.04 * Math.sin(x * 11))) : 1
    const middle = y > 0.02 ? Math.abs(x - (0.14 - 0.3 * (y - 0.1) + 0.05 * Math.sin(y * 17))) : 1
    return Math.min(Math.abs(f) / Math.max(slope, 1.5), Math.min(side, middle) * 0.8)
  }
  const GOLDEN = Math.PI * (3 - Math.sqrt(5))
  const sphere = (n: number, fn: (u: number, v: number, w: number) => void) => {
    for (let i = 0; i < n; i++) {
      const w = 1 - (2 * (i + 0.5)) / n
      const r = Math.sqrt(1 - w * w)
      fn(Math.cos(i * GOLDEN) * r, Math.sin(i * GOLDEN) * r, w)
    }
  }

  // Два полушария с щелью между ними.
  for (const side of [1, -1]) {
    sphere(36000, (u, v, w) => {
      if (w < 0) return
      const x = 1.16 * u
      let y = v > 0 ? 0.8 * v * (1 - 0.1 * u * u) : 0.52 * v
      // Височная доля: свисает вниз сбоку, ближе к лбу.
      if (v < 0) y -= 0.3 * Math.exp(-((u + 0.2) ** 2) / 0.14) * smooth(w * 1.6) * smooth(-v * 2.4)
      const z = side * (0.035 + 0.7 * Math.pow(w, 0.72) * (1 - 0.16 * Math.max(0, u) ** 2))
      const far = groove(x, y, z)
      const n: V = [u / 1.16, v / 0.72, (side * w) / 0.62]
      // 0 на дне борозды, 1 на гребне: извилина получается округлой.
      const crest = smooth(far / 0.1)
      const sink = 0.955 + 0.045 * Math.sqrt(crest)
      add([x * sink, y * sink, z * sink], n, 1 - crest)
    })
  }
  // Мозжечок: полосатый, под затылком.
  sphere(5000, (u, v, w) => {
    const g = 1 - smooth(Math.abs(Math.sin((v + 0.12 * u * u) * 10)) / 0.95)
    add([0.66 + 0.4 * u, -0.6 + 0.25 * v, 0.56 * w], [u / 0.4, v / 0.25 + g * 2.5, w / 0.56], g)
  })
  // Ствол: уходит вниз и чуть назад.
  for (let i = 0; i <= 55; i++) {
    const t = i / 55
    const r = 0.14 - 0.05 * t
    for (let j = 0; j < 30; j++) {
      const a = (j / 30) * Math.PI * 2
      add([0.2 + 0.26 * t + Math.cos(a) * r, -0.48 - 0.66 * t, Math.sin(a) * r], [Math.cos(a), 0.3, Math.sin(a)], 0)
    }
  }
  const model = Float32Array.from(data)

  const count = model.length / 7
  const spot = new Int32Array(count)
  const near = new Float32Array(count)
  const sum = new Float32Array(COLS * ROWS)
  const hits = new Float32Array(COLS * ROWS)
  const depth = new Float32Array(COLS * ROWS)
  const dark = new Float32Array(COLS * ROWS)
  const glow = new Float32Array(COLS * ROWS)
  const paint = layers(PALETTE)
  // Свет сверху слева спереди.
  const LIGHT: V = [-0.5, 0.62, 0.6]

  return {
    w: W,
    h: H,
    reveal: 1400,
    fps: 30,
    // Точек много, а сверхчёткость им не нужна.
    dpr: 1.5,
    draw: (ctx, t) => {
      const yaw = -0.18 + Math.sin(t / 2300) * 0.66
      const pitch = 0.16 + Math.sin(t / 5200) * 0.05
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      // Свет переводим в координаты модели: так нормали поворачивать не нужно.
      const up = LIGHT[1] * cp + LIGHT[2] * sp
      const out = LIGHT[2] * cp - LIGHT[1] * sp
      const lx = LIGHT[0] * cy - out * sy
      const ly = up
      const lz = LIGHT[0] * sy + out * cy
      // Очаги активности гуляют по поверхности.
      const spots = [0, 1, 2].map((i): [number, number, number, number] => {
        const a = t / (1700 + i * 450) + i * 2.1
        return [Math.cos(a) * 0.9, 0.18 + Math.sin(a * 1.7 + i) * 0.5, Math.sin(a * 0.8 + i * 2) * 0.62, 0.5 + 0.5 * Math.sin(t / 620 + i * 2.4)]
      })
      depth.fill(-9)
      sum.fill(0)
      hits.fill(0)
      glow.fill(0)
      // Сначала ближняя поверхность в каждой клетке.
      for (let i = 0; i < count; i++) {
        const k = i * 7
        const x = model[k]
        const y = model[k + 1]
        const z = model[k + 2]
        const px = x * cy + z * sy
        const z1 = z * cy - x * sy
        const py = y * cp - z1 * sp
        const pz = z1 * cp + y * sp
        const zoom = 1 + pz * 0.07
        const row = Math.round((H / 2 - 40 - py * SCALE * zoom) / ROW)
        const col = Math.round((W / 2 - 8 + px * SCALE * zoom - (row & 1 ? GRID / 2 : 0)) / GRID)
        const cell = col < 0 || col >= COLS || row < 0 || row >= ROWS ? -1 : row * COLS + col
        spot[i] = cell
        near[i] = pz
        if (cell >= 0 && pz > depth[cell]) depth[cell] = pz
      }
      // Потом тон клетки: среднее по всему, что лежит на этой поверхности. Так края ровнее.
      for (let i = 0; i < count; i++) {
        const cell = spot[i]
        if (cell < 0 || near[i] < depth[cell] - 0.07) continue
        const k = i * 7
        const lit = clamp(model[k + 3] * lx + model[k + 4] * ly + model[k + 5] * lz)
        const g = model[k + 6]
        // Свет даёт объём, склоны темнее гребня, дно борозды остаётся светлым каналом.
        const channel = smooth((g - 0.72) / 0.22)
        sum[cell] += (0.09 + 0.42 * (1 - lit) ** 1.3 + 0.34 * g * g) * (1 - channel)
        hits[cell] += 1
        const x = model[k]
        const y = model[k + 1]
        const z = model[k + 2]
        for (const [ax, ay, az, power] of spots) {
          const far = (x - ax) ** 2 + (y - ay) ** 2 + (z - az) ** 2
          if (far < 0.09) glow[cell] = Math.max(glow[cell], (1 - far / 0.09) * power)
        }
      }
      for (let cell = 0; cell < sum.length; cell++) dark[cell] = hits[cell] ? sum[cell] / hits[cell] : 0
      const on = smooth(t / 1400)
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const cell = row * COLS + col
          if (depth[cell] === -9) continue
          const x = col * GRID + (row & 1 ? GRID / 2 : 0)
          const y = row * ROW
          const hot = smooth(glow[cell] * 1.8)
          // Край силуэта чуть плотнее, чтобы форма читалась на светлом фоне.
          const rim =
            col === 0 || col === COLS - 1 || row === 0 || row === ROWS - 1 ||
            depth[cell - 1] === -9 || depth[cell + 1] === -9 || depth[cell - COLS] === -9 || depth[cell + COLS] === -9
          const d = rim ? Math.max(dark[cell], 0.32) : dark[cell]
          const r = GRID * 0.66 * Math.sqrt(clamp(d + hot * 0.25)) * on
          paint.add(tone(INK, hot), x, y, r)
        }
      }
      paint.paint(ctx)
    },
  }
}
