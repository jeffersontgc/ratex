"use client"

import React from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { useHistoricalRates } from '../hooks/useHistoricalRates'
import { TICKER_HISTORY_SYMBOLS, TICKER_PAIRS, type CurrencyPairRef } from '../utils/data'
import { formatExchangeRate, getSingleRate, scrollToConverter } from '../utils/util'
import TrendBadge from './TrendBadge'

export interface MarketTickerProps {
  rates: Record<string, number>
  base: string
  className?: string
}

// La lista se duplica para que el desplazamiento infinito no tenga cortes
const TICKER_LOOP = [...TICKER_PAIRS, ...TICKER_PAIRS]

const MarketTicker = ({ rates, base, className = '' }: MarketTickerProps): React.JSX.Element => {
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)
  const { historyData } = useHistoricalRates(base, TICKER_HISTORY_SYMBOLS, 7)
  const hasRates = Object.keys(rates).length > 0

  const handlePairClick = (pair: CurrencyPairRef): void => {
    setSourceCurrency(pair.from)
    setTargetCurrency(pair.to)
    scrollToConverter()
  }

  return (
    <div className={`border-y border-ink bg-surface ${className}`}>
      <div className="flex items-stretch">
        <p className="z-10 flex shrink-0 items-center gap-2 border-r border-ink bg-ink px-4 text-xs font-semibold uppercase tracking-[0.14em] text-lime sm:px-6">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime" aria-hidden="true" />
          Mercado
        </p>

        <div className="no-scrollbar relative flex-1 overflow-hidden motion-reduce:overflow-x-auto">
          <ul className="animate-ticker" aria-label="Cotizaciones destacadas">
            {TICKER_LOOP.map((pair, index) => {
              const isDuplicate = index >= TICKER_PAIRS.length
              const history = historyData[pair.to]
              const currentRate = hasRates ? getSingleRate(pair.from, pair.to, rates, base) : null

              return (
                <li key={`${pair.from}-${pair.to}-${index}`} aria-hidden={isDuplicate || undefined}>
                  <button
                    type="button"
                    tabIndex={isDuplicate ? -1 : undefined}
                    onClick={() => handlePairClick(pair)}
                    aria-label={`Convertir ${pair.from} a ${pair.to}`}
                    className="flex h-12 cursor-pointer items-center gap-2.5 border-r border-line px-5 text-sm transition-colors duration-200 hover:bg-lime-soft"
                  >
                    <span className="font-display font-semibold text-ink">
                      {pair.from}/{pair.to}
                    </span>
                    {currentRate !== null && (
                      <span className="tabular-nums text-ink-2">{formatExchangeRate(currentRate)}</span>
                    )}
                    {/* Hueco de ancho fijo: si el badge apareciera después, la cinta cambiaría
                        de ancho a mitad de animación y daría un salto */}
                    <span className="inline-flex w-[4.75rem] shrink-0">
                      {history?.hasHistoricalData && (
                        <TrendBadge changePercent={history.changePercent} isPositive={history.isPositive} />
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default MarketTicker
