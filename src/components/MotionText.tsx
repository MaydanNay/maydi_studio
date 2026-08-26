import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

export const motionEase = [0.16, 1, 0.3, 1] as const
export const motionEaseSnap = [0.76, 0, 0.24, 1] as const

/** once: false — reverse / hide when scrolling back up */
export const motionViewport = {
  once: false,
  amount: 0.2 as const,
  margin: '0px 0px -8% 0px',
}

const enterEase = motionEase
const exitEase = [0.4, 0, 1, 1] as const

/** Generic block reveal — appears down, fades out up */
export function Reveal({
  children,
  className = '',
  delay = 0,
  duration = 0.82,
  y = 28,
}: {
  children: ReactNode
  className?: string
  delay?: number
  duration?: number
  y?: number
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ ...motionViewport, amount: 0.08 }}
      variants={{
        hidden: {
          opacity: 0,
          y,
          transition: { duration: duration * 0.55, ease: exitEase },
        },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration, delay, ease: enterEase },
        },
      }}
      className={`overflow-visible ${className}`.trim()}
    >
      {children}
    </motion.div>
  )
}

/** @deprecated alias — use Reveal */
export const FadeUp = Reveal

/** Word stagger — appear down, reverse stagger up */
export function WordReveal({
  text,
  className = '',
  delay = 0,
  stagger = 0.04,
}: {
  text: string
  className?: string
  delay?: number
  stagger?: number
}) {
  const words = text.trim().split(/\s+/)

  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      variants={{
        hidden: {
          transition: {
            staggerChildren: stagger * 0.7,
            staggerDirection: -1,
          },
        },
        show: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
    >
      {words.map((word, i) => {
        const dir = i % 2 === 0 ? -1 : 1
        return (
          <motion.span
            key={`${word}-${i}`}
            variants={{
              hidden: {
                opacity: 0,
                y: 18,
                x: dir * 10,
                skewX: dir * 3,
                filter: 'blur(6px)',
                transition: { duration: 0.4, ease: exitEase },
              },
              show: {
                opacity: 1,
                y: 0,
                x: 0,
                skewX: 0,
                filter: 'blur(0px)',
                transition: { duration: 0.72, ease: enterEase },
              },
            }}
            className="mr-[0.28em] inline-block last:mr-0"
          >
            {word}
          </motion.span>
        )
      })}
    </motion.span>
  )
}

/** Line / phrase — appear down, drift out up */
export function LineReveal({
  children,
  className = '',
  delay = 0,
  from = 'left' as 'left' | 'right' | 'bottom',
}: {
  children: ReactNode
  className?: string
  delay?: number
  from?: 'left' | 'right' | 'bottom'
}) {
  const x = from === 'left' ? -32 : from === 'right' ? 32 : 0
  const y = from === 'bottom' ? 24 : 12
  const skew = from === 'right' ? -3 : 3

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ ...motionViewport, amount: 0.08 }}
      variants={{
        hidden: {
          opacity: 0,
          x: x * 0.55,
          y: y * 0.7,
          skewX: skew * 0.6,
          filter: 'blur(6px)',
          transition: { duration: 0.42, ease: exitEase },
        },
        show: {
          opacity: 1,
          x: 0,
          y: 0,
          skewX: 0,
          filter: 'blur(0px)',
          transition: { duration: 0.78, delay, ease: enterEase },
        },
      }}
      className={className || 'block'}
    >
      {children}
    </motion.div>
  )
}

/** Letter stagger for hero — stays on first screen (animate once) */
export function LetterReveal({
  text,
  className = '',
  delay = 0.2,
  stagger = 0.07,
}: {
  text: string
  className?: string
  delay?: number
  stagger?: number
}) {
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((letter, i) => {
        const dir = i % 2 === 0 ? -1 : 1
        return (
          <motion.span
            key={`${letter}-${i}`}
            initial={{
              opacity: 0,
              y: 48,
              x: dir * 6,
              skewX: dir * 8,
              rotateZ: dir * 5,
              filter: 'blur(14px)',
            }}
            animate={{
              opacity: 1,
              y: 0,
              x: 0,
              skewX: 0,
              rotateZ: 0,
              filter: 'blur(0px)',
            }}
            transition={{
              duration: 0.9,
              delay: delay + i * stagger,
              ease: enterEase,
            }}
            className="inline-block"
            aria-hidden
          >
            {letter === ' ' ? '\u00A0' : letter}
          </motion.span>
        )
      })}
    </span>
  )
}

export const staggerContainer: Variants = {
  hidden: {
    transition: {
      staggerChildren: 0.06,
      staggerDirection: -1,
    },
  },
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.06 },
  },
}

/** Card / row / object — show down, hide up */
export const staggerItem: Variants = {
  hidden: {
    opacity: 0,
    y: 28,
    skewX: -1.5,
    scale: 0.96,
    filter: 'blur(6px)',
    transition: { duration: 0.4, ease: exitEase },
  },
  show: {
    opacity: 1,
    y: 0,
    skewX: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: enterEase },
  },
}

/** Image / media — drift in / out with scroll */
export function MediaReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      variants={{
        hidden: {
          opacity: 0,
          y: 28,
          scale: 1.03,
          filter: 'blur(8px)',
          transition: { duration: 0.45, ease: exitEase },
        },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          transition: { duration: 1.05, delay, ease: enterEase },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Dot / marker — pop in / out */
export function DotReveal({
  className = '',
  delay = 0,
}: {
  className?: string
  delay?: number
}) {
  return (
    <motion.span
      initial="hidden"
      whileInView="show"
      viewport={motionViewport}
      variants={{
        hidden: {
          opacity: 0,
          scale: 0,
          rotate: -90,
          transition: { duration: 0.3, ease: exitEase },
        },
        show: {
          opacity: 1,
          scale: 1,
          rotate: 0,
          transition: { duration: 0.55, delay, ease: motionEaseSnap },
        },
      }}
      className={className}
      aria-hidden
    />
  )
}
