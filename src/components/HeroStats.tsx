import React from 'react'
import { HERO_STATS } from '../utils/data'

export interface HeroStatsProps {
  className?: string
}

const HIGHLIGHTED_STAT_ID = 'margin'

const HeroStats = ({ className = '' }: HeroStatsProps): React.JSX.Element => {
  return (
    <dl className={`grid grid-cols-3 gap-3 sm:gap-4 ${className}`}>
      {HERO_STATS.map((stat) => {
        const isHighlighted = stat.id === HIGHLIGHTED_STAT_ID
        return (
          <div
            key={stat.id}
            className={`flex flex-col justify-between rounded-3xl p-4 sm:p-6 ${
              isHighlighted ? 'bg-lime text-forest' : 'tile'
            }`}
          >
            <dt className={`text-xs leading-snug sm:text-sm ${isHighlighted ? 'text-forest' : 'text-ink-3'}`}>
              {stat.label}
            </dt>
            <dd className="font-display mt-6 text-3xl font-semibold leading-none tabular-nums sm:mt-10 sm:text-5xl">
              {stat.value}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export default HeroStats
