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

/** Манифест: объёмный мозг в изометрии. Извилины — гладкие трубки со светом и обводкой. */
export function brain(): Scene {
  const W = 1060
  const H = 714
  const SCALE = 306
  type V = [number, number, number]
  /** Кусок трубки: точки подряд, их нормали и толщина. */
  type Tube = { at: V[]; normal: V[]; width: number; part: number }

  const rad = (deg: number) => (deg * Math.PI) / 180
  const unit = (v: V): V => {
    const len = Math.hypot(...v) || 1
    return [v[0] / len, v[1] / len, v[2] / len]
  }
  /**
   * Поверхность полушария. along: от лба (0°) к затылку (180°), around: от щели сверху (0°) вниз по боку.
   * x вперёд-назад (лоб слева), y вверх, z к зрителю.
   */
  const surface = (side: number, along: number, around: number): V => {
    const t = rad(along)
    const f = rad(around)
    const u = -Math.cos(t)
    const v = Math.sin(t) * Math.cos(f)
    const w = Math.max(0, Math.sin(t) * Math.sin(f))
    const x = 1.24 * u
    let y = v > 0 ? 0.74 * v * (1 - 0.08 * u * u) : 0.44 * v
    // Височная доля: свисает вниз сбоку, ближе к лбу.
    if (v < 0) y -= 0.26 * Math.exp(-((u + 0.18) ** 2) / 0.16) * smooth(w * 1.5) * smooth(-v * 2.4)
    return [x, y, side * (0.05 + 0.66 * Math.pow(w, 0.7) * (1 - 0.14 * u * u))]
  }
  const normalAt = (side: number, along: number, around: number): V => {
    const t = rad(along)
    const f = rad(around)
    return unit([-Math.cos(t) / 1.24, (Math.sin(t) * Math.cos(f)) / 0.66, (side * Math.sin(t) * Math.sin(f)) / 0.6])
  }

  const tubes: Tube[] = []
  /** Извилина по поверхности: идёт от лба к затылку и плавно виляет. */
  const gyrus = (side: number, around: number, from: number, to: number, swing: number, waves: number, phase: number, width: number) => {
    const at: V[] = []
    const normal: V[] = []
    const steps = Math.round((to - from) * 0.6)
    for (let i = 0; i <= steps; i++) {
      const along = from + ((to - from) * i) / steps
      const k = (i / steps) * Math.PI * 2 * waves + phase
      // Второй, частый изгиб делает складку живой, а не ровной синусоидой.
      const a = around + swing * (Math.sin(k) + 0.34 * Math.sin(k * 2.7 + phase))
      const b = along + swing * 0.45 * Math.cos(k)
      at.push(surface(side, b, a))
      normal.push(normalAt(side, b, a))
    }
    tubes.push({ at, normal, width, part: side > 0 ? 2 : 0 })
  }
  for (const side of [-1, 1]) {
    const o = side > 0 ? 0 : 1.9
    gyrus(side, 10, 12, 170, 5, 4, o, 60)
    gyrus(side, 30, 12, 98, 8, 2.2, o + 2.2, 62)
    gyrus(side, 30, 104, 172, 8, 1.6, o + 0.4, 62)
    gyrus(side, 51, 12, 76, 9, 1.7, o + 4.1, 62)
    gyrus(side, 51, 82, 170, 9, 2.1, o + 1.3, 62)
    gyrus(side, 72, 10, 130, 8, 2.6, o + 3.0, 62)
    gyrus(side, 74, 134, 172, 8, 0.9, o, 58)
    gyrus(side, 93, 14, 56, 7, 1.1, o + 1.1, 58)
    gyrus(side, 95, 62, 166, 8, 2.3, o + 5.2, 62)
    gyrus(side, 117, 24, 156, 7, 2.4, o + 2.7, 62)
    gyrus(side, 139, 38, 140, 6, 1.8, o + 0.8, 54)
  }
  // Мозжечок: тонкие ряды под затылком.
  for (let row = 0; row < 6; row++) {
    const v = 0.55 - row * 0.29
    const ring = Math.sqrt(1 - v * v)
    const at: V[] = []
    const normal: V[] = []
    for (let i = 0; i <= 90; i++) {
      const a = rad(-70 + (i / 90) * 250)
      const p: V = [0.76 + Math.cos(a) * ring * 0.42, -0.6 + v * 0.27, Math.sin(a) * ring * 0.56]
      at.push(p)
      normal.push(unit([Math.cos(a) * ring, v * 1.6, Math.sin(a) * ring]))
    }
    tubes.push({ at, normal, width: 21, part: 1 })
  }
  // Ствол: уходит вниз и чуть назад.
  const stem: Tube = { at: [], normal: [], width: 66, part: 1 }
  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    stem.at.push([0.16 + 0.22 * t + 0.06 * Math.sin(t * Math.PI), -0.42 - 0.66 * t, 0])
    stem.normal.push([0, 0.2, 1])
  }
  tubes.unshift(stem)

  const SPAN = 6
  // Тёмная подложка под извилинами: в просветах видны борозды.
  const shells = [-1, 1].map((side) => {
    const list: V[] = []
    for (let a = 4; a <= 176; a += 8) for (let f = 2; f <= 152; f += 10) list.push(surface(side, a, f).map((c) => c * 0.985) as V)
    return list
  })

  /** Контур по крайним точкам. */
  const hull = (points: [number, number][]) => {
    points.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    const half = (list: [number, number][]) => {
      const out: [number, number][] = []
      for (const p of list) {
        while (out.length > 1) {
          const [a, b] = out.slice(-2)
          if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break
          out.pop()
        }
        out.push(p)
      }
      out.pop()
      return out
    }
    return half(points).concat(half([...points].reverse()))
  }

  // Свет сверху слева спереди.
  const LIGHT = unit([-0.34, 0.62, 0.71])
  const SHADE: RGB = [106, 100, 95]
  const BRIGHT: RGB = [252, 250, 246]
  const TONES = 9
  const HEAT = 5
  const colors = Array.from({ length: HEAT }, (_, h) =>
    Array.from({ length: TONES }, (_, i) => {
      const k = i / (TONES - 1)
      const calm = mix(SHADE, BRIGHT, k)
      const hot = mix([120, 14, 8], [250, 66, 48], k)
      return css(mix(calm, hot, h / (HEAT - 1)))
    }),
  )

  return {
    w: W,
    h: H,
    reveal: 1500,
    fps: 30,
    // Заливок много, а сверхчёткость им не нужна.
    dpr: 1.5,
    draw: (ctx, t) => {
      const yaw = 0.5 + Math.sin(t / 2600) * 0.24
      const pitch = 0.52 + Math.sin(t / 4100) * 0.05
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      const turn = (p: V): V => {
        const x1 = p[0] * cy + p[2] * sy
        const z1 = p[2] * cy - p[0] * sy
        return [x1, p[1] * cp - z1 * sp, z1 * cp + p[1] * sp]
      }
      const screen = (p: V): [number, number] => [W / 2 - 6 + p[0] * SCALE, H / 2 - 4 - p[1] * SCALE]
      // Очаги активности гуляют по поверхности.
      const spots = [0, 1, 2].map((i): [number, number, number, number] => {
        const a = t / (1700 + i * 450) + i * 2.1
        return [Math.cos(a) * 0.95, 0.2 + Math.sin(a * 1.7 + i) * 0.45, Math.sin(a * 0.8 + i * 2) * 0.62, 0.55 + 0.45 * Math.sin(t / 620 + i * 2.4)]
      })
      const on = smooth(t / 1500)
      ctx.lineJoin = 'round'
      const trace = (points: [number, number][]) => {
        ctx.beginPath()
        points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      }

      // Извилина рисуется целиком: видимые отрезки от дальних к ближним. Тогда обводки не рвутся.
      const drawn = tubes
        .flatMap((tube) => {
          const runs: { tube: Tube; start: number; points: [number, number][]; normals: V[]; depth: number }[] = []
          let run: (typeof runs)[number] | null = null
          tube.at.forEach((p, i) => {
            const n = turn(tube.normal[i])
            // Отвёрнутое назад не видно.
            if (tube.part !== 1 && n[2] <= -0.24) {
              run = null
              return
            }
            const q = turn(p)
            if (!run) runs.push((run = { tube, start: i, points: [], normals: [], depth: 0 }))
            run.points.push(screen(q))
            run.normals.push(n)
            run.depth += q[2]
          })
          return runs.filter((r) => r.points.length > 1).map((r) => ({ ...r, depth: r.depth / r.points.length }))
        })
        .sort((a, b) => a.depth - b.depth)

      // Сначала дальнее полушарие, потом ствол и мозжечок, потом ближнее: так они не путаются.
      for (const part of [0, 1, 2]) {
        if (part !== 1) {
          trace(hull(shells[part ? 1 : 0].map((p) => screen(turn(p)))))
          ctx.closePath()
          ctx.fillStyle = '#3d3936'
          ctx.fill()
          ctx.lineWidth = 9 * on
          ctx.strokeStyle = '#161514'
          ctx.stroke()
        }
        for (const { tube, start, points, normals } of drawn) {
          if (tube.part !== part) continue
          const width = tube.width * on
          ctx.lineCap = 'round'
          trace(points)
          ctx.strokeStyle = '#161514'
          ctx.lineWidth = width + 9
          ctx.stroke()
          // Тон и накал меняются вдоль извилины, поэтому заливка идёт короткими отрезками.
          const parts = []
          for (let i = 0; i < points.length - 1; i += SPAN) {
            const mid = Math.min(points.length - 1, i + SPAN / 2)
            const n = normals[mid]
            const [x, y, z] = tube.at[start + mid]
            let hot = 0
            for (const [ax, ay, az, power] of spots) {
              const far = (x - ax) ** 2 + (y - ay) ** 2 + (z - az) ** 2
              if (far < 0.2) hot = Math.max(hot, (1 - far / 0.2) * power)
            }
            parts.push({
              line: points.slice(i, i + SPAN + 1),
              tone: clamp(0.06 + clamp(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) * 0.84),
              heat: Math.round(smooth(hot * 3.2) * (HEAT - 1)),
            })
          }
          // Основа, затем два слоя света сверху слева: сечение получается круглым.
          for (const [share, shift, up] of [[1, 0, -0.2], [0.66, 0.11, 0], [0.24, 0.19, 0.24]] as const) {
            ctx.lineWidth = width * share
            for (const piece of parts) {
              trace(piece.line.map(([px, py]): [number, number] => [px - width * shift, py - width * shift]))
              ctx.strokeStyle = colors[piece.heat][Math.round(clamp(piece.tone + up) * (TONES - 1))]
              ctx.stroke()
            }
          }
        }
      }
    },
  }
}
