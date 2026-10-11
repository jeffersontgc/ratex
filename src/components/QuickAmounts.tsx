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
    <div className={`flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between ${className}`}>
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1 sm:pb-0 sm:flex-wrap">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--au-ink-muted)] mr-1 shrink-0">
          Montos:
        </span>
        {QUICK_AMOUNTS_LIST.map((val: number): React.JSX.Element => {
          const isSelected = amount === val
          return (
            <button
              key={val}
              type="button"
              onClick={(): void => handleSelectAmount(val)}
              className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-all shrink-0 min-h-[36px] ${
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
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => handleAddAmount(50)}
          className="flex cursor-pointer items-center gap-0.5 rounded-lg border border-[var(--au-line)] bg-[var(--au-canvas)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--au-ink-secondary)] transition-all hover:border-violet-500/40 hover:text-white hover:bg-[var(--au-elevated)] min-h-[36px]"
        >
          <Plus className="h-3 w-3" /> 50
        </button>
        <button
          type="button"
          onClick={() => handleAddAmount(100)}
          className="flex cursor-pointer items-center gap-0.5 rounded-lg border border-[var(--au-line)] bg-[var(--au-canvas)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--au-ink-secondary)] transition-all hover:border-violet-500/40 hover:text-white hover:bg-[var(--au-elevated)] min-h-[36px]"
        >
          <Plus className="h-3 w-3" /> 100
        </button>
        <button
          type="button"
          onClick={handleReset}
          title="Restablecer monto a $100"
          className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--au-line)] bg-[var(--au-canvas)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--au-ink-muted)] transition-all hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 min-h-[36px]"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}

export default QuickAmounts
