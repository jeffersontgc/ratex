"use client"

import React, { useEffect, useId, useState } from 'react'
import { Search, X } from 'lucide-react'
import { searchCurrencies } from '../../utils/util'
import FlagIcon from '../FlagIcon'

export type ScannerTone = 'light' | 'dark'

export interface ScannerCurrencySheetProps {
  title: string
  value: string
  tone: ScannerTone
  onSelect: (code: string) => void
  onClose: () => void
}

const TONE_CLASSES: Record<ScannerTone, { panel: string; input: string; row: string; rowActive: string; muted: string }> = {
  light: {
    panel: 'bg-surface text-ink',
    input: 'border-line-strong bg-paper text-ink placeholder:text-ink-3 focus:border-forest focus:ring-lime',
    row: 'hover:bg-sunken',
    rowActive: 'bg-lime-soft',
    muted: 'text-ink-3',
  },
  dark: {
    panel: 'bg-night-2 text-white',
    input: 'border-white/15 bg-white/5 text-white placeholder:text-white/50 focus:border-lime focus:ring-lime/30',
    row: 'hover:bg-white/10',
    rowActive: 'bg-lime/15',
    muted: 'text-white/60',
  },
}

/**
 * Hoja inferior (móvil) / diálogo (escritorio) para elegir divisa dentro del escáner.
 */
const ScannerCurrencySheet = ({ title, value, tone, onSelect, onClose }: ScannerCurrencySheetProps): React.JSX.Element => {
  const [query, setQuery] = useState<string>('')
  const titleId = useId()
  const toneClasses = TONE_CLASSES[tone]
  const results = searchCurrencies(query)

  // Escape cierra la hoja antes que el escáner (fase de captura + corte de propagación)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener('keydown', handleKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true })
  }, [onClose])

  const handleSelect = (code: string): void => {
    onSelect(code)
    onClose()
  }

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center sm:items-center" role="presentation">
      <button type="button" aria-label="Cerrar selector" onClick={onClose} className="absolute inset-0 cursor-default bg-black/50" />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`animate-float-up relative flex max-h-[75dvh] w-full flex-col rounded-t-3xl p-4 pb-[max(env(safe-area-inset-bottom),16px)] shadow-lift sm:max-w-md sm:rounded-3xl ${toneClasses.panel}`}
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="font-display text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full ${toneClasses.row}`}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <label className="relative mt-2 block">
          <span className="sr-only">Buscar moneda o país</span>
          <Search className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${toneClasses.muted}`} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar moneda o país…"
            autoFocus
            className={`h-12 w-full rounded-full border pl-11 pr-4 text-base outline-none focus:ring-4 ${toneClasses.input}`}
          />
        </label>

        <ul className="mt-3 flex-1 overflow-y-auto">
          {results.map((currency) => (
            <li key={currency.code}>
              <button
                type="button"
                aria-current={currency.code === value || undefined}
                onClick={() => handleSelect(currency.code)}
                className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 text-left ${
                  currency.code === value ? toneClasses.rowActive : toneClasses.row
                }`}
              >
                <FlagIcon countryCode={currency.flag} alt={currency.name} size="md" className="!h-7 !w-7 rounded-full" />
                <span className="font-display font-semibold">{currency.code}</span>
                <span className={`flex-1 truncate text-sm ${toneClasses.muted}`}>{currency.name}</span>
                <span className={`text-sm ${toneClasses.muted}`}>{currency.symbol}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className={`py-8 text-center text-sm ${toneClasses.muted}`}>No encontramos esa moneda</li>}
        </ul>
      </section>
    </div>
  )
}

export default ScannerCurrencySheet
