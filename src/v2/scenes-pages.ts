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
        // Лучшая версия на переезде чуть выдвигается вперёд.
        const bulge = Math.sin(sort * Math.PI) * (best ? -18 : 10)
        const y = 40 + (i + (PLACE[i] - i) * sort) * ROW + bulge
        // Миниатюра макета.
        grid(30, y, 150, y + 108, 12, (x, py) => {
          const u = (x - 30) / 120
          const v = (py - y) / 108
          const shape = [
            Math.hypot(u - 0.5, v - 0.5) < 0.3,
            v > 1 - 1.5 * Math.min(u, 1 - u),
            Math.abs(u - v) < 0.22,
            Math.floor(u * 5) % 2 === 0 && v > 0.55 - u * 0.4,
          ][i]
          const edge = u < 0.01 || u > 0.99 || v < 0.01 || v > 0.99
          paint.add(tone(shape ? INK : MUTED, hot), x, py, shape ? 5 : edge ? 2.6 : 1.6)
        })
        // Полоса балла: пустая дорожка и заполнение.
        const grow = smooth((at - 300 - i * 250) / 1800) * (1 - reset)
        const end = 200 + score * 720 * grow
        grid(200, y + 36, 920, y + 72, 12, (x, py) => {
          if (x <= end) {
            const head = clamp(1 - (end - x) / 90)
            paint.add(tone(best ? INK : MUTED, hot), x, py, 4.6 + head * 1.2)
          } else paint.add(MUTED, x, py, 1.5)
        })
      })
      // Галочка у победителя.
      const top = 40 + 54
      line(962, top, 984, top + 22, 8, (x, y) => paint.add(HOT, x, y, 6.5 * win))
      line(984, top + 22, 1028, top - 26, 8, (x, y) => paint.add(HOT, x, y, 6.5 * win))
      paint.paint(ctx)
    },
  }
}

/** Прожарка: трафик идёт по воронке и утекает через три дыры. */
export function funnel(): Scene {
  const W = 1048
  const H = 738
  const CX = 524
  const TOP = 90
  const NECK = 560
  const half = (y: number) => (y >= NECK ? 62 : 62 + 338 * (1 - (y - TOP) / (NECK - TOP)) ** 1.15)
  const HOLES = [
    { y: 215, side: -1 },
    { y: 335, side: 1 },
    { y: 455, side: -1 },
  ]
  const GAP = 34
  const wall: { x: number; y: number }[] = []
  for (const side of [-1, 1]) {
    for (let y = TOP; y <= 640; y += 9) {
      if (HOLES.some((h) => h.side === side && Math.abs(y - h.y) < GAP)) continue
      wall.push({ x: CX + side * half(y), y }, { x: CX + side * (half(y) + 13), y })
    }
  }
  const rnd = seeded(31)
  const drops = Array.from({ length: 260 }, (_, i) => {
    // Из каждых десяти: по две в каждую дыру, четыре доходят.
    const k = i % 10
    return { hole: k < 6 ? Math.floor(k / 2) : -1, u: rnd() * 1.7 - 0.85, phase: rnd(), a: rnd(), b: rnd() }
  })
  const LIFE = 5200
  const paint = layers(PALETTE)
  return {
    w: W,
    h: H,
    reveal: 1200,
    draw: (ctx, t) => {
      const on = smooth(t / 1200)
      for (const d of wall) paint.add(INK, d.x, d.y, 3.6 * on)
      // Края дыр мигают красным.
      HOLES.forEach((h, i) => {
        const pulse = 0.6 + 0.4 * Math.sin(t / 420 - i * 2)
        for (const dy of [-GAP, GAP]) {
          const x = CX + h.side * (half(h.y + dy) + 6)
          paint.add(HOT, x, h.y + dy, (7 + 3 * pulse) * on)
        }
      })
      for (const d of drops) {
        const p = (d.phase + t / LIFE) % 1
        let y = 20 + p * 700
        let x = CX + d.u * (half(Math.max(TOP, y)) - 22)
        let hot = 0
        let size = 5 + d.a * 2.5
        const hole = d.hole >= 0 ? HOLES[d.hole] : null
        if (hole && y > hole.y - 90) {
          // Капля уходит к дыре и вылетает наружу.
          const near = smooth((y - (hole.y - 90)) / 90)
          const edge = CX + hole.side * (half(hole.y) - 10)
          x += (edge - x) * near
          const out = clamp((y - hole.y) / 230)
          if (out > 0) {
            x = edge + hole.side * out * (90 + d.a * 120)
            y = hole.y + out * out * (150 + d.b * 120)
            size *= 1 - out
          }
          hot = near
          if (p * 700 + 20 > hole.y + 230) size = 0
        }
        paint.add(tone(MUTED, hot), x, y, size * smooth(p / 0.06) * smooth((1 - p) / 0.05) * on)
      }
      // Что дошло: мало.
      grid(CX - 48, 668, CX + 48, 716, 16, (x, y) => paint.add(INK, x, y, 5.5 * on))
      paint.paint(ctx)
    },
  }
}

