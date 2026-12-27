/** Анимации /objections и /whitepaper. Стиль тот же: точки, чёрный, серый и красный. */
import { clamp, css, layers, mix, seeded, smooth, type RGB, type Scene } from './dots'
import { pixelDots } from './mesh'

const DARK: RGB = [17, 17, 17]
const RED: RGB = [220, 36, 24]
const GREY: RGB = [178, 176, 172]
const STEPS = 6
const RAMP = [DARK, GREY].flatMap((from) => Array.from({ length: STEPS }, (_, i) => mix(from, RED, i / (STEPS - 1))))
const INK = 0
const MUTED = STEPS
const HOT = STEPS - 1
const tone = (base: number, hot: number) => base + Math.round(clamp(hot) * (STEPS - 1))

/** Расстояние до края скруглённого прямоугольника: внутри меньше нуля. */
function box(x: number, y: number, cx: number, cy: number, w: number, h: number, r: number) {
  const dx = Math.abs(x - cx) - w / 2 + r
  const dy = Math.abs(y - cy) - h / 2 + r
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r
}

/** Возражения, боль: на сайте клиент молчит, а на звонке приходит отказ. */
export function silence(): Scene {
  const W = 1048
  const H = 738
  const CYCLE = 9000
  const STEP = 14
  const paint = layers(RAMP.map(css))
  const A = { x: 370, y: 259, w: 588, h: 340 }
  const B = { x: 706, y: 497, w: 496, h: 296 }
  /** Контур реплики одной линией: скруглённый прямоугольник с хвостиком снизу. */
  const outline = ({ x, y, w, h }: typeof A, radius: number, tail: number, side: number) => {
    const [l, t, right, low] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
    const path: number[][] = []
    const corner = (cx: number, cy: number, from: number) => {
      for (let k = 0; k <= 24; k++) path.push([cx + Math.cos(from + (k / 48) * Math.PI) * radius, cy + Math.sin(from + (k / 48) * Math.PI) * radius])
    }
    corner(l + radius, t + radius, Math.PI)
    corner(right - radius, t + radius, -Math.PI / 2)
    corner(right - radius, low - radius, 0)
    const foot = [[tail, low], [tail, low + 72], [tail + side * 72, low]]
    path.push(...(side > 0 ? foot.reverse() : foot))
    corner(l + radius, low - radius, Math.PI / 2)
    path.push(path[0])
    const long = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]))
    const total = long.reduce((sum, v) => sum + v, 0)
    const n = Math.round(total / STEP)
    let [i, before] = [0, 0]
    return Array.from({ length: n }, (_, k) => {
      const at = (k * total) / n
      while (at > before + long[i]) before += long[i++]
      const f = (at - before) / long[i]
      return { x: path[i][0] + (path[i + 1][0] - path[i][0]) * f, y: path[i][1] + (path[i + 1][1] - path[i][1]) * f }
    })
  }
  const inA = (x: number, y: number) => box(x, y, A.x, A.y, A.w, A.h, 92)
  const inB = (x: number, y: number) => box(x, y, B.x, B.y, B.w, B.h, 84)
  const ringA = outline(A, 92, 172, 1).map((p) => ({ ...p, b: Math.min(inB(p.x, p.y), 40) }))
  const ringB = outline(B, 84, 864, -1)
  const cells: { x: number; y: number; a: number; b: number }[] = []
  for (let y = 21; y < H; y += STEP) for (let x = 20; x < W; x += STEP) cells.push({ x, y, a: inA(x, y), b: inB(x, y) })
  const cross = (x: number, y: number) => {
    const u = Math.abs(x - B.x)
    const v = Math.abs(y - B.y)
    return Math.max(u, v) < 76 && Math.abs(u - v) < 17
  }
  return {
    w: W,
    h: H,
    reveal: 3600,
    draw: (ctx, t) => {
      const at = t % CYCLE
      const out = 1 - smooth((at - 8300) / 600)
      const first = smooth(at / 700) * out
      const reply = clamp((at - 2500) / 700)
      const mark = smooth((at - 3000) / 500)
      // Отказ раскрывается от хвостика и закрывает собой молчание.
      const wave = (x: number, y: number) => smooth(reply * 1.7 - Math.hypot(x - 850, y - 640) / 900)
      for (const c of cells) {
        const open = c.b < 20 ? wave(c.x, c.y) : 0
        if (c.a < -STEP * 0.8 && open < 1) {
          let big = 0
          for (let k = 0; k < 3; k++) {
            const d = Math.hypot(c.x - (A.x - 112 + k * 112), c.y - A.y)
            const beat = 0.5 + 0.5 * Math.sin(at / 260 - k * 0.9)
            big = Math.max(big, smooth((36 - d) / 10) * (0.6 + 0.4 * beat))
          }
          paint.add(big > 0.1 ? INK : MUTED, c.x, c.y, Math.max(2.1, big * 6.4) * first * (1 - open))
        }
        if (c.b < -STEP * 0.8 && open > 0) paint.add(HOT, c.x, c.y, Math.max(2.1, cross(c.x, c.y) ? mark * 6.8 : 0) * open * out)
      }
      for (const p of ringA) paint.add(INK, p.x, p.y, 5.4 * first * (p.b < 20 ? 1 - wave(p.x, p.y) : 1))
      for (const p of ringB) paint.add(HOT, p.x, p.y, 5.6 * wave(p.x, p.y) * out)
      paint.paint(ctx)
    },
  }
}

