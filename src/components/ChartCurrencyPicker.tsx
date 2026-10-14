"use client"

import React, { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { CHART_CURRENCY_OPTIONS } from '../utils/data'
import { getCurrencyMeta } from '../utils/util'
import FlagIcon from './FlagIcon'

export interface ChartCurrencyPickerProps {
  label: string
  value: string
  onChange: (code: string) => void
}

const ChartCurrencyPicker = ({ label, value, onChange }: ChartCurrencyPickerProps): React.JSX.Element => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const meta = getCurrencyMeta(value)

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent): void => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = (code: string): void => {
    onChange(code)
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`${label}: ${value}`}
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface pl-2 pr-3 transition-colors duration-200 hover:border-ink"
      >
        <FlagIcon countryCode={meta.flag} alt={meta.name} size="md" className="!h-7 !w-7 rounded-full" />
        <span className="font-display text-base font-semibold text-ink">{value}</span>
        <ChevronDown className={`h-4 w-4 text-ink-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {isOpen && (
        <ul
          id={listId}
          aria-label={label}
          className="absolute left-0 top-full z-40 mt-2 max-h-72 w-64 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-lift"
        >
          {CHART_CURRENCY_OPTIONS.map((currency) => {
            const isSelected = currency.code === value
            return (
              <li key={currency.code}>
                <button
                  type="button"
                  aria-current={isSelected || undefined}
                  onClick={() => handleSelect(currency.code)}
                  className={`flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-sm transition-colors ${
                    isSelected ? 'bg-lime-soft font-semibold text-ink' : 'text-ink-2 hover:bg-sunken hover:text-ink'
                  }`}
                >
                  <FlagIcon countryCode={currency.flag} alt={currency.name} size="sm" className="!h-5 !w-5 rounded-full" />
                  <span className="font-display font-semibold">{currency.code}</span>
                  <span className="truncate text-ink-3">{currency.name}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default ChartCurrencyPicker
