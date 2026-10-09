import React from 'react'
import ConverterCard from './ConverterCard'
import HeroSection from './HeroSection'
import PopularPairs from './PopularPairs'
import RatesTable from './RatesTable'

export interface ConverterProps {
  rates: Record<string, number>
  date: string
  base?: string
}

const Converter = ({
  rates,
  date,
  base,
}: ConverterProps): React.JSX.Element => {
  return (
    <main className="flex-1 bg-[var(--gp-canvas)] text-[var(--gp-ink)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <HeroSection className="mb-10 sm:mb-12" />

        <div id="converter" className="scroll-mt-24">
          <ConverterCard rates={rates} date={date} base={base} />
        </div>

        <PopularPairs rates={rates} base={base} className="mt-14 sm:mt-16" />

        <RatesTable rates={rates} base={base} className="mt-14 sm:mt-16" />
      </div>
    </main>
  )
}

export default Converter
