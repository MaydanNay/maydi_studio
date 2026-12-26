import { clamp, mix, seeded, smooth, type RGB, type Scene } from './dots'

/**
 * Толпа идёт слева направо. Каждый кадр силуэты людей рисуются на маленькой маске,
 * где один пиксель это одна точка сетки, а на экран попадают уже точки.
 * Стоп-кадр этой же сцены лежит в assets/crowd-walk.webp: он виден без анимации.
 */
const W = 1450
const H = 630
const PAPER: RGB = [243, 242, 239]
const INK: RGB = [17, 17, 17]
const RED: RGB = [217, 65, 31]
const FADES = 5
const BLENDS = 6

type Point = [number, number]
type Look = {
  height: number
  wide: number
  /** Брюки, пальто до колен или платье. */
  wear: 'suit' | 'coat' | 'dress'
  hair: 'short' | 'bun' | 'long' | 'hat'
  bag: 'none' | 'pack' | 'tote'
  phone: boolean
}
type Walker = Look & { at: number; phase: number }

// Походка по десятым долям цикла: 0 это касание пяткой. Углы в градусах.
const HIP = [28, 24, 15, 6, -3, -11, -7, 9, 24, 30]
const KNEE = [4, 14, 12, 7, 6, 14, 38, 60, 46, 14]
const FOOT = [18, 2, 0, 0, -8, -30, -58, -42, -8, 14]

const sample = (table: number[], g: number) => {
  const at = (((g % 1) + 1) % 1) * table.length
  const i = Math.floor(at)
  const k = at - i
  const k2 = k * k * (3 - 2 * k)
  return ((table[i] + (table[(i + 1) % table.length] - table[i]) * k2) * Math.PI) / 180
}

const THIGH = 0.245
const SHIN = 0.235
const SHOE = 0.095

/** Точки ноги от таза в долях роста, ось y вниз. */
function leg(g: number) {
  const hip = sample(HIP, g)
  const shin = hip - sample(KNEE, g)
  const foot = sample(FOOT, g)
  const knee: Point = [Math.sin(hip) * THIGH, Math.cos(hip) * THIGH]
  const ankle: Point = [knee[0] + Math.sin(shin) * SHIN, knee[1] + Math.cos(shin) * SHIN]
  const heel: Point = [ankle[0] - 0.02 * Math.cos(foot), ankle[1] + 0.035 + 0.02 * Math.sin(foot)]
  const toe: Point = [heel[0] + SHOE * Math.cos(foot), heel[1] - SHOE * Math.sin(foot)]
  return { knee, ankle, heel, toe }
}

// Путь за цикл в долях роста: стопа на земле не должна скользить.
const STRIDE = (leg(0.08).ankle[0] - leg(0.48).ankle[0]) / 0.4

/** Сужающаяся часть тела: круги на концах и трапеция между ними. */
function limb(ctx: CanvasRenderingContext2D, a: Point, b: Point, ra: number, rb: number) {
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0])
  ctx.beginPath()
  ctx.arc(a[0], a[1], ra, turn + Math.PI / 2, turn - Math.PI / 2)
  ctx.arc(b[0], b[1], rb, turn - Math.PI / 2, turn + Math.PI / 2)
  ctx.closePath()
  ctx.fill()
}

function blob(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, turn = 0) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2)
  ctx.fill()
}

