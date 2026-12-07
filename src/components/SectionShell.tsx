import { Brandify } from './Brand'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { motionEase, motionViewport } from './MotionText'

type SectionShellProps = {
  id: string
  title?: ReactNode
  lead?: ReactNode
  children: ReactNode
  className?: string
  tone?: 'default' | 'warm' | 'sage'
  headerClassName?: string
  titleAlign?: 'left' | 'right'
  compact?: boolean
  noHeader?: boolean
}

export function SectionShell({
  id,
  title,
  lead,
  children,
  className = '',
  tone = 'default',
  headerClassName = '',
  titleAlign = 'left',
  compact = false,
  noHeader = false,
}: SectionShellProps) {
  const titleCol =
    titleAlign === 'right' ? 'md:col-span-2 md:col-start-3' : 'md:col-span-2'
  const alignClass =
    titleAlign === 'right' ? 'text-right items-end' : 'text-left items-start'

  return (
    <section id={id} className={`section-shell section-shell--${tone} ${className}`}>
      <div className="page-columns" aria-hidden />
      <div
        className={`page-grid relative z-10 ${compact ? 'py-10 md:py-14' : 'py-14 md:py-20'}`}
      >
        {!noHeader && title ? (
          <motion.header
            initial="hidden"
            whileInView="show"
            viewport={{ ...motionViewport, amount: 0.08 }}
            variants={{
              hidden: {
                opacity: 0,
                y: 18,
                skewX: titleAlign === 'right' ? -1.5 : 1.5,
                transition: { duration: 0.4, ease: [0.4, 0, 1, 1] },
              },
              show: {
                opacity: 1,
                y: 0,
                skewX: 0,
                transition: { duration: 0.85, ease: motionEase },
              },
            }}
            className={`page-cell flex flex-col ${alignClass} ${titleCol} ${headerClassName}`}
          >
            <h2 className="section-title">{title}</h2>
            {lead ? <p className="section-lead">{typeof lead === 'string' ? <Brandify text={lead} /> : lead}</p> : null}
          </motion.header>
        ) : null}

        {children}
      </div>
    </section>
  )
}
