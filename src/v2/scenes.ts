import artBurn from '../assets/art-burn.webp'
import artCreatives from '../assets/art-creatives.webp'
import artMoney from '../assets/art-money.webp'
import artHelix from '../assets/art-helix.webp'
import artNetwork from '../assets/art-network.webp'
import artPartners from '../assets/art-partners.webp'
import burnDots from '../assets/dots/burn.bin?url'
import networkDots from '../assets/dots/network.bin?url'
import links from '../assets/dots/network-links.json'
import partnersDots from '../assets/dots/partners.bin?url'
import { circle, clamp, css, layers, loadDots, mix, seeded, smooth, type RGB, type Scene } from './dots'

const RED: RGB = [220, 36, 24]
const wave = (v: number) => (1 + Math.sin(v)) / 2

/** Бюджет сгорает: красные точки отрываются от квадрата и улетают. */
async function burn(): Promise<Scene> {
  const { w, h, colors, dots } = await loadDots(burnDots)
  const paint = layers(colors.map(css))
  const cloud = dots.map((d) => {
    const x = d.x - 215
    const y = d.y - 470
    const far = Math.hypot(x, y) || 1
    const length = 70 + d.a * 90
    return { dx: ((x / far) * 0.75 + 0.35) * length, dy: ((y / far) * 0.75 - 0.2) * length, from: 0.1 + d.b * 0.8, turn: 9000 + d.a * 7000 }
  })
  return {
    w,
    h,
    draw: (ctx, t) => {
      const on = smooth(t / 1000)
      dots.forEach((d, i) => {
        if (d.group === 0) return paint.add(d.color, d.x, d.y, d.r)
        if (d.group === 2) return paint.add(d.color, d.x, d.y, d.r * (1 - 0.45 * on * wave(t / 700 - d.x / 45 + d.a * 2)))
        const c = cloud[i]
        const p = (c.from + t / c.turn) % 1
        const x = d.x + c.dx * (p - c.from)
        const y = d.y + c.dy * (p - c.from)
        const alive = Math.min(smooth(p / 0.1), smooth((1 - p) / 0.22), smooth((w - 6 - x) / 40), smooth((y - 6) / 40))
        paint.add(d.color, x, y, d.r * (1 - on + on * alive * 1.15))
      })
      paint.paint(ctx)
    },
  }
}

/** Поведение: по связям бегут точки, люди по очереди загораются. */
async function network(): Promise<Scene> {
  const { w, h, colors, dots } = await loadDots(networkDots)
  const STEPS = 6
  const NEXT = 1300
  const LIT = 3600
  const paint = layers(Array.from({ length: STEPS }, (_, s) => colors.map((c) => css(mix(c, RED, s / (STEPS - 1))))).flat())
  const people = new Map<number, { top: number; bottom: number }>()
  for (const d of dots) {
    if (d.group >= 100) continue
    const man = people.get(d.group) ?? { top: d.y, bottom: d.y }
    people.set(d.group, { top: Math.min(man.top, d.y), bottom: Math.max(man.bottom, d.y) })
  }
  const count = people.size
  // Загораются вразброс, а не подряд.
  const rnd = seeded(7)
  const order = Array.from({ length: count }, (_, i) => ({ i, at: rnd() })).sort((a, b) => a.at - b.at)
  const place = new Map(order.map((o, n) => [o.i, n]))
  const cycle = count * NEXT
  return {
    w,
    h,
    draw: (ctx, t) => {
      for (const red of [0, 1]) {
        ctx.fillStyle = red ? 'rgb(241 159 151)' : 'rgb(150 150 150)'
        ctx.beginPath()
        for (const [ax, ay, bx, by, n, isRed] of links) {
          if (isRed !== red) continue
          const step = Math.hypot(bx - ax, by - ay) / (n - 1)
          const shift = ((t * 0.014) / step + 0.5) % 1
          for (let i = 0; i < n; i++) {
            const at = i + shift
            const k = (at - 0.5) / (n - 1)
            circle(ctx, ax + (bx - ax) * k, ay + (by - ay) * k, 2.2 * Math.min(1, at * 2, (n - at) * 2))
          }
        }
        ctx.fill()
      }
      for (const d of dots) {
        let step = 0
        const man = people.get(d.group)
        if (man) {
          // Цвет поднимается снизу вверх.
          const late = ((man.bottom - d.y) / (man.bottom - man.top)) * 700
          const passed = (t - 600 - place.get(d.group)! * NEXT - late + cycle * 2) % cycle
          if (t > 600 + place.get(d.group)! * NEXT + late) {
            step = Math.round(Math.min(smooth(passed / 500), smooth((LIT - passed) / 900)) * (STEPS - 1))
          }
        }
        paint.add(step * colors.length + d.color, d.x, d.y, d.r)
      }
      paint.paint(ctx)
    },
  }
}

