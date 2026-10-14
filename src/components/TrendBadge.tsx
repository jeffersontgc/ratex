import React from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export interface TrendBadgeProps {
  changePercent: number
  isPositive: boolean
  size?: 'sm' | 'md'
  className?: string
}

const SIZE_CLASSES: Record<NonNullable<TrendBadgeProps['size']>, string> = {
  sm: 'px-1.5 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
}

const TrendBadge = ({
  changePercent,
  isPositive,
  size = 'sm',
  className = '',
}: TrendBadgeProps): React.JSX.Element => {
  const Arrow = isPositive ? ArrowUpRight : ArrowDownRight
  const sign = changePercent > 0 ? '+' : ''

  return (
    <span
      className={`relative inline-flex items-center gap-0.5 rounded-md font-semibold tabular-nums ${
        isPositive ? 'bg-up-soft text-up' : 'bg-down-soft text-down'
      } ${SIZE_CLASSES[size]} ${className}`}
    >
      <Arrow className="h-3 w-3" strokeWidth={2.25} aria-hidden="true" />
      <span className="sr-only">{isPositive ? 'Sube' : 'Baja'}</span>
      {sign}
      {changePercent.toFixed(2)}%
    </span>
  )
}

export default TrendBadge
