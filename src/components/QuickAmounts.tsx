"use client"

import React from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { QUICK_AMOUNTS_LIST } from '../utils/data'
import { QUICK_AMOUNT_RESET_VALUE, QUICK_AMOUNT_STEPS } from '../utils/constants'

export interface QuickAmountsProps {
  className?: string
}

const amountFormatter = new Intl.NumberFormat('es-ES')

const CHIP_CLASSES =
  'flex min-h-10 shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3.5 text-sm font-medium tabular-nums transition-colors duration-200'

const QuickAmounts = ({ className = '' }: QuickAmountsProps): React.JSX.Element => {
  const amount = useConverterStore((state) => state.amount)
  const setAmount = useConverterStore((state) => state.setAmount)

  const handleAddAmount = (delta: number): void => {
    setAmount(Math.max(1, (amount || 0) + delta))
  }

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <p className="text-xs font-medium text-ink-3" id="quick-amounts-label">
        Montos rápidos
      </p>
      <div
        role="group"
        aria-labelledby="quick-amounts-label"
        className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1"
      >
        {QUICK_AMOUNTS_LIST.map((value) => {
          const isSelected = amount === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setAmount(value)}
              className={`${CHIP_CLASSES} ${
                isSelected
                  ? 'border-forest bg-forest text-forest-ink'
                  : 'border-line-strong bg-surface text-ink-2 hover:border-ink hover:text-ink'
              }`}
            >
              {amountFormatter.format(value)}
            </button>
          )
        })}

        <span className="mx-1 h-6 w-px shrink-0 bg-line-strong" aria-hidden="true" />

        {QUICK_AMOUNT_STEPS.map((step) => (
          <button
            key={step}
            type="button"
            onClick={() => handleAddAmount(step)}
            aria-label={`Sumar ${step}`}
            className={`${CHIP_CLASSES} border-dashed border-line-strong text-ink-2 hover:border-ink hover:text-ink`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {step}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setAmount(QUICK_AMOUNT_RESET_VALUE)}
          aria-label={`Restablecer monto a ${QUICK_AMOUNT_RESET_VALUE}`}
          title={`Restablecer a ${QUICK_AMOUNT_RESET_VALUE}`}
          className={`${CHIP_CLASSES} w-10 justify-center border-line-strong px-0 text-ink-3 hover:border-down hover:text-down`}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default QuickAmounts
