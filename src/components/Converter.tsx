"use client"

import React, { useEffect } from 'react'
import ConverterCard from './ConverterCard'
import HeroSection from './HeroSection'
import PopularPairs from './PopularPairs'
import RatesTable from './RatesTable'
import AdBanner from './AdBanner'
import HistoricalChartSection from './HistoricalChartSection'
import { useRatesStore } from '../store/useRatesStore'
import { AlertTriangle, Camera } from 'lucide-react'
import PriceScannerModal from './PriceScannerModal'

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
  const [scannerOpen, setScannerOpen] = React.useState(false)

  useEffect(() => {
    setInitialRates(initialRates, initialDate, initialBase)
  }, [initialRates, initialDate, initialBase, setInitialRates])

  const activeRates =
    storeRates && Object.keys(storeRates).length > 0 ? storeRates : initialRates
  const activeDate = storeDate || initialDate
  const activeBase = storeBase || initialBase

  return (
    <main className="flex-1 text-[var(--au-ink)]">
      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-14 lg:px-8">
        {/* Hero Section */}
        <HeroSection
          rates={activeRates}
          base={activeBase}
          className="mb-6 sm:mb-14"
        />

        {/* Error Banner */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-rose-500/30 bg-rose-950/20 p-3.5 sm:p-4 text-xs text-rose-300 shadow-xl backdrop-blur-lg animate-float-up">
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
          className="mt-10 sm:mt-20"
        />

        {/* Real Historical Rates Chart Section (ECB Data) */}
        <HistoricalChartSection
          defaultBase={activeBase}
          className="mt-10 sm:mt-20"
        />

        {/* AdSense Banner: Ratex - Banner Principal */}
        <AdBanner dataAdSlot="7591577720" className="mt-8 sm:mt-16" />

        {/* Rates Table */}
        <RatesTable
          rates={activeRates}
          base={activeBase}
          className="mt-10 sm:mt-16"
        />
      </div>

      {/* Mobile Floating Action Button (FAB) for Instant Camera Price Scanner */}
      <div className="fixed bottom-6 right-5 z-40 md:hidden">
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          aria-label="Escanear precio con cámara"
          className="flex items-center gap-2 rounded-full border border-emerald-400/50 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-4 py-3 font-display text-xs font-black text-black shadow-2xl shadow-emerald-500/40 backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Camera className="h-4 w-4 text-black" />
          <span>Escanear Precio</span>
        </button>
      </div>

      {/* Instant Camera Price Scanner Modal */}
      <PriceScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />
    </main>
  )
}

export default Converter