/** Человек в долях роста, таз в начале координат. Прозрачность задаёт размер точек. */
function person(ctx: CanvasRenderingContext2D, p: Look, g: number) {
  const near = leg(g)
  const far = leg(g + 0.5)
  const k = p.wide
  const drop = Math.max(near.heel[1], near.toe[1], far.heel[1], far.toe[1]) + 0.012
  ctx.translate(0, -drop)

  const drawLeg = (l: ReturnType<typeof leg>, tone: number) => {
    const bare = p.wear === 'dress' ? 0.72 : 1
    ctx.globalAlpha = tone
    limb(ctx, [0, 0], l.knee, 0.062 * k, 0.04 * k * bare)
    limb(ctx, l.knee, l.ankle, 0.04 * k * bare, 0.024 * bare)
    limb(ctx, l.heel, l.toe, 0.02, 0.013)
    limb(ctx, l.ankle, l.heel, 0.024, 0.02)
  }
  const swing = (at: number) => Math.cos(at * Math.PI * 2)
  const arm = (at: number, tone: number, phone = false) => {
    const upper = phone ? 0.35 : -0.42 * swing(at) - 0.03
    const fore = phone ? 2.25 : upper + 0.32 + 0.16 * Math.max(0, -swing(at))
    const shoulder: Point = [0.012, -0.285]
    const elbow: Point = [shoulder[0] + Math.sin(upper) * 0.165, shoulder[1] + Math.cos(upper) * 0.165]
    const hand: Point = [elbow[0] + Math.sin(fore) * 0.15, elbow[1] + Math.cos(fore) * 0.15]
    ctx.globalAlpha = tone
    limb(ctx, shoulder, elbow, 0.038 * k, 0.029 * k)
    limb(ctx, elbow, hand, 0.028 * k, 0.019)
    blob(ctx, hand[0], hand[1], 0.02, 0.022)
    if (p.bag === 'tote' && !phone) {
      limb(ctx, hand, [hand[0], hand[1] + 0.05], 0.007, 0.007)
      ctx.fillRect(hand[0] - 0.062, hand[1] + 0.045, 0.125, 0.115)
    }
  }

  arm(g + 0.5, 0.55)
  drawLeg(far, 0.58)
  drawLeg(near, 0.95)

  // Полы пальто и платья идут за коленями.
  if (p.wear !== 'suit') {
    const hem = p.wear === 'coat' ? 0.27 : 0.2
    const front = Math.max(near.knee[0], far.knee[0]) + 0.05
    const back = Math.min(near.knee[0], far.knee[0]) - 0.055
    ctx.globalAlpha = 0.86
    ctx.beginPath()
    ctx.moveTo(0.068 * k, -0.08)
    ctx.quadraticCurveTo(0.09 * k, 0.05, front, hem)
    ctx.lineTo(back, hem + 0.012)
    ctx.quadraticCurveTo(-0.095 * k, 0.05, -0.07 * k, -0.08)
    ctx.closePath()
    ctx.fill()
  }

  // Туловище с лёгким наклоном вперёд.
  ctx.globalAlpha = 0.86
  const waist = p.wear === 'dress' ? 0.05 : 0.064
  ctx.beginPath()
  ctx.moveTo(-0.07 * k, 0.045)
  ctx.bezierCurveTo(-0.072 * k, -0.06, -waist * k - 0.018, -0.16, -0.062 * k, -0.27)
  ctx.bezierCurveTo(-0.05 * k, -0.325, -0.01, -0.338, 0.022, -0.334)
  ctx.bezierCurveTo(0.066 * k, -0.322, 0.082 * k, -0.25, 0.078 * k, -0.2)
  ctx.bezierCurveTo(waist * k + 0.004, -0.11, 0.07 * k, -0.04, 0.068 * k, 0.045)
  ctx.closePath()
  ctx.fill()

  if (p.bag === 'pack') {
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.roundRect(-0.15 * k, -0.305, 0.1, 0.225, 0.035)
    ctx.fill()
  }

  ctx.globalAlpha = 1
  limb(ctx, [0.014, -0.32], [0.028, -0.375], 0.03, 0.027)
  blob(ctx, 0.036, -0.43, 0.046, 0.058, 0.12)
  // Нос и подбородок, иначе голова читается кругом.
  blob(ctx, 0.083, -0.424, 0.011, 0.013)
  blob(ctx, 0.058, -0.388, 0.024, 0.016)
  if (p.hair !== 'hat') blob(ctx, 0.022, -0.448, 0.054, 0.05)
  if (p.hair === 'bun') blob(ctx, -0.036, -0.482, 0.027, 0.027)
  if (p.hair === 'long') {
    const sway = 0.008 * swing(g * 2)
    limb(ctx, [0, -0.44], [-0.034 + sway, -0.315], 0.044, 0.026)
  }
  if (p.hair === 'hat') {
    blob(ctx, 0.03, -0.476, 0.054, 0.034)
    limb(ctx, [0.03, -0.466], [0.108, -0.458], 0.011, 0.008)
  }
  arm(g, 1, p.phone)
}

