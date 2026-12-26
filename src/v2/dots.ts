import { useEffect, useState, type RefObject } from 'react'

export type RGB = [number, number, number]
export type Dot = { x: number; y: number; r: number; color: number; group: number; a: number; b: number }
export type DotSet = { w: number; h: number; colors: RGB[]; dots: Dot[] }
/** Рисует кадр. t: сколько миллисекунд анимация идёт на экране. */
export type Draw = (ctx: CanvasRenderingContext2D, t: number) => void
export type Scene = {
  w: number
  h: number
  draw: Draw
  /** Сколько длится появление. Если картинка уже на экране, его пропускаем. */
  reveal?: number
  fps?: number
  /** Потолок чёткости холста. */
  dpr?: number
}

/** Постоянный «случайный» разброс: рисунок одинаковый при каждом открытии. */
export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const smooth = (v: number) => {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}

export function mix(a: RGB, b: RGB, t: number): RGB {
  return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB
}

export const css = (c: RGB) => `rgb(${c.map(Math.round).join(' ')})`

export function circle(path: Path2D | CanvasRenderingContext2D, x: number, y: number, r: number) {
  path.moveTo(x + r, y)
  path.arc(x, y, r, 0, Math.PI * 2)
}

/** Точки из файла scripts/extract-dots.py, формат описан там. */
export async function loadDots(url: string): Promise<DotSet> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  const view = new DataView(await response.arrayBuffer())
  const count = view.getUint8(4)
  const colors = Array.from({ length: count }, (_, i) => [0, 1, 2].map((c) => view.getUint8(5 + i * 3 + c)) as RGB)
  const rnd = seeded(20)
  const dots: Dot[] = []
  for (let at = 5 + count * 3; at + 7 <= view.byteLength; at += 7) {
    dots.push({
      x: view.getUint16(at, true) / 16,
      y: view.getUint16(at + 2, true) / 16,
      r: view.getUint8(at + 4) / 20,
      color: view.getUint8(at + 5),
      group: view.getUint8(at + 6),
      a: rnd(),
      b: rnd(),
    })
  }
  return { w: view.getUint16(0, true), h: view.getUint16(2, true), colors, dots }
}

/** Одна заливка на цвет вместо заливки на каждую точку. */
export function layers(colors: string[]) {
  let paths = colors.map(() => new Path2D())
  return {
    add: (color: number, x: number, y: number, r: number) => {
      if (r > 0.15) circle(paths[color], x, y, r)
    },
    paint: (ctx: CanvasRenderingContext2D) => {
      paths.forEach((path, i) => {
        ctx.fillStyle = colors[i]
        ctx.fill(path)
      })
      paths = colors.map(() => new Path2D())
    },
  }
}

/**
 * Анимация на canvas: готовится заранее, идёт только на экране.
 * Возвращает true, когда canvas можно показать вместо картинки. С «уменьшить движение» остаётся картинка.
 */
export function useScene(ref: RefObject<HTMLCanvasElement | null>, load: () => Scene | Promise<Scene>) {
  const [live, setLive] = useState(false)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let scene: Scene | null = null
    let loading = false
    let gone = false
    let near = false
    let inView = false
    let started = false
    let time = 0
    let last = 0
    let frame = 0

    const paint = () => {
      if (!scene) return
      // Рисуем в координатах исходной картинки, размер берём с экрана.
      const width = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, scene.dpr ?? 2))
      if (!width) return
      if (canvas.width !== width) {
        canvas.width = width
        canvas.height = Math.round((width * scene.h) / scene.w)
      }
      ctx.setTransform(width / scene.w, 0, 0, width / scene.w, 0, 0)
      ctx.clearRect(0, 0, scene.w, scene.h)
      scene.draw(ctx, time)
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const passed = now - last
      if (scene?.fps && passed < 1000 / scene.fps - 4) return
      // После паузы продолжаем с того же места, без скачка.
      time += Math.min(passed, 50)
      last = now
      paint()
    }
    const update = () => {
      cancelAnimationFrame(frame)
      setLive(!!scene && !calm.matches)
      if (!scene || !started || !inView || calm.matches) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const prepare = async () => {
      if (loading || !near || calm.matches) return
      loading = true
      try {
        const loaded = await load()
        if (gone) return
        scene = loaded
        // Картинку уже видно: не прячем её ради появления.
        if (inView) {
          started = true
          time = scene.reveal ?? 0
        }
        paint()
        update()
      } catch {
        // Точки не загрузились: остаётся обычная картинка.
      }
    }

    const size = new ResizeObserver(paint)
    size.observe(canvas)
    const ahead = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        void prepare()
      },
      { rootMargin: '700px 0px' },
    )
    ahead.observe(canvas)
    const view = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        inView = entry.isIntersecting
        if (scene && entry.intersectionRatio >= 0.2) started = true
        update()
      },
      { threshold: [0, 0.2] },
    )
    view.observe(canvas)
    const onCalm = () => {
      void prepare()
      update()
    }
    calm.addEventListener('change', onCalm)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      size.disconnect()
      ahead.disconnect()
      view.disconnect()
      calm.removeEventListener('change', onCalm)
    }
  }, [ref, load])

  return live
}
