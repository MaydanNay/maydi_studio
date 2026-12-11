import { useEffect, useRef, useState } from 'react'
import { GrainGradient, MeshGradient, grainGradientPresets } from '@paper-design/shaders-react'

/*
 * Живые фоны из mimora labs (рабочая область Лютика, labs/frontend/src/components/WorkBackground.tsx), тёмные палитры.
 * Paper Shaders (@paper-design/shaders-react, Apache-2.0). Движутся медленно, чтобы не отвлекать; при
 * prefers-reduced-motion — неподвижный кадр. Шейдер рисуется только после монтирования (сайт пререндерится).
 * По умолчанию «Сирень»; в барабане шагов у каждого шага свой фон (SceneCrossfade).
 */

export type PartnerScene = 'sunset' | 'ember' | 'aurora' | 'wine' | 'glowNorth' | 'glowDawn' | 'glowDeep'

/** Сетчатые градиенты: Сирень, Лагуна, Персик, Бордо. */
const MESH = {
  sunset: { colors: ['#1c1236', '#36235f', '#271a4a', '#43297a', '#7a52c4', '#7a2a6a'], rotation: -40, distortion: 0.45, swirl: 0.15, frame: 9000 },
  ember: { colors: ['#0b1b24', '#163847', '#10293a', '#1d4a56', '#2f7a86', '#1e3f6e'], rotation: 90, distortion: 0.35, swirl: 0.06, frame: 4000 },
  aurora: { colors: ['#24130c', '#4a2513', '#341b10', '#5c2e16', '#a8582a', '#7a2e3a'], rotation: 25, distortion: 0.4, swirl: 0.1, frame: 2000 },
  wine: { colors: ['#220810', '#46101f', '#320b17', '#561428', '#9a2a44', '#4a1648'], rotation: 145, distortion: 0.45, swirl: 0.12, frame: 14000 },
} as const

/** Волна света: Северное сияние, Рассвет, Глубина. Фон волны — цвет панели. */
const GLOW = {
  glowNorth: ['#0f3a4a', '#1f9a7a', '#7fe0b0', '#16506a'],
  glowDawn: ['#5a1f2e', '#c25a3c', '#f2a65e', '#7a2a3c'],
  glowDeep: ['#10225a', '#2a5fc2', '#7fc4f0', '#173a8a'],
} as const

const SURFACE = '#121213'
const GRAIN_MIXER = 0.18

function presetParams<T extends { params: Record<string, unknown> }>(presets: readonly T[]) {
  const { fit: _fit, scale: _scale, speed: _speed, frame: _frame, ...rest } = presets[0].params
  void _fit
  void _scale
  void _speed
  void _frame
  return rest
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener?.('change', update)
    return () => mq.removeEventListener?.('change', update)
  }, [])
  return reduced
}

/* Буквы MIMORA LABS, цифры и символы, как ASCII-поле: каждая тусклая, несколько случайных вспыхивают и гаснут. */
const GLYPH_ALPHABET = 'MIMORALABSMIMORA0123456789+-=*/<>#%&@$:;'
const CELL_W = 11
const CELL_H = 15

type Cell = { x: number; y: number; ch: string; base: number; start: number; dur: number; peak: number }

