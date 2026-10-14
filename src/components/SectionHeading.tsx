import React from 'react'

export interface SectionHeadingProps {
  id: string
  index: string
  eyebrow: string
  title: string
  description?: React.ReactNode
  /** Controles alineados a la derecha en escritorio (filtros, buscador…) */
  children?: React.ReactNode
}

const SectionHeading = ({
  id,
  index,
  eyebrow,
  title,
  description,
  children,
}: SectionHeadingProps): React.JSX.Element => {
  return (
    <div className="flex flex-col gap-5 border-t border-ink pt-5 md:flex-row md:items-end md:justify-between md:gap-10 md:pt-6">
      <div className="max-w-2xl">
        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-3">
          <span className="font-display text-ink tabular-nums">{index}</span>
          <span className="h-px w-6 bg-line-strong" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2
          id={id}
          className="font-display mt-3 text-3xl font-semibold leading-[1.05] text-ink sm:text-4xl lg:text-5xl"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-3 sm:text-base">{description}</p>
        )}
      </div>

      {children && <div className="w-full md:w-auto md:shrink-0">{children}</div>}
    </div>
  )
}

export default SectionHeading
