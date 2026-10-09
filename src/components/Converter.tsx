"use client"

import React, { useEffect } from 'react'
import ConverterCard from './ConverterCard'
import HeroSection from './HeroSection'
import PopularPairs from './PopularPairs'
import RatesTable from './RatesTable'
import AdBanner from './AdBanner'
import { useRatesStore } from '../store/useRatesStore'
import { AlertTriangle } from 'lucide-react'

export interface ConverterProps {
  rates: Record<string, number>
  date: string
  base?: string
}

const Converter = ({
  rates: initialRates,
  date: initialDate,
  base: initialBase,
}: ConverterProps): React.JSX.Element => {
  const setInitialRates = useRatesStore((state) => state.setInitialRates)
  const storeRates = useRatesStore((state) => state.rates)
  const storeDate = useRatesStore((state) => state.date)
  const storeBase = useRatesStore((state) => state.base)
  const error = useRatesStore((state) => state.error)

  useEffect(() => {
    setInitialRates(initialRates, initialDate, initialBase)
  }, [initialRates, initialDate, initialBase, setInitialRates])

  const activeRates =
    storeRates && Object.keys(storeRates).length > 0 ? storeRates : initialRates
  const activeDate = storeDate || initialDate
  const activeBase = storeBase || initialBase

  return (
    <main className="flex-1 text-[var(--au-ink)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
        {/* Hero Section */}
        <HeroSection
          rates={activeRates}
          base={activeBase}
          className="mb-8 sm:mb-14"
        />

        {/* Error Banner */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/20 p-4 text-xs text-rose-300 shadow-xl backdrop-blur-lg animate-float-up">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <div className="flex-1">
              <span className="font-semibold">Aviso de cuota / proveedor: </span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Converter Card */}
        <div id="converter" className="scroll-mt-24">
          <ConverterCard
            rates={activeRates}
            date={activeDate}
            base={activeBase}
          />
        </div>

        {/* Popular Pairs */}
        <PopularPairs
          rates={activeRates}
          base={activeBase}
          className="mt-16 sm:mt-20"
        />

        {/* AdSense Banner: Coinvert - Banner Principal */}
        <AdBanner dataAdSlot="7591577720" className="mt-12 sm:mt-16" />

        {/* Rates Table */}
        <RatesTable
          rates={activeRates}
          base={activeBase}
          className="mt-12 sm:mt-16"
        />
      </div>
    </main>
  )
}

export default Converter