/** Возражения, процесс: разрозненные сомнения собираются в группы, самая большая краснеет. */
export function piles(): Scene {
  const W = 1048
  const H = 738
  const CYCLE = 10000
  const GAP = 17
  const GROUPS = [
    { x: 350, y: 372, n: 260 },
    { x: 768, y: 224, n: 120 },
    { x: 800, y: 560, n: 62 },
  ]
  const TURN = Math.PI * (3 - Math.sqrt(5))
  const rnd = seeded(31)
  const total = GROUPS.reduce((sum, g) => sum + g.n, 0)
  const COLS = 26
  const ROWS = Math.ceil(total / COLS)
  // Исходно сомнения лежат ровным полем, места перемешаны.
  const seats = Array.from({ length: total }, (_, i) => i)
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[seats[i], seats[j]] = [seats[j], seats[i]]
  }
  let next = 0
  const dots = GROUPS.flatMap((g, group) =>
    Array.from({ length: g.n }, (_, i) => {
      const seat = seats[next++]
      const a = i * TURN
      const d = GAP * 0.56 * Math.sqrt(i + 0.5)
      return {
        group,
        x0: 49 + (seat % COLS) * 38,
        y0: 63 + Math.floor(seat / COLS) * (612 / (ROWS - 1)),
        x1: g.x + Math.cos(a) * d * 1.18,
        y1: g.y + Math.sin(a) * d * 1.18,
        far: Math.sqrt(i / g.n),
        wait: rnd(),
      }
    }),
  )
  const paint = layers(RAMP.map(css))
  return {
    w: W,
    h: H,
    reveal: 5200,
    draw: (ctx, t) => {
      const at = t % CYCLE
      const show = smooth(at / 600)
      for (const d of dots) {
        const go = smooth((at - 1200 - d.wait * 900) / 1700) * (1 - smooth((at - 8300 - d.wait * 300) / 1300))
        const lead = d.group === 0 ? smooth((at - 4100 - d.far * 700) / 400) * go : 0
        // Собранная группа чуть дышит.
        const beat = 1 + 0.012 * Math.sin(t / 700 + d.group * 2) * go
        const g = GROUPS[d.group]
        const x = d.x0 + (g.x + (d.x1 - g.x) * beat - d.x0) * go
        const y = d.y0 + (g.y + (d.y1 - g.y) * beat - d.y0) * go
        const base = go > 0.5 && d.group === 1 ? INK : MUTED
        paint.add(tone(base, lead), x, y, (3.4 + go * 2.9) * (t < 600 ? show : 1))
      }
      paint.paint(ctx)
    },
  }
}