function GlyphField({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const boost = 2.4
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let cells: Cell[] = []
    let raf = 0
    let last = 0
    let lastT = 0
    const rand = Math.random

    const build = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.font = '10px ui-monospace, "SF Mono", Menlo, monospace'
      ctx.textBaseline = 'top'
      cells = []
      const cols = Math.ceil(r.width / CELL_W)
      const rows = Math.ceil(r.height / CELL_H)
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const density = 0.5 + 0.25 * Math.sin(x * 0.11 + y * 0.07) + 0.25 * Math.sin(x * 0.05 - y * 0.13 + 1.7)
          if (rand() >= density * 0.55) continue
          cells.push({
            x: x * CELL_W,
            y: y * CELL_H,
            ch: GLYPH_ALPHABET[Math.floor(rand() * GLYPH_ALPHABET.length)],
            base: (0.07 + rand() * 0.16) * boost,
            start: -1,
            dur: 0,
            peak: 0,
          })
        }
      }
    }

    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const c of cells) {
        let a = c.base
        if (c.start >= 0) {
          const t = (now - c.start) / c.dur
          if (t >= 1) c.start = -1
          else a = c.base + (c.peak - c.base) * Math.sin(Math.PI * t)
        }
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`
        ctx.fillText(c.ch, c.x, c.y)
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 50) return
      const dt = lastT ? Math.min(now - lastT, 200) : 50
      last = lastT = now
      const sparks = Math.round(cells.length * 0.012 * (dt / 1e3) + rand())
      for (let i = 0; i < sparks && cells.length; i++) {
        const c = cells[Math.floor(rand() * cells.length)]
        if (c.start >= 0) continue
        c.start = now
        c.dur = 1400 + rand() * 2200
        c.peak = Math.min(1, (0.55 + rand() * 0.4) * boost)
        if (rand() < 0.35) c.ch = GLYPH_ALPHABET[Math.floor(rand() * GLYPH_ALPHABET.length)]
      }
      draw(now)
    }

    build()
    if (reduced) draw(performance.now())
    else raf = requestAnimationFrame(loop)
    const ro = new ResizeObserver(() => {
      build()
      if (reduced) draw(performance.now())
    })
    ro.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [reduced])
  return <canvas ref={ref} className="p-scene-glyphs" aria-hidden />
}

function Shader({ scene, reduced }: { scene: PartnerScene; reduced: boolean }) {
  const common = { className: 'p-scene', 'aria-hidden': true, minPixelRatio: 1, maxPixelCount: 1_600_000 } as const
  if (scene in GLOW) {
    return (
      <GrainGradient
        {...common}
        {...presetParams(grainGradientPresets)}
        fit="cover"
        shape="wave"
        colorBack={SURFACE}
        colors={[...GLOW[scene as keyof typeof GLOW]]}
        scale={1.7}
        softness={1}
        intensity={0.05}
        noise={0.05}
        speed={reduced ? 0 : 0.15}
      />
    )
  }
  const { colors, ...wave } = MESH[scene as keyof typeof MESH]
  return (
    <MeshGradient
      {...common}
      colors={[...colors]}
      {...wave}
      grainMixer={GRAIN_MIXER}
      grainOverlay={0.1}
      speed={reduced ? 0 : 0.1}
    />
  )
}

/** Живой фон панели: кладётся первым ребёнком в .p-panel--scene. */
export function PartnerBackground({ scene = 'sunset' }: { scene?: PartnerScene }) {
  const reduced = usePrefersReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null
  return (
    <>
      <Shader key={scene} scene={scene} reduced={reduced} />
      <GlyphField reduced={reduced} />
    </>
  )
}

const FADE_MS = 700

/**
 * Плавная смена фона: новый слой проявляется поверх старого, старый убирается после проявления.
 * Одновременно живут не больше двух шейдеров.
 */
export function SceneCrossfade({ scene }: { scene: PartnerScene }) {
  const reduced = usePrefersReducedMotion()
  const [mounted, setMounted] = useState(false)
  const [layers, setLayers] = useState<PartnerScene[]>([scene])
  useEffect(() => setMounted(true), [])
  useEffect(() => {
    setLayers((prev) => (prev[prev.length - 1] === scene ? prev : [...prev.slice(-1), scene]))
    const t = window.setTimeout(() => setLayers([scene]), FADE_MS + 100)
    return () => window.clearTimeout(t)
  }, [scene])
  if (!mounted) return null
  return (
    <>
      {layers.map((s) => (
        <Shader key={s} scene={s} reduced={reduced} />
      ))}
      <GlyphField reduced={reduced} />
    </>
  )
}