/** Кастдев, боль: продукт собирают по блокам, а проверка приходит в самом конце и находит слабые. */
export function build(): Scene {
  const W = 1048
  const H = 738
  const CYCLE = 10000
  const BW = 150
  const BH = 92
  const ROWS = [5, 4, 3, 2]
  const BAD = new Set([1, 6, 10, 12])
  const blocks = ROWS.flatMap((n, row) =>
    Array.from({ length: n }, (_, i) => ({ x: 524 - (n * (BW + 14)) / 2 + i * (BW + 14), y: 610 - row * (BH + 14) })),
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
      const ly = 430 - Math.sin(lensAt * Math.PI * 2) * 140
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
      line(60, 718, 988, 718, 14, (x, y) => paint.add(MUTED, x, y, 3))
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
    { x: 150, y: 150 },
    { x: 898, y: 150 },
    { x: 110, y: 420 },
    { x: 938, y: 420 },
    { x: 270, y: 640 },
    { x: 778, y: 640 },
  ]
  const OBJECT = new Set([1, 4])
  const CX = 524
  const CY = 344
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
      arc(CX, CY - 26, 36, Math.PI, Math.PI * 2.35, 12, (x, y) => paint.add(HOT, x, y, 7.5))
      line(CX + 17, CY + 4, CX, CY + 24, 12, (x, y) => paint.add(HOT, x, y, 7.5))
      paint.add(HOT, CX, CY + 36, 7.5)
      paint.add(HOT, CX, CY + 62, 10)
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
        const bx = p.x + side * 108
        const by = p.y - 72
        for (const [dy, len] of [[-16, 84], [6, 108], [28, 62]] as const) {
          const shown = len * smooth((at - start - 1400 - (dy + 16) * 12) / 500)
          line(bx - 46, by + dy, bx - 46 + Math.max(1, shown), by + dy, 11, (x, y) => paint.add(tone(no ? INK : MUTED, no ? 1 : 0), x, y, 4.6 * say))
        }
      })
      paint.paint(ctx)
    },
  }
}

/** Манифест: отпечаток. Поведение у каждого своё, по нему идёт луч. */
export function print(): Scene {
  const W = 1060
  const H = 714
  const CX = 530
  const CY = 368
  const rnd = seeded(5)
  const dots: { x: number; y: number; ring: number; a: number }[] = []
  for (let ring = 1; ring <= 17; ring++) {
    const rx = ring * 17
    const ry = ring * 20.5
    const n = Math.round((Math.PI * (rx + ry)) / 11.5)
    // Разрывы линий, как у настоящего отпечатка.
    const cuts = Array.from({ length: ring < 4 ? 1 : 3 }, () => ({ at: rnd() * Math.PI * 2, len: 0.08 + rnd() * 0.2 }))
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      if (cuts.some((c) => Math.abs(Math.atan2(Math.sin(a - c.at), Math.cos(a - c.at))) < c.len)) continue
      const warp = 1 + 0.06 * Math.sin(a * 3 + ring * 0.55) + 0.035 * Math.sin(a * 5 - ring * 0.8)
      const x = CX + Math.cos(a) * rx * warp + Math.sin(ring * 0.5) * 9
      const y = CY + Math.sin(a) * ry * warp + Math.max(0, Math.sin(a)) ** 3 * ring * 2.2 - (17 - ring) * 2.4
      // Низ внешних колец обрезан: палец, а не мишень.
      if (y > 690 || y < 14) continue
      dots.push({ x, y, ring, a: rnd() })
    }
  }
  const paint = layers(PALETTE)
  return {
    w: W,
    h: H,
    reveal: 1800,
    draw: (ctx, t) => {
      const scan = -80 + ((t % 6000) / 6000) * 880
      for (const d of dots) {
        const on = smooth((t - d.ring * 70) / 600)
        const hit = clamp(1 - Math.abs(d.y - scan) / 62)
        const base = d.ring % 2 ? INK : MUTED
        const size = (d.ring % 2 ? 4.9 : 4.3) * (0.9 + 0.1 * Math.sin(t / 900 + d.a * 6.3))
        paint.add(tone(base, smooth(hit * 1.6)), d.x, d.y, (size + hit * 1.6) * on)
      }
      // Сам луч.
      const beam = smooth((scan - 10) / 60) * smooth((704 - scan) / 60)
      line(140, scan, 920, scan, 13, (x, y) => paint.add(HOT, x, y, 2.4 * beam * smooth((x - 130) / 160) * smooth((930 - x) / 160)))
      paint.paint(ctx)
    },
  }
}
