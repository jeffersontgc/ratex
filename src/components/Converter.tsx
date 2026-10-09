"use client"

import React, { useEffect } from 'react'
import ConverterCard from './ConverterCard'
import HeroSection from './HeroSection'
import PopularPairs from './PopularPairs'
import RatesTable from './RatesTable'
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
    <main className="flex-1 bg-[var(--gp-canvas)] text-[var(--gp-ink)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
        {/* Hero Section with Live Market Ticker */}
        <HeroSection
          rates={activeRates}
          base={activeBase}
          className="mb-8 sm:mb-12"
        />

        {/* Global Provider Notice / Error Banner */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs text-rose-300 shadow-xl animate-in fade-in">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <div className="flex-1">
              <span className="font-semibold">Aviso de cuota / proveedor: </span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* The Converter Cockpit */}
        <div id="converter" className="scroll-mt-24">
          <ConverterCard
            rates={activeRates}
            date={activeDate}
            base={activeBase}
          />
        </div>

        {/* Popular Pairs Grid with Real ECB Time Series Trends */}
        <PopularPairs
          rates={activeRates}
          base={activeBase}
          className="mt-14 sm:mt-18"
        />

        {/* Global Rates Matrix Table */}
        <RatesTable
          rates={activeRates}
          base={activeBase}
          className="mt-14 sm:mt-18"
        />
      </div>
    </main>
  )
}

export default Converter
