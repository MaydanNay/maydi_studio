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

/** Манифест: мозг в профиль. По извилинам бегут сигналы. */
export function brain(): Scene {
  const W = 1060
  const H = 714
  type P = [number, number]
  /** Кривая из кубических отрезков: начало и тройки «две опоры и конец». Точки идут с равным шагом. */
  const curve = (start: P, parts: [P, P, P][], step: number) => {
    const fine: P[] = [start]
    let from = start
    for (const [c1, c2, to] of parts) {
      for (let i = 1; i <= 400; i++) {
        const t = i / 400
        const u = 1 - t
        fine.push([0, 1].map((k) => u * u * u * from[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * to[k]) as P)
      }
      from = to
    }
    const out: P[] = [start]
    let walked = 0
    for (let i = 1; i < fine.length; i++) {
      walked += Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1])
      if (walked >= step) {
        out.push(fine[i])
        walked -= step
      }
    }
    return out
  }

  // Большие полушария: лоб слева, внизу спереди височная доля.
  const shell: [P, P, P][] = [
    [[198, 425], [170, 370], [188, 308]],
    [[180, 238], [228, 172], [300, 154]],
    [[342, 94], [440, 68], [526, 90]],
    [[602, 64], [712, 88], [756, 144]],
    [[832, 160], [886, 232], [870, 300]],
    [[902, 362], [866, 440], [794, 456]],
    [[752, 478], [702, 470], [660, 466]],
    [[620, 542], [500, 562], [420, 532]],
    [[360, 520], [328, 488], [346, 458]],
    [[318, 452], [288, 450], [262, 442]],
  ]
  const plain = curve([262, 442], shell, 1)
  // Край волнистый: маленькие бугры по всей длине.
  const edge = plain
    .filter((_, i) => i % 11 === 0)
    .map(([x, y], n, all): P => {
      const a = all[(n + all.length - 1) % all.length]
      const b = all[(n + 1) % all.length]
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const bump = 7 * Math.abs(Math.sin((n * 11 * Math.PI) / 72)) - 3
      return [x + ((b[1] - a[1]) / len) * bump, y - ((b[0] - a[0]) / len) * bump]
    })

  const FOLDS: [P, [P, P, P][]][] = [
    [[346, 456], [[[420, 420], [500, 402], [598, 372]], [[642, 358], [682, 340], [700, 308]]]],
    [[524, 92], [[[498, 150], [548, 182], [510, 232]], [[478, 274], [522, 312], [494, 378]]]],
    [[304, 162], [[[334, 200], [298, 240], [350, 262]], [[392, 280], [368, 320], [424, 332]]]],
    [[194, 312], [[[240, 298], [262, 342], [312, 330]], [[354, 322], [362, 372], [326, 408]]]],
    [[396, 104], [[[398, 150], [452, 150], [436, 206]], [[424, 242], [452, 264], [442, 300]]]],
    [[232, 226], [[[270, 214], [300, 250], [278, 286]]]],
    [[622, 86], [[[600, 136], [662, 152], [632, 206]], [[610, 250], [662, 268], [648, 316]]]],
    [[754, 150], [[[718, 180], [752, 222], [714, 246]], [[688, 268], [740, 304], [778, 290]]]],
    [[866, 302], [[[828, 290], [808, 330], [826, 362]], [[840, 392], [798, 400], [790, 432]]]],
    [[562, 150], [[[596, 182], [552, 226], [578, 262]], [[598, 292], [560, 306], [584, 336]]]],
    [[384, 496], [[[444, 474], [502, 502], [560, 468]], [[610, 440], [662, 446], [702, 418]]]],
    [[716, 388], [[[748, 362], [790, 386], [806, 350]]]],
    [[196, 376], [[[222, 388], [254, 370], [272, 398]]]],
  ]
  const folds = FOLDS.map(([start, parts]) => curve(start, parts, 12))

  // Мозжечок полосками и ствол.
  const little: P[][] = [
    curve([668, 476], [[[706, 484], [770, 478], [822, 462]], [[860, 492], [818, 552], [748, 556]], [[706, 558], [674, 528], [668, 476]]], 11),
    curve([684, 500], [[[724, 512], [784, 506], [834, 486]]], 11),
    curve([698, 524], [[[732, 536], [780, 532], [814, 516]]], 11),
    curve([612, 500], [[[640, 540], [642, 590], [668, 644]]], 11),
    curve([668, 520], [[[676, 560], [688, 596], [716, 634]]], 11),
    curve([668, 644], [[[682, 652], [704, 648], [716, 634]]], 11),
  ]

  // Бледная заливка внутри контура, с отступом от линий.
  const probe = document.createElement('canvas').getContext('2d')!
  const area = new Path2D()
  plain.forEach(([x, y], i) => (i ? area.lineTo(x, y) : area.moveTo(x, y)))
  area.closePath()
  const near = [...edge, ...folds.flat()]
  const fill: P[] = []
  for (let row = 0; row * 14 + 70 < 570; row++) {
    for (let x = 170 + (row % 2) * 8; x < 900; x += 16) {
      const y = 70 + row * 14
      if (probe.isPointInPath(area, x, y) && near.every(([a, b]) => Math.hypot(a - x, b - y) > 13)) fill.push([x, y])
    }
  }

  const paint = layers(PALETTE)
  return {
    w: W,
    h: H,
    reveal: 2000,
    draw: (ctx, t) => {
      const on = smooth(t / 900)
      // Волна от лба к затылку подсвечивает заливку.
      const wave = 100 + ((t % 5200) / 5200) * 900
      for (const [x, y] of fill) {
        const hit = clamp(1 - Math.abs(x - wave) / 90)
        paint.add(tone(MUTED, hit), x, y, (2.1 + hit * 1.6) * on)
      }
      edge.forEach(([x, y], i) => paint.add(INK, x, y, 5.2 * smooth((t - (i / edge.length) * 1200) / 300)))
      folds.forEach((fold, f) => {
        // Сигнал пробегает по извилине, у каждой свой ритм.
        const head = (((t / 1000) * (13 + (f % 4) * 2) + f * 17) % (fold.length + 34)) - 4
        fold.forEach(([x, y], i) => {
          const hit = i <= head ? clamp(1 - (head - i) / 9) : 0
          const ends = Math.min(1, (Math.min(i, fold.length - 1 - i) + 2) / 4)
          paint.add(tone(INK, hit), x, y, (4.6 * ends + hit * 2.4) * smooth((t - 500 - i * 26 - f * 40) / 300))
        })
      })
      for (const line of little) for (const [x, y] of line) paint.add(INK, x, y, 4.4 * smooth((t - 1200) / 500))
      paint.paint(ctx)
    },
  }
}
