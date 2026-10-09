import React from 'react'

export interface HeroSectionProps {
  className?: string
}

const HeroSection = ({ className = '' }: HeroSectionProps): React.JSX.Element => {
  return (
    <section className={`text-center ${className}`}>
      {/* Eyebrow: DM Sans 13px 700 uppercase tracking-widest */}
      <div className="inline-block text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--gp-link)]">
        01 · Conversor Oficial
      </div>

      {/* Display H1: Sora 700 */}
      <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[var(--gp-ink)] sm:text-4xl lg:text-5xl text-balance">
        Tasas de cambio oficiales para Latinoamérica y el mundo
      </h1>

      {/* Lead: DM Sans 400, calm, precise */}
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--gp-ink-2)] sm:text-base">
        Cotizaciones directas basadas en tipos de cambio de referencia. Sin márgenes ocultos ni estimaciones imprecisas.
      </p>
    </section>
  )
}

export default HeroSection
