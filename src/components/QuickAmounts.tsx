"use client"

import React from 'react'
import { useConverterStore } from '../store/useConverterStore'
import { QUICK_AMOUNTS_LIST } from '../utils/data'
import { RotateCcw, Plus } from 'lucide-react'

export interface QuickAmountsProps {
  className?: string
}

const QuickAmounts: React.FC<QuickAmountsProps> = ({ className = '' }) => {
  const amount = useConverterStore((state) => state.amount)
  const setAmount = useConverterStore((state) => state.setAmount)

  const handleSelectAmount = (val: number): void => {
    setAmount(val)
  }

  const handleAddAmount = (delta: number): void => {
    setAmount(Math.max(1, (amount || 0) + delta))
  }

  const handleReset = (): void => {
    setAmount(100)
  }

  return (
    <div className={`flex flex-wrap items-center justify-between gap-2.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--au-ink-muted)] mr-1">
          Montos:
        </span>
        {QUICK_AMOUNTS_LIST.map((val: number): React.JSX.Element => {
          const isSelected = amount === val
          return (
            <button
              key={val}
              type="button"
              onClick={(): void => handleSelectAmount(val)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/25 ring-1 ring-violet-400/40'
                  : 'border border-[var(--au-line)] bg-[var(--au-surface)] text-[var(--au-ink-secondary)] hover:border-violet-500/40 hover:bg-[var(--au-elevated)] hover:text-white'
              }`}
            >
              ${new Intl.NumberFormat('en-US').format(val)}
            </button>
          )
        })}
      </div>

      {/* Delta quick adjustments */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => handleAddAmount(50)}
          className="flex cursor-pointer items-center gap-0.5 rounded-lg border border-[var(--au-line)] bg-[var(--au-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--au-ink-secondary)] transition-all hover:border-violet-500/40 hover:text-white hover:bg-[var(--au-elevated)]"
        >
          <Plus className="h-3 w-3" /> 50
        </button>
        <button
          type="button"
          onClick={() => handleAddAmount(100)}
          className="flex cursor-pointer items-center gap-0.5 rounded-lg border border-[var(--au-line)] bg-[var(--au-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--au-ink-secondary)] transition-all hover:border-violet-500/40 hover:text-white hover:bg-[var(--au-elevated)]"
        >
          <Plus className="h-3 w-3" /> 100
        </button>
        <button
          type="button"
          onClick={handleReset}
          title="Restablecer monto a $100"
          className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--au-line)] bg-[var(--au-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--au-ink-muted)] transition-all hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}

export default QuickAmounts