/** Whitepaper: три слоя памяти. Запрос проходит сверху вниз и собирает ответ из каждого. */
export function memory(): Scene {
  const W = 1060
  const H = 714
  const SX = 432
  const SY = 142
  const CX = W / 2
  const LEVEL = [176, 356, 536]
  const N = 30
  const CYCLE = 9000
  const at = (level: number, u: number, v: number) => ({ x: CX + ((u - v) * SX) / 2, y: LEVEL[level] + ((u + v) * SY) / 2 })
  const inside = (level: number, x: number, y: number) => Math.abs(x - CX) / SX + Math.abs(y - LEVEL[level]) / SY < 1.03
  /** Видно ли точку: верхние слои закрывают нижние. */
  const visible = (level: number, x: number, y: number) => {
    for (let k = 0; k < level; k++) if (inside(k, x, y) || inside(k, x, y - 14)) return false
    return true
  }
  type Spot = { x: number; y: number; r: number; base: number; level: number; heat: number; delay: number; wave: number }
  const spots: Spot[] = []
  const put = (level: number, x: number, y: number, r: number, base: number, heat = 0, delay = 0, wave = 0) => {
    if (visible(level, x, y)) spots.push({ x, y, r, base, level, heat, delay, wave })
  }

  // Эмоции и эпизоды: облака похожих воспоминаний.
  const CLOUDS = [
    { u: -0.42, v: -0.3, s: 0.24 },
    { u: 0.45, v: -0.42, s: 0.17 },
    { u: 0.12, v: 0.42, s: 0.27 },
    { u: -0.6, v: 0.56, s: 0.13 },
  ]
  // Факты и связи: узлы графа.
  const NODES = [
    [-0.62, -0.52], [0.02, -0.66], [0.62, -0.44], [-0.24, -0.04], [0.4, 0.12], [-0.68, 0.42], [0.02, 0.6], [0.66, 0.64],
  ]
  const EDGES = [[0, 1], [1, 2], [0, 3], [1, 3], [3, 4], [2, 4], [3, 5], [5, 6], [4, 6], [4, 7], [6, 7]]
  // Путь запроса по графу: несколько шагов подряд.
  const PATH = [3, 4, 7]
  const cell = (i: number) => -0.93 + (1.86 * i) / N
  const rnd = seeded(7)
  const lines = Array.from({ length: N + 1 }, () => 0.35 + rnd() * 0.6)
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= N; j++) {
      const u = cell(i)
      const v = cell(j)
      const top = at(0, u, v)
      const field = CLOUDS.map((c) => Math.exp(-((u - c.u) ** 2 + (v - c.v) ** 2) / (2 * c.s * c.s)))
      const near = Math.max(...field)
      put(0, top.x, top.y, 1.1 + near * 4.6, near > 0.35 ? INK : MUTED, field[2], 0.3 * (1 - field[2]), 1 + i * 0.35 + j * 0.2)
      const mid = at(1, u, v)
      put(1, mid.x, mid.y, 1.1, MUTED)
      // Записи таблицы: ровные строки разной длины.
      const low = at(2, u, v)
      const row = j % 3 === 1
      const text = row && u < -0.93 + 1.86 * lines[j] && i % 9 !== 7
      put(2, low.x, low.y, text ? 4.4 : 1.1, text ? INK : MUTED, text && j === 22 ? 1 : 0, (i / N) * 0.8)
    }
  }
  for (const [a, b] of EDGES) {
    const from = at(1, NODES[a][0], NODES[a][1])
    const to = at(1, NODES[b][0], NODES[b][1])
    const n = Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 11)
    const step = PATH.indexOf(a)
    const on = step >= 0 && PATH[step + 1] === b
    for (let k = 1; k < n; k++) put(1, from.x + ((to.x - from.x) * k) / n, from.y + ((to.y - from.y) * k) / n, 2.7, INK, on ? 1 : 0, step * 0.6 + (k / n) * 0.6)
  }
  NODES.forEach(([u, v], i) => {
    const c = at(1, u, v)
    const step = PATH.indexOf(i)
    // Узел: плоский диск в той же перспективе, точки в шахматном порядке.
    for (let row = -2; row <= 2; row++) {
      for (let col = -4; col <= 4; col++) {
        const [dx, dy] = [(col + (row % 2) / 2) * 8, row * 6]
        if ((dx / 29) ** 2 + (dy / 14) ** 2 <= 1) put(1, c.x + dx, c.y + dy, 3.7, INK, step >= 0 ? 1 : 0, Math.max(0, step) * 0.6)
      }
    }
  })
  // Края слоёв и их толщина спереди.
  for (let level = 0; level < 3; level++) {
    for (let k = 0; k < 66; k++) {
      const s = -1 + (2 * k) / 66
      for (const [u, v] of [[s, -1], [1, s], [-s, 1], [-1, -s]]) {
        const p = at(level, u, v)
        put(level, p.x, p.y, 2.5, INK)
        if (u === 1 || v === 1) put(level, p.x, p.y + 11, 1.9, MUTED)
      }
    }
  }
  // Нити запроса между слоями.
  const threads: { x: number; y: number; k: number; level: number }[] = []
  const drop = (level: number, x: number, from: number, to: number) => {
    const n = Math.round((to - from) / 12)
    for (let k = 1; k < n; k++) {
      const y = from + ((to - from) * k) / n
      if (visible(level + 1, x, y)) threads.push({ x, y, k: k / n, level })
    }
  }
  const last = at(1, NODES[7][0], NODES[7][1])
  const cloud = at(0, CLOUDS[2].u, CLOUDS[2].v)
  drop(-1, cloud.x, 18, cloud.y)
  drop(0, at(1, NODES[3][0], NODES[3][1]).x, LEVEL[0] + 60, at(1, NODES[3][0], NODES[3][1]).y)
  drop(1, last.x, last.y + 18, last.y + 150)

  const dots = pixelDots(W, RAMP)
  // Когда загорается каждый слой, миллисекунды от начала цикла.
  const WHEN = [900, 2500, 4700]
  return {
    w: W,
    h: H,
    reveal: 1600,
    fps: 40,
    draw: (ctx, t) => {
      const on = t / 1600
      const now = t % CYCLE
      const off = 1 - smooth((now - 7600) / 900)
      dots.start(ctx)
      for (const s of spots) {
        const grow = smooth(on * 2 - s.level * 0.3 - Math.abs(s.x - CX) / SX)
        const lit = s.heat ? smooth((now - WHEN[s.level] - s.delay * 900) / 350) * s.heat * off : 0
        const breath = s.wave ? 1 + 0.09 * Math.sin(t / 900 + s.wave) : 1
        dots.add(tone(s.base, lit * 1.25), s.x, s.y, s.r * breath * (1 + lit * 0.22) * grow)
      }
      for (const d of threads) {
        const run = (now - (WHEN[d.level + 1] - 700)) / 700
        const pass = smooth((run - d.k) * 4) * off
        dots.add(tone(MUTED, pass), d.x, d.y, (1.7 + pass * 1.9) * smooth(on * 2 - 1))
      }
      dots.paint(ctx)
    },
  }
}
