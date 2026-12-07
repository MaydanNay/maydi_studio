import { Fragment } from 'react'

/** Название бренда всегда строчными, даже внутри блоков с text-transform: uppercase. */
export function Brandify({ text }: { text: string }) {
  const parts = text.split(/(mimora)/gi)
  return (
    <>
      {parts.map((part, i) =>
        /^mimora$/i.test(part) ? (
          <span key={i} className="normal-case">
            mimora
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  )
}