const LOOKS: Omit<Look, 'height'>[] = [
  { wide: 1, wear: 'suit', hair: 'short', bag: 'none', phone: false },
  { wide: 0.96, wear: 'coat', hair: 'long', bag: 'tote', phone: false },
  { wide: 1.12, wear: 'suit', hair: 'hat', bag: 'pack', phone: false },
  { wide: 0.9, wear: 'dress', hair: 'bun', bag: 'none', phone: true },
  { wide: 1.14, wear: 'coat', hair: 'short', bag: 'none', phone: false },
  { wide: 0.94, wear: 'suit', hair: 'long', bag: 'pack', phone: false },
  { wide: 1.02, wear: 'suit', hair: 'short', bag: 'tote', phone: false },
  { wide: 0.92, wear: 'dress', hair: 'long', bag: 'tote', phone: false },
]

type Plan = {
  step: number
  dot: number
  /** Насколько план бледнее переднего. */
  pale: number
  ground: number
  height: number
  people: number
  gap: number
  shift: number
}

// Два шага за 3,4 секунды: спокойнее, чем в жизни.
const CYCLE = 3400

const PLANS: Plan[] = [
  { step: 6, dot: 2.6, pale: 0.72, ground: 268, height: 236, people: 17, gap: 103, shift: 3 },
  { step: 8, dot: 3.6, pale: 0.42, ground: 415, height: 360, people: 11, gap: 166, shift: 6 },
  { step: 10, dot: 4.9, pale: 0, ground: 626, height: 562, people: 7, gap: 276, shift: 0 },
]

type Screen = { width: number; height: number; scale: number; image: ImageData; stamp: (r: number, fx: number, fy: number) => Stamp }
type Stamp = { side: number; from: number; alpha: Float32Array }

// Доли пикселя, на которые может быть сдвинут отпечаток: без них сетка точек рябит.
const PHASES = 4

/**
 * Готовые отпечатки точек. Тысячи точек на кадр дешевле ставить прямо в пиксели,
 * чем рисовать кругами: на слабом телефоне это главный расход.
 */
function screen(ctx: CanvasRenderingContext2D): Screen {
  const { width, height } = ctx.canvas
  const stamps = new Map<number, Stamp>()
  const stamp = (r: number, fx: number, fy: number) => {
    const size = Math.max(1, Math.round(r * 5))
    const key = (size * PHASES + fx) * PHASES + fy
    const known = stamps.get(key)
    if (known) return known
    const radius = size / 5
    const from = -Math.ceil(radius)
    const side = -from * 2 + 2
    const alpha = new Float32Array(side * side)
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const far = Math.hypot(x + from + 0.5 - fx / PHASES, y + from + 0.5 - fy / PHASES)
        alpha[y * side + x] = clamp(radius + 0.5 - far) * Math.min(1, radius * 2)
      }
    }
    const made = { side, from, alpha }
    stamps.set(key, made)
    return made
  }
  return { width, height, scale: width / W, image: ctx.createImageData(width, height), stamp }
}

function put(to: Screen, cx: number, cy: number, radius: number, color: RGB) {
  const x = Math.floor(cx * to.scale * PHASES) / PHASES
  const y = Math.floor(cy * to.scale * PHASES) / PHASES
  const left = Math.floor(x)
  const top = Math.floor(y)
  const { side, from, alpha } = to.stamp(radius * to.scale, (x - left) * PHASES, (y - top) * PHASES)
  const { data } = to.image
  for (let row = 0; row < side; row++) {
    const py = top + from + row
    if (py < 0 || py >= to.height) continue
    for (let col = 0; col < side; col++) {
      const a = alpha[row * side + col]
      const px = left + from + col
      if (!a || px < 0 || px >= to.width) continue
      const i = (py * to.width + px) * 4
      const under = (data[i + 3] / 255) * (1 - a)
      const sum = a + under
      data[i] = (color[0] * a + data[i] * under) / sum
      data[i + 1] = (color[1] * a + data[i + 1] * under) / sum
      data[i + 2] = (color[2] * a + data[i + 2] * under) / sum
      data[i + 3] = sum * 255
    }
  }
}

