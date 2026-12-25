import { useEffect, useState } from 'react'

type Point = { x: number; y: number }

const RINGS = 16

/** Псевдослучайное 0…1: у точки всегда один и тот же размер. */
const noise = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return n - Math.floor(n)
}

/** Сетка точек внутри контура: кольца от центра, в каждом мелкие и крупные точки. */
function fillWithDots(paths: string[], center: Point) {
  const ctx = document.createElement('canvas').getContext('2d')
  if (!ctx) return null
  const shape = new Path2D(paths.join(''))
  const nums = paths.join('').match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
  const xs = nums.filter((_, i) => i % 2 === 0)
  const ys = nums.filter((_, i) => i % 2 === 1)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  // Маленьким странам сетка мельче, иначе в них почти нет точек.
  const step = Math.min(11, Math.max(6, Math.sqrt((x1 - x0) * (y1 - y0)) / 16))
  const inside = (x: number, y: number) => ctx.isPointInPath(shape, x, y)
  const edge = step * 0.3
  const dots: { x: number; y: number; far: number }[] = []
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
    for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) {
      if (inside(x, y) && inside(x - edge, y) && inside(x + edge, y) && inside(x, y - edge) && inside(x, y + edge)) {
        dots.push({ x, y, far: Math.hypot(x - center.x, y - center.y) })
      }
    }
  }
  const max = Math.max(...dots.map((d) => d.far), 1)
  const rings = Array.from({ length: RINGS }, () => ['', '', ''])
  for (const d of dots) {
    const ring = Math.min(RINGS - 1, Math.floor((d.far / max) * RINGS))
    rings[ring][Math.floor(noise(d.x, d.y) * 3)] += `M${d.x.toFixed(1)},${d.y.toFixed(1)}h0`
  }
  return { rings, step }
}

/** Выбранная страна карты: красные точки проявляются от центра к границам. */
export function CountryDots({ paths, center }: { paths: string[]; center: Point }) {
  const [fill, setFill] = useState<ReturnType<typeof fillWithDots>>(null)
  const { x, y } = center

  useEffect(() => {
    setFill(fillWithDots(paths, { x, y }))
  }, [paths, x, y])

  return (
    <g className="v2-country" pointerEvents="none">
      {paths.map((d) => (
        <path key={d} d={d} className="v2-country__edge" />
      ))}
      {fill?.rings.map((sizes, ring) => (
        <g key={ring} className="v2-country__ring" style={{ animationDelay: `${ring * 45}ms` }}>
          {sizes.map((d, i) => (d ? <path key={i} d={d} strokeWidth={fill.step * (0.56 + i * 0.12)} /> : null))}
        </g>
      ))}
    </g>
  )
}