/** Партнёры: профили собираются из точек, потом от рукопожатия расходятся волны. */
async function partners(): Promise<Scene> {
  const { w, h, colors, dots } = await loadDots(partnersDots)
  const paint = layers(colors.map(css))
  const REVEAL = 2600
  const own = dots.map((d) => {
    const far = Math.hypot(d.x - w / 2, d.y - h * 0.86)
    return { far, side: d.group ? 1 : -1, late: clamp(1 - far / 760) * 900 + d.a * 500 }
  })
  return {
    w,
    h,
    reveal: REVEAL,
    draw: (ctx, t) => {
      const on = smooth((t - REVEAL) / 1500)
      dots.forEach((d, i) => {
        const o = own[i]
        const p = clamp((t - o.late) / 1200)
        const near = 1 - (1 - p) ** 3
        const breath = 1.08 - 0.2 * on * wave(o.far / 48 - (t - REVEAL) / 750)
        const x = d.x + o.side * (1 - near) * (50 + d.b * 130)
        const y = d.y + (1 - near) * (d.a - 0.5) * 90
        paint.add(d.color, x, y, d.r * near * breath)
      })
      paint.paint(ctx)
    },
  }
}

/** Движок Helixa: спираль вращается. Размеры сняты с картинки, начинаем с той же позы. */
function helix(): Scene {
  const W = 1158
  const H = 511
  const CENTER = 251
  const AMPLITUDE = 228
  const HALF_TURN = 256
  const FIRST_CROSS = 13
  const RED_FROM = 768
  const TURN_MS = 16000
  const DEPTHS = 14
  const SIDES = 3
  // Цвета по глубине: сзади, сбоку, спереди.
  const ink: RGB[] = [[158, 158, 158], [92, 92, 92], [17, 17, 17]]
  const red: RGB[] = [[241, 159, 151], [231, 97, 87], RED]
  const shade = (side: number, z: number) => {
    const at = (c: RGB[]) => (z < 0 ? mix(c[1], c[0], -z) : mix(c[1], c[2], z))
    return css(mix(at(ink), at(red), side / (SIDES - 1)))
  }
  const names = Array.from({ length: DEPTHS }, (_, d) =>
    Array.from({ length: SIDES }, (_, side) => shade(side, (d / (DEPTHS - 1)) * 2 - 1)),
  ).flat()
  const half = (DEPTHS / 2) * SIDES
  const back = layers(names.slice(0, half))
  const front = layers(names.slice(half))
  const rungColors = ['rgb(140 140 140)', 'rgb(187 146 141)', 'rgb(238 146 138)']

  const rnd = seeded(20)
  const sideOf = (x: number) => {
    const t = (x - RED_FROM) / 24
    return t < -0.5 ? 0 : t > 0.5 ? 2 : 1
  }
  const dots: { x: number; dx: number; dy: number; size: number; strand: number; side: number }[] = []
  for (const strand of [1, -1]) {
    for (let x = 19; x < W - 19; x += 2.5) {
      dots.push({ x, dx: (rnd() - 0.5) * 13, dy: (rnd() - 0.5) * 17, size: 0.8 + rnd() * 0.4, strand, side: sideOf(x + (rnd() - 0.5) * 18) })
    }
  }
  const rungs: { x: number; side: number }[] = []
  for (let x = 53; x < W - 20; x += 35.7) rungs.push({ x, side: sideOf(x) })

  return {
    w: W,
    h: H,
    draw: (ctx, t) => {
      const angle = (x: number) => (Math.PI * (x - FIRST_CROSS)) / HALF_TURN - (t / TURN_MS) * Math.PI * 2
      for (const d of dots) {
        const a = angle(d.x)
        const near = (d.strand * Math.cos(a) + 1) / 2
        const r = (3.4 + 6.4 * Math.min(1, near * 1.35)) * d.size
        const color = Math.round(near * (DEPTHS - 1)) * SIDES + d.side
        const y = CENTER + d.strand * AMPLITUDE * Math.sin(a) + d.dy
        if (color < half) back.add(color, d.x + d.dx, y, r)
        else front.add(color - half, d.x + d.dx, y, r)
      }
      back.paint(ctx)
      for (const g of rungs) {
        const reach = (AMPLITUDE - 14) * Math.sin(angle(g.x))
        ctx.fillStyle = rungColors[g.side]
        ctx.beginPath()
        for (let i = 0; i < 14; i++) circle(ctx, g.x, CENTER + reach * ((i / 13) * 2 - 1), 3.2)
        ctx.fill()
      }
      front.paint(ctx)
    },
  }
}

