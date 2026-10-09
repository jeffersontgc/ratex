"use client"

import React from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { QUICK_AMOUNTS_LIST, UI_TEXTS } from '../utils/data'

export interface QuickAmountsProps {
  className?: string
}

const QuickAmounts = ({ className = '' }: QuickAmountsProps): React.JSX.Element => {
  const amount = useConverterStore((state) => state.amount)
  const setAmount = useConverterStore((state) => state.setAmount)

  const handleSelectAmount = (val: number): void => {
    setAmount(val)
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="text-[12px] font-medium text-[var(--gp-ink-3)]">
        {UI_TEXTS.quickAmountsLabel}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {QUICK_AMOUNTS_LIST.map((val: number): React.JSX.Element => {
          const isSelected = amount === val
          return (
            <button
              key={val}
              type="button"
              onClick={(): void => handleSelectAmount(val)}
              className={`rounded-[8px] px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                isSelected
                  ? 'bg-[var(--gp-primary)] text-white'
                  : 'border border-[var(--gp-line)] bg-[var(--gp-canvas)] text-[var(--gp-ink-2)] hover:border-[var(--gp-line-strong)] hover:text-[var(--gp-ink)]'
              }`}
            >
              ${new Intl.NumberFormat('en-US').format(val)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default QuickAmounts
