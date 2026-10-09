"use client"

import React from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { DEFAULT_BASE_CURRENCY } from '../utils/constants'
import { POPULAR_PAIRS_LIST, PopularPair, UI_TEXTS } from '../utils/data'
import { formatExchangeRate, getCurrencyMeta, getSingleRate } from '../utils/util'
import FlagIcon from './FlagIcon'

export interface PopularPairsProps {
  rates: Record<string, number>
  base?: string
  className?: string
}

const PopularPairs = ({
  rates,
  base = DEFAULT_BASE_CURRENCY,
  className = '',
}: PopularPairsProps): React.JSX.Element => {
  const setSourceCurrency = useConverterStore((state) => state.setSourceCurrency)
  const setTargetCurrency = useConverterStore((state) => state.setTargetCurrency)

  const handleSelectPair = (pair: PopularPair): void => {
    setSourceCurrency(pair.from)
    setTargetCurrency(pair.to)
    if (typeof window !== 'undefined') {
      const converterElement = document.getElementById('converter')
      if (converterElement) {
        converterElement.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <section id="popular" className={`w-full ${className}`}>
      <div className="mb-5">
        <div className="text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--gp-link)]">
          02 · Pares Frecuentes
        </div>
        <h3 className="font-display mt-1 text-xl font-bold tracking-tight text-[var(--gp-ink)] sm:text-2xl">
          {UI_TEXTS.popularPairsTitle}
        </h3>
        <p className="mt-1 text-xs text-[var(--gp-ink-2)] sm:text-sm">
          {UI_TEXTS.popularPairsSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {POPULAR_PAIRS_LIST.map((pair: PopularPair): React.JSX.Element => {
          const rate = getSingleRate(pair.from, pair.to, rates, base)
          const fromMeta = getCurrencyMeta(pair.from)
          const toMeta = getCurrencyMeta(pair.to)

          return (
            <button
              key={pair.id}
              type="button"
              onClick={(): void => handleSelectPair(pair)}
              className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] p-[1.5px] text-left transition-all focus:outline-none focus:ring-2 focus:ring-[#7B93FF]/20 active:scale-[0.99]"
            >
              {/* Borde estático por defecto */}
              <div className="absolute inset-0 rounded-[20px] border border-[var(--gp-line)] transition-opacity duration-300 group-hover:opacity-0" />

              {/* Haz serpiente animado que recorre todo el contorno en hover */}
              <div className="pointer-events-none absolute -inset-[150%] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-hover:animate-snake-border">
                <div className="h-full w-full bg-[conic-gradient(from_0deg,transparent_0deg_260deg,var(--gp-link)_315deg,var(--gp-pulse)_345deg,#ffffff_360deg)]" />
              </div>

              {/* Contenido interior de la card */}
              <div className="relative z-10 flex h-full w-full flex-col justify-between rounded-[18.5px] bg-[var(--gp-surface)] p-5 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="sm" />
                    <span className="font-display font-bold text-sm text-[var(--gp-ink)]">{pair.from}</span>
                    <span className="text-xs text-[var(--gp-ink-3)]">→</span>
                    <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="sm" />
                    <span className="font-display font-bold text-sm text-[var(--gp-ink)]">{pair.to}</span>
                  </div>
                  <div className="rounded-[8px] bg-[var(--gp-canvas)] p-1 text-[var(--gp-ink-3)] transition-colors group-hover:text-[var(--gp-ink)]">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-[11px] text-[var(--gp-ink-3)]">1 {pair.from} =</div>
                  <div className="font-display mt-0.5 text-xl font-bold tabular-nums text-[var(--gp-ink)]">
                    {formatExchangeRate(rate)}{' '}
                    <span className="text-xs font-semibold text-[var(--gp-ink-2)]">{pair.to}</span>
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default PopularPairs