/** Макеты на проверке: слабые по очереди краснеют и рассыпаются, сильный остаётся. */
function creatives(): Scene {
  const W = 1048
  const H = 738
  const CARD_W = 296
  const CARD_H = 332
  const STEP = 12
  const WINNER = 4
  const CYCLE = 9000
  const ORDER = [0, 5, 2, 3, 1]
  const DARK: RGB = [17, 17, 17]
  const GREY: RGB = [178, 176, 172]
  // Шаги цвета от чёрного и серого к красному: заливок на кадр остаётся немного.
  const STEPS = 6
  const names = [DARK, GREY].flatMap((from) => Array.from({ length: STEPS }, (_, i) => css(mix(from, RED, i / (STEPS - 1)))))
  const paint = layers(names)
  const rnd = seeded(20)

  type Ink = { x: number; y: number; r: number; card: number; base: 0 | 1; red: boolean; a: number; b: number }
  const dots: Ink[] = []
  for (let card = 0; card < 6; card++) {
    const left = 24 + (card % 3) * (CARD_W + 56)
    const top = 22 + Math.floor(card / 3) * (CARD_H + 34)
    const add = (x: number, y: number, r: number, base: 0 | 1, red = false) =>
      dots.push({ x: left + x, y: top + y, r, card, base, red, a: rnd(), b: rnd() })
    const area = (x0: number, y0: number, x1: number, y1: number, fn: (x: number, y: number) => void) => {
      for (let y = y0; y <= y1; y += STEP) for (let x = x0; x <= x1; x += STEP) fn(x, y)
    }
    // Рамка.
    for (let x = 0; x <= CARD_W - 8; x += STEP) for (const y of [0, CARD_H - 8]) add(x, y, 2.6, 1)
    for (let y = STEP; y < CARD_H - 8; y += STEP) for (const x of [0, CARD_W - 8]) add(x, y, 2.6, 1)
    // Картинка макета: у каждого своя.
    area(24, 24, 264, 180, (x, y) => {
      const u = (x - 24) / 240
      const v = (y - 24) / 156
      const shape = [
        Math.hypot((u - 0.5) * 1.5, v - 0.5) < 0.34,
        v > 1 - 1.5 * Math.min(u, 1 - u),
        Math.abs(u - v) < 0.2,
        Math.floor(u * 5) % 2 === 0 && v > 0.55 - u * 0.4,
        Math.hypot((u - 0.5) * 1.5, v - 0.38) < 0.22 || (v > 0.68 && Math.abs(u - 0.5) * 1.5 < 0.5 - (1 - v) * 0.5),
        Math.hypot((u - 0.3) * 1.5, v - 0.4) < 0.24 || Math.hypot((u - 0.7) * 1.5, v - 0.65) < 0.2,
      ][card]
      add(x, y, shape ? 5 : 1.8, shape ? 0 : 1)
    })
    // Две строки текста и кнопка.
    area(24, 212, 216 + (card % 2) * 36, 212, (x, y) => add(x, y, 4.4, 0))
    area(24, 236, 168 + (card % 3) * 24, 236, (x, y) => add(x, y, 3.4, 1))
    area(24, 272, 132, 296, (x, y) => add(x, y, 5, card === WINNER ? 0 : 1, card === WINNER))
  }
  // Галочка у сильного макета.
  const winX = 24 + (WINNER % 3) * (CARD_W + 56)
  const winY = 22 + Math.floor(WINNER / 3) * (CARD_H + 34)
  const tick: [number, number][] = []
  for (let i = 0; i <= 3; i++) tick.push([196 + i * 11, 276 + i * 11])
  for (let i = 1; i <= 6; i++) tick.push([229 + i * 8, 309 - i * 11])

  return {
    w: W,
    h: H,
    reveal: 900,
    draw: (ctx, t) => {
      const at = t % CYCLE
      // В конце цикла рассыпавшиеся макеты собираются обратно.
      const back = smooth((at - 7600) / 1200)
      const won = smooth((at - 5600) / 500) * (1 - back)
      for (const d of dots) {
        const turn = ORDER.indexOf(d.card)
        if (turn < 0) {
          paint.add(d.red ? STEPS - 1 : d.base * STEPS, d.x, d.y, d.r)
          continue
        }
        const start = 1200 + turn * 850
        const hot = smooth((at - start + 250) / 350) * (1 - back)
        const gone = smooth((at - start - 200 - d.b * 700) / 1100) * (1 - back)
        const x = d.x + gone * (30 + d.a * 120)
        const y = d.y - gone * gone * (40 + d.b * 150)
        const fade = Math.min(1, smooth((W - 4 - x) / 30), smooth((y - 4) / 30))
        // Рамка остаётся бледным следом, чтобы место макета читалось.
        const stays = d.base === 1 && d.r < 3
        const color = d.base * STEPS + Math.round(hot * (1 - (stays ? gone : 0)) * (STEPS - 1))
        if (stays) paint.add(color, d.x, d.y, d.r * (1 - 0.35 * gone))
        else paint.add(color, x, y, d.r * (1 - gone * 0.85) * (gone > 0.96 ? 0 : 1) * fade)
      }
      for (const [x, y] of tick) paint.add(STEPS - 1, winX + x, winY + y, 6.5 * won)
      paint.paint(ctx)
    },
  }
}

