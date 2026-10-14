"use client"

import React, { useMemo } from 'react'
import type { HistoricalRatePoint } from '../services/historyRates.service'
import { CHART_VIEWBOX, buildChartPaths, getNearestPointIndex } from './HistoryChart.helpers'

export interface HistoryChartProps {
  points: readonly HistoricalRatePoint[]
  minRate: number
  maxRate: number
  isPositive: boolean
  activeIndex: number | null
  onActiveIndexChange: (index: number | null) => void
  label: string
}

const GRID_FRACTIONS = [0, 0.5, 1] as const

const HistoryChart = ({
  points,
  minRate,
  maxRate,
  isPositive,
  activeIndex,
  onActiveIndexChange,
  label,
}: HistoryChartProps): React.JSX.Element => {
  const paths = useMemo(() => buildChartPaths(points, minRate, maxRate), [points, minRate, maxRate])
  const trendColor = isPositive ? 'var(--rx-up)' : 'var(--rx-down)'
  const activeCoordinate = activeIndex !== null ? paths.coordinates[activeIndex] : undefined
  const gradientId = isPositive ? 'history-fill-up' : 'history-fill-down'

  // Pointer events cubren ratón y táctil con el mismo handler
  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>): void => {
    const bounds = event.currentTarget.getBoundingClientRect()
    onActiveIndexChange(getNearestPointIndex((event.clientX - bounds.left) / bounds.width, points.length))
  }

  return (
    <div className="relative h-full w-full">
      <svg
        viewBox={`0 0 ${CHART_VIEWBOX.width} ${CHART_VIEWBOX.height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
        className="h-full w-full touch-pan-y overflow-visible"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => onActiveIndexChange(null)}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={trendColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={trendColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {GRID_FRACTIONS.map((fraction) => {
          const y = CHART_VIEWBOX.paddingY + fraction * (CHART_VIEWBOX.height - CHART_VIEWBOX.paddingY * 2)
          return (
            <line
              key={fraction}
              x1={0}
              x2={CHART_VIEWBOX.width}
              y1={y}
              y2={y}
              stroke="var(--rx-line)"
              strokeDasharray="4 6"
              vectorEffect="non-scaling-stroke"
            />
          )
        })}

        <path d={paths.area} fill={`url(#${gradientId})`} />
        <path
          d={paths.line}
          fill="none"
          stroke={trendColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {activeCoordinate && (
          <g aria-hidden="true">
            <line
              x1={activeCoordinate.x}
              x2={activeCoordinate.x}
              y1={0}
              y2={CHART_VIEWBOX.height}
              stroke="var(--rx-ink)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        )}
      </svg>

      {/* El punto activo va en HTML: con preserveAspectRatio="none" un círculo SVG se deformaría */}
      {activeCoordinate && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-lime"
          style={{
            left: `${(activeCoordinate.x / CHART_VIEWBOX.width) * 100}%`,
            top: `${(activeCoordinate.y / CHART_VIEWBOX.height) * 100}%`,
          }}
        />
      )}
    </div>
  )
}

export default HistoryChart
