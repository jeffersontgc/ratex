import type { HistoricalRatePoint } from '../services/historyRates.service'

export const CHART_VIEWBOX = { width: 800, height: 280, paddingX: 8, paddingY: 24 } as const

export interface ChartCoordinate {
  x: number
  y: number
}

export interface ChartPaths {
  line: string
  area: string
  coordinates: ChartCoordinate[]
}

const EMPTY_PATHS: ChartPaths = { line: '', area: '', coordinates: [] }

/**
 * Proyecta la serie histórica al viewBox del SVG y devuelve la línea, el área y los puntos.
 */
export const buildChartPaths = (
  points: readonly HistoricalRatePoint[],
  minRate: number,
  maxRate: number,
): ChartPaths => {
  if (points.length < 2) return EMPTY_PATHS

  const range = maxRate - minRate || 1
  const drawableWidth = CHART_VIEWBOX.width - CHART_VIEWBOX.paddingX * 2
  const drawableHeight = CHART_VIEWBOX.height - CHART_VIEWBOX.paddingY * 2

  const coordinates = points.map((point, index) => ({
    x: CHART_VIEWBOX.paddingX + (index / (points.length - 1)) * drawableWidth,
    y: CHART_VIEWBOX.paddingY + (1 - (point.rate - minRate) / range) * drawableHeight,
  }))

  const line = coordinates
    .map((coordinate, index) => `${index === 0 ? 'M' : 'L'} ${coordinate.x} ${coordinate.y}`)
    .join(' ')

  const bottomY = CHART_VIEWBOX.height - CHART_VIEWBOX.paddingY
  const firstX = coordinates[0]?.x ?? CHART_VIEWBOX.paddingX
  const lastX = coordinates[coordinates.length - 1]?.x ?? CHART_VIEWBOX.width - CHART_VIEWBOX.paddingX
  const area = `${line} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`

  return { line, area, coordinates }
}

/**
 * Índice del punto más cercano a una posición horizontal relativa (0–1) dentro del gráfico.
 */
export const getNearestPointIndex = (relativeX: number, pointCount: number): number => {
  const clamped = Math.min(Math.max(relativeX, 0), 1)
  return Math.round(clamped * (pointCount - 1))
}
