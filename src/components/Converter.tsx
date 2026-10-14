"use client"

import React, { useEffect, useState } from 'react'
import { AlertTriangle, ScanLine } from 'lucide-react'
import { useRatesStore } from '../store/useRatesStore'
import { ADSENSE_SLOTS, CONVERTER_ANCHOR_ID } from '../utils/constants'
import AdBanner from './AdBanner'
import ConverterCard from './ConverterCard'
import HeroSection from './HeroSection'
import HeroStats from './HeroStats'
import HistoricalChartSection from './HistoricalChartSection'
import MarketTicker from './MarketTicker'
import PopularPairs from './PopularPairs'
import PriceScannerModal from './PriceScannerModal'
import RatesTable from './RatesTable'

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
  const [isScannerOpen, setIsScannerOpen] = useState(false)

  useEffect(() => {
    setInitialRates(initialRates, initialDate, initialBase)
  }, [initialRates, initialDate, initialBase, setInitialRates])

  const activeRates = storeRates && Object.keys(storeRates).length > 0 ? storeRates : initialRates
  const activeDate = storeDate || initialDate
  const activeBase = storeBase || initialBase || 'USD'

  return (
    <main id="main" className="flex-1 scroll-mt-24">
      {/* ── Hero bento: titular, conversor y métricas ── */}
      <section aria-labelledby="hero-title" className="mx-auto max-w-7xl px-3 pb-6 pt-3 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12 lg:pt-8">
        {error && (
          <div role="alert" className="mb-3 flex items-start gap-3 rounded-2xl border border-warn/30 bg-warn-soft p-4 text-sm text-ink">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
            <p>
              <span className="font-semibold">Aviso del proveedor: </span>
              {error}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
          <HeroSection className="animate-float-up lg:col-span-5" />
          <div id={CONVERTER_ANCHOR_ID} className="animate-float-up stagger-1 scroll-mt-24 lg:col-span-7 lg:row-span-2">
            <ConverterCard rates={activeRates} date={activeDate} base={activeBase} />
          </div>
          <HeroStats className="animate-float-up stagger-2 lg:col-span-5" />
        </div>
      </section>

      <MarketTicker rates={activeRates} base={activeBase} />

      <div className="mx-auto flex max-w-7xl flex-col gap-16 px-4 pb-28 pt-14 sm:px-6 md:pb-20 lg:gap-24 lg:px-8 lg:pt-20">
        <PopularPairs rates={activeRates} base={activeBase} />
        <HistoricalChartSection defaultBase={activeBase} />
        {/* AdSense: Ratex - Banner Principal */}
        <AdBanner dataAdSlot={ADSENSE_SLOTS.home} className="!my-0 !max-w-7xl !px-0" />
        <RatesTable rates={activeRates} base={activeBase} />
      </div>

      {/* ── Escáner de precios (acceso rápido en móvil) ── */}
      <button
        type="button"
        onClick={() => setIsScannerOpen(true)}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex min-h-14 -translate-x-1/2 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full bg-forest pl-2.5 pr-6 text-sm font-semibold text-forest-ink shadow-lift transition-colors duration-200 hover:bg-forest-2 md:hidden"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lime text-forest">
          <ScanLine className="h-4 w-4" aria-hidden="true" />
        </span>
        Escanear un precio
      </button>

      <PriceScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
    </main>
  )
}

export default Converter