/** Деньги с клиентов: от каждого летит монета с ₸, столбики партнёра растут. */
function money(): Scene {
  const W = 1200
  const H = 725
  const STEP = 11
  const EACH = 400
  const FLY = 950
  const CYCLE = 9600
  const HEIGHTS = [2, 3, 4, 5]
  const DARK: RGB = [17, 17, 17]
  const paint = layers([css(DARK), css(RED), '#fff', css(mix(DARK, [255, 255, 255], 0.55))])
  const [INK, HOT, WHITE, SOFT] = [0, 1, 2, 3]

  // Клиенты: голова и плечи из точек.
  const clients = [86, 266, 446, 626].map((y, i) => ({ x: i % 2 ? 170 : 92, y }))
  const person: [number, number][] = []
  for (let y = -66; y <= 66; y += STEP) {
    for (let x = -66; x <= 66; x += STEP) {
      const head = Math.hypot(x, y + 32) <= 30
      const body = y >= 6 && y <= 66 && (x / 62) ** 2 + ((y - 66) / 62) ** 2 <= 1
      if (head || body) person.push([x, y])
    }
  }
  // Знак ₸.
  const sign: [number, number][] = []
  const bar = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y += 14) for (let x = x0; x <= x1; x += 14) sign.push([x, y])
  }
  bar(-112, -126, 112, -98)
  bar(-112, -56, 112, -28)
  bar(-14, -14, 14, 126)

  // Монеты ложатся по кругу в четыре столбика, пока не наберётся высота каждого.
  const coins: { col: number; row: number; from: number }[] = []
  for (let row = 0; row < Math.max(...HEIGHTS); row++) {
    HEIGHTS.forEach((h, col) => {
      if (row < h) coins.push({ col, row, from: coins.length % clients.length })
    })
  }

  // Круглая монета в полёте: кольца точек, чтобы край был ровным.
  const round = (color: number, cx: number, cy: number, radius: number) => {
    paint.add(color, cx, cy, 5)
    for (let ring = 1; ring <= 4; ring++) {
      const d = (radius * ring) / 4
      for (let i = 0; i < ring * 8; i++) {
        const angle = (i / (ring * 8)) * Math.PI * 2
        paint.add(color, cx + Math.cos(angle) * d, cy + Math.sin(angle) * d, 5)
      }
    }
  }
  // Монета в столбике: видна сбоку, три ряда точек.
  const flat = (color: number, cx: number, cy: number, r: number) => {
    for (const [dy, half] of [[-9, 56], [0, 64], [9, 56]]) {
      for (let x = -half; x <= half; x += 8) paint.add(color, cx + x, cy + dy, r)
    }
  }

  return {
    w: W,
    h: H,
    reveal: 900,
    draw: (ctx, t) => {
      const at = t % CYCLE
      // В конце цикла столбики растворяются, и всё начинается заново.
      const out = smooth((at - 8700) / 800)
      let paid = 0
      const busy = clients.map(() => 0)
      for (let i = 0; i < coins.length; i++) {
        const c = coins[i]
        const p = smooth((at - 500 - i * EACH) / FLY)
        const x1 = 610 + c.col * 166
        const y1 = 682 - c.row * 46
        if (at > 500 + i * EACH) busy[c.from] = Math.max(busy[c.from], 1 - smooth((at - 500 - i * EACH) / 500))
        if (p <= 0) continue
        if (p >= 1) {
          paid++
          const fresh = 1 - smooth((at - 500 - i * EACH - FLY) / 500)
          flat(fresh > 0.5 ? HOT : INK, x1, y1, 4.8 * (1 - out))
          continue
        }
        const from = clients[c.from]
        const x = from.x + 60 + (x1 - from.x - 60) * p
        const y = from.y + (y1 - from.y) * p - Math.sin(Math.PI * p) * 150
        if (p > 0.82) flat(HOT, x, y, 4.8)
        else {
          round(HOT, x, y, 34)
          for (const [sx, sy] of sign) paint.add(WHITE, x + sx * 0.19, y + sy * 0.19, 2.4)
        }
      }
      clients.forEach((c, i) => {
        const hot = busy[i] > 0.4
        for (const [x, y] of person) paint.add(hot ? HOT : INK, c.x + x * 0.95, c.y + y * 0.95, 4.6 + busy[i])
      })
      // Большой ₸ над столбиками наливается красным по мере оплат.
      const share = (paid / coins.length) * (1 - out)
      for (const [x, y] of sign) {
        const on = (y + 126) / 252 >= 1 - share
        paint.add(on ? HOT : SOFT, 859 + x, 176 + y, on ? 6.6 : 3)
      }
      paint.paint(ctx)
    },
  }
}

export const SCENES: Record<string, () => Scene | Promise<Scene>> = {
  [artMoney]: money,
  [artCreatives]: creatives,
  [artBurn]: burn,
  [artHelix]: helix,
  [artNetwork]: network,
  [artPartners]: partners,
}
