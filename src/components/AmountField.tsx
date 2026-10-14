"use client"

import React, { useState } from 'react'
import { X } from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { UI_TEXTS } from '../utils/data'
import { sanitizeAmountInput } from '../utils/util'

export interface AmountFieldProps {
  id: string
  currencySymbol: string
}

const AmountField = ({ id, currencySymbol }: AmountFieldProps): React.JSX.Element => {
  const amount = useConverterStore((state) => state.amount)
  const setAmount = useConverterStore((state) => state.setAmount)
  // Borrador del texto tecleado junto al monto que representa. Si el monto cambia
  // desde fuera (montos rápidos, escáner) el borrador queda obsoleto y se muestra el monto.
  const [draft, setDraft] = useState<{ text: string; amount: number }>({ text: amount.toString(), amount })
  const rawInputValue = draft.amount === amount ? draft.text : amount.toString()

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const nextAmount = sanitizeAmountInput(event.target.value)
    setDraft({ text: event.target.value, amount: nextAmount })
    setAmount(nextAmount)
  }

  const handleClear = (): void => {
    setDraft({ text: '', amount: 0 })
    setAmount(0)
  }

  const hasValue = rawInputValue !== '' && rawInputValue !== '0'

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      <span className="font-display text-2xl font-medium text-ink-3 sm:text-3xl" aria-hidden="true">
        {currencySymbol}
      </span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={rawInputValue}
        placeholder={UI_TEXTS.amountPlaceholder}
        onChange={handleChange}
        className="font-display w-full min-w-0 bg-transparent text-[2.25rem] font-semibold leading-tight text-ink tabular-nums outline-none placeholder:text-ink-3/60 focus-visible:outline-none sm:text-5xl lg:text-6xl"
      />
      {hasValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Borrar monto"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-3 transition-colors duration-200 hover:bg-surface hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export default AmountField