function plan(p: Plan, seed: number) {
  const cols = Math.ceil(W / p.step)
  const rows = Math.ceil(Math.min(H, p.ground + p.step) / p.step)
  const mask = document.createElement('canvas')
  mask.width = cols
  mask.height = rows
  const ctx = mask.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('canvas')
  const rnd = seeded(seed)
  const walkers: Walker[] = Array.from({ length: p.people }, (_, i) => ({
    ...LOOKS[(i * 3 + p.shift) % LOOKS.length],
    height: p.height * (0.92 + rnd() * 0.12),
    at: i * p.gap + (rnd() - 0.5) * p.gap * 0.3,
    phase: rnd(),
  }))
  const loop = p.people * p.gap

  // Цвет точки зависит от места: слева бледнее, за наклонной границей красный.
  const colors: RGB[] = []
  for (let fade = 0; fade < FADES; fade++) {
    for (let blend = 0; blend < BLENDS; blend++) {
      const base = mix(INK, RED, blend / (BLENDS - 1))
      colors.push(mix(base, PAPER, 1 - (1 - p.pale) * (0.35 + (0.65 * fade) / (FADES - 1))))
    }
  }
  const color = new Uint8Array(cols * rows)
  const size = new Float32Array(cols * rows)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * p.step
      const y = (row + 0.5) * p.step
      const i = row * cols + col
      const edge = 955 - y * 0.32
      const fade = smooth((x - 40) / 330)
      const jitter = rnd()
      color[i] =
        Math.round(fade * (FADES - 1)) * BLENDS + Math.round(smooth((x - edge) / 90 + 0.5 + (jitter - 0.5) * 0.5) * (BLENDS - 1))
      size[i] = p.dot * (0.8 + rnd() * 0.2) * smooth(x / 190)
    }
  }

  return (out: Screen, t: number, shown: (x: number) => number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, cols, rows)
    ctx.fillStyle = '#000'
    const way = (t / CYCLE) * STRIDE * p.height
    for (const w of walkers) {
      const x = ((w.at + way) % loop) - (loop - W) / 2
      if (x < -w.height * 0.4 || x > W + w.height * 0.4) continue
      const s = w.height / p.step
      ctx.setTransform(s, 0, 0, s, x / p.step, p.ground / p.step)
      person(ctx, w, w.phase + way / (STRIDE * w.height))
    }
    const { data } = ctx.getImageData(0, 0, cols, rows)
    for (let i = 0; i < size.length; i++) {
      const alpha = data[i * 4 + 3] / 255
      if (alpha < 0.18) continue
      const x = ((i % cols) + 0.5) * p.step
      const r = size[i] * Math.sqrt(alpha) * shown(x)
      if (r > 0.4) put(out, x, (Math.floor(i / cols) + 0.5) * p.step, r, colors[color[i]])
    }
  }
}

/** Аудитория в движении: толпа проявляется слева направо и идёт без остановки. */
export function crowdScene(): Scene {
  // На телефоне сетка реже и холст мельче: пикселей на кадр меньше, и слабый процессор успевает.
  const coarse = window.matchMedia('(max-width: 600px)').matches ? 1.4 : 1
  const plans = PLANS.map((p, i) => plan({ ...p, step: p.step * coarse, dot: p.dot * (coarse > 1 ? 1.25 : 1) }, 11 + i))
  const REVEAL = 1800
  let to: Screen | null = null
  return {
    w: W,
    h: H,
    reveal: REVEAL,
    fps: 30,
    dpr: coarse > 1 ? 1.5 : 2,
    draw: (ctx, t) => {
      const shown = t >= REVEAL ? () => 1 : (x: number) => smooth(clamp((t - (x / W) * 1000) / 800))
      if (!to || to.width !== ctx.canvas.width) to = screen(ctx)
      to.image.data.fill(0)
      for (const draw of plans) draw(to, t, shown)
      ctx.putImageData(to.image, 0, 0)
    },
  }
}
