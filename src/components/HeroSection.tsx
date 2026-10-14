import React from 'react'
import { ArrowDownRight } from 'lucide-react'

export interface HeroSectionProps {
  className?: string
}

const HeroSection = ({ className = '' }: HeroSectionProps): React.JSX.Element => {
  return (
    <div
      className={`dot-grid relative flex flex-col justify-between overflow-hidden rounded-3xl bg-forest p-6 text-forest-ink sm:p-8 lg:p-10 ${className}`}
    >
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-forest-ink/10 px-3 py-1.5 text-xs font-medium text-forest-ink">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
          </span>
          Tasas oficiales en tiempo real
        </p>

        <h1
          id="hero-title"
          className="font-display mt-5 text-[2.5rem] font-semibold leading-[0.98] text-white sm:text-6xl lg:mt-8 lg:text-[4.25rem] xl:text-7xl"
        >
          Cambia dinero a la{' '}
          <span className="relative inline-block whitespace-nowrap text-forest">
            <span className="absolute inset-x-[-0.1em] bottom-[0.04em] top-[0.12em] -rotate-1 rounded-lg bg-lime" aria-hidden="true" />
            <span className="relative">tasa real.</span>
          </span>
        </h1>

        <p className="mt-5 hidden max-w-md text-base leading-relaxed text-forest-ink/80 sm:block lg:text-lg">
          Cotizaciones del Banco Central Europeo y redes financieras globales. Sin márgenes
          escondidos, sin letra pequeña.
        </p>
      </div>

      <a
        href="#historical-rates"
        className="mt-8 hidden w-fit items-center gap-2 border-b border-lime pb-1 text-sm font-semibold text-lime transition-colors duration-200 hover:text-white lg:inline-flex"
      >
        Explorar el histórico de 30 días
        <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  )
}

export default HeroSection
