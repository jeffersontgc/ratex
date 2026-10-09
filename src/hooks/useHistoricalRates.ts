"use client"

import { useState, useEffect } from 'react'
import { PairHistoryData } from '../services/historyRates.service'

export interface UseHistoricalRatesReturn {
  historyData: Record<string, PairHistoryData>
  isLoading: boolean
  error: string | null
}

export function useHistoricalRates(
  base = 'USD',
  symbols: string[] = ['EUR', 'GBP', 'MXN', 'CAD', 'JPY', 'BRL'],
  days = 7
): UseHistoricalRatesReturn {
  const [historyData, setHistoryData] = useState<Record<string, PairHistoryData>>({})
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const symbolsKey = symbols.sort().join(',')

  useEffect(() => {
    let isCancelled = false
    setIsLoading(true)

    const fetchHistory = async () => {
      try {
        const query = new URLSearchParams({
          base,
          symbols: symbolsKey,
          days: days.toString(),
        })

        const res = await fetch(`/api/history?${query.toString()}`)
        if (!res.ok) {
          throw new Error(`Error HTTP ${res.status}`)
        }

        const data = await res.json()
        if (!isCancelled && data.success && data.history) {
          setHistoryData(data.history)
          setIsLoading(false)
        }
      } catch (err) {
        if (!isCancelled) {
          console.warn('No se pudo cargar el historial:', err)
          setError(err instanceof Error ? err.message : 'Error al cargar historial')
          setIsLoading(false)
        }
      }
    }

    fetchHistory()

    return () => {
      isCancelled = true
    }
  }, [base, symbolsKey, days])

  return { historyData, isLoading, error }
}
