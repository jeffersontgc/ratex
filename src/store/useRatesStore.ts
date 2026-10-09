"use client"

import { create } from 'zustand'
import {
  ProviderId,
  ProviderStatus,
  PROVIDERS_CONFIG,
} from '../types/provider.types'
import { DEFAULT_BASE_CURRENCY, FALLBACK_RATES_DATE } from '../utils/constants'
import { fetchRatesByProvider } from '../services/providerRates.service'

const STORAGE_KEY_PROVIDER = 'coinvert_active_provider'
const STORAGE_KEY_SIMULATED_LIMITS = 'coinvert_simulated_limits'

export interface RatesStoreState {
  activeProviderId: ProviderId
  rates: Record<string, number>
  date: string
  base: string
  isLoading: boolean
  error: string | null
  providerStatuses: Record<ProviderId, ProviderStatus>
  simulatedLimits: Record<ProviderId, boolean>

  // Actions
  setInitialRates: (
    rates: Record<string, number>,
    date: string,
    base?: string
  ) => void
  switchProvider: (providerId: ProviderId) => Promise<boolean>
  toggleSimulatedLimit: (providerId: ProviderId) => void
  resetSimulatedLimit: (providerId: ProviderId) => void
  refreshRates: () => Promise<void>
  getActiveProviderInfo: () => (typeof PROVIDERS_CONFIG)[ProviderId]
}

const getInitialStatuses = (
  simulated: Record<ProviderId, boolean>
): Record<ProviderId, ProviderStatus> => ({
  frankfurter: {
    isAvailable: true,
    isLimitReached: false,
    statusLabel: 'Disponible (Ilimitado)',
  },
  currency_api: {
    isAvailable: true,
    isLimitReached: false,
    statusLabel: 'Disponible (Ilimitado CDN)',
  },
  exchangerate_api: {
    isAvailable: !simulated.exchangerate_api,
    isLimitReached: !!simulated.exchangerate_api,
    statusLabel: simulated.exchangerate_api
      ? 'Límite alcanzado'
      : 'Disponible (1,500 req/mes)',
    usedRequests: simulated.exchangerate_api ? 1500 : 342,
    maxLimit: 1500,
  },
  local_cache: {
    isAvailable: true,
    isLimitReached: false,
    statusLabel: 'Disponible (Offline)',
  },
})

export const useRatesStore = create<RatesStoreState>((set, get) => {
  // Load saved simulated limits from localStorage if available
  let initialSimulated: Record<ProviderId, boolean> = {
    frankfurter: false,
    currency_api: false,
    exchangerate_api: false,
    local_cache: false,
  }

  let savedProvider: ProviderId = 'frankfurter'

  if (typeof window !== 'undefined') {
    try {
      const storedLimit = localStorage.getItem(STORAGE_KEY_SIMULATED_LIMITS)
      if (storedLimit) {
        initialSimulated = { ...initialSimulated, ...JSON.parse(storedLimit) }
      }
      const storedProv = localStorage.getItem(STORAGE_KEY_PROVIDER) as ProviderId
      if (storedProv && PROVIDERS_CONFIG[storedProv]) {
        savedProvider = storedProv
      }
    } catch {
      // Ignore localStorage errors
    }
  }

  return {
    activeProviderId: savedProvider,
    rates: {},
    date: FALLBACK_RATES_DATE,
    base: DEFAULT_BASE_CURRENCY,
    isLoading: false,
    error: null,
    simulatedLimits: initialSimulated,
    providerStatuses: getInitialStatuses(initialSimulated),

    getActiveProviderInfo: () => {
      const { activeProviderId } = get()
      return PROVIDERS_CONFIG[activeProviderId] || PROVIDERS_CONFIG.frankfurter
    },

    setInitialRates: (rates, date, base = DEFAULT_BASE_CURRENCY) => {
      const currentRates = get().rates
      // Only set if not already loaded or empty
      if (Object.keys(currentRates).length === 0) {
        set({
          rates,
          date,
          base,
        })
      }
    },

    switchProvider: async (providerId: ProviderId): Promise<boolean> => {
      const { simulatedLimits, base, rates: currentRates } = get()

      // Check if simulated limit is active for this provider
      if (simulatedLimits[providerId]) {
        set((state) => ({
          error: `El proveedor ${PROVIDERS_CONFIG[providerId].name} ha alcanzado su límite de cuota.`,
          providerStatuses: {
            ...state.providerStatuses,
            [providerId]: {
              ...state.providerStatuses[providerId],
              isAvailable: false,
              isLimitReached: true,
              statusLabel: 'Límite alcanzado',
            },
          },
        }))
        return false
      }

      set({ isLoading: true, error: null })

      try {
        let fetchedData = null
        let isLimitReached = false
        let errorMessage: string | undefined

        // First attempt via Next.js internal API route
        try {
          const res = await fetch(
            `/api/rates?provider=${providerId}&base=${encodeURIComponent(base)}`
          )
          const json = await res.json()

          if (res.status === 429 || json.isLimitReached) {
            isLimitReached = true
            errorMessage = json.error || 'Límite de peticiones alcanzado'
          } else if (res.ok && json.success && json.rates) {
            fetchedData = {
              rates: json.rates,
              date: json.date,
              base: json.base || base,
            }
          }
        } catch {
          // If internal route failed (e.g., offline or network glitch), fetch directly
        }

        // Direct client-side fetch fallback if internal route didn't return data
        if (!fetchedData && !isLimitReached) {
          const directResult = await fetchRatesByProvider(providerId, base)
          if (directResult.isLimitReached) {
            isLimitReached = true
            errorMessage = directResult.error || 'Límite de peticiones alcanzado'
          } else if (directResult.data?.rates) {
            fetchedData = {
              rates: directResult.data.rates,
              date: directResult.data.date,
              base: directResult.data.base,
            }
          }
        }

        if (isLimitReached) {
          set((state) => ({
            isLoading: false,
            error: `Límite alcanzado en ${PROVIDERS_CONFIG[providerId].name}. ${errorMessage || ''}`,
            providerStatuses: {
              ...state.providerStatuses,
              [providerId]: {
                ...state.providerStatuses[providerId],
                isAvailable: false,
                isLimitReached: true,
                statusLabel: 'Límite alcanzado',
                errorMessage,
              },
            },
          }))
          return false
        }

        if (fetchedData) {
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(STORAGE_KEY_PROVIDER, providerId)
            } catch {
              // Ignore
            }
          }

          set((state) => ({
            activeProviderId: providerId,
            rates: fetchedData.rates,
            date: fetchedData.date,
            base: fetchedData.base,
            isLoading: false,
            error: null,
            providerStatuses: {
              ...state.providerStatuses,
              [providerId]: {
                ...state.providerStatuses[providerId],
                isAvailable: true,
                isLimitReached: false,
                statusLabel: PROVIDERS_CONFIG[providerId].hasRateLimit
                  ? 'Disponible (1,500 req/mes)'
                  : 'Disponible (Ilimitado)',
                lastChecked: new Date().toLocaleTimeString(),
              },
            },
          }))
          return true
        }

        // If both failed but no limit reached, fallback to current rates
        set({
          isLoading: false,
          error: `No fue posible conectar con ${PROVIDERS_CONFIG[providerId].name}. Manteniendo datos previos.`,
        })
        return false
      } catch (err) {
        set({
          isLoading: false,
          error:
            err instanceof Error
              ? err.message
              : 'Error al cambiar de proveedor de tasas',
        })
        return false
      }
    },

    toggleSimulatedLimit: (providerId: ProviderId) => {
      set((state) => {
        const nextValue = !state.simulatedLimits[providerId]
        const updatedSimulated = {
          ...state.simulatedLimits,
          [providerId]: nextValue,
        }

        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(
              STORAGE_KEY_SIMULATED_LIMITS,
              JSON.stringify(updatedSimulated)
            )
          } catch {
            // Ignore
          }
        }

        const isLimit = nextValue
        const updatedStatuses = {
          ...state.providerStatuses,
          [providerId]: {
            ...state.providerStatuses[providerId],
            isAvailable: !isLimit,
            isLimitReached: isLimit,
            statusLabel: isLimit
              ? 'Límite alcanzado'
              : PROVIDERS_CONFIG[providerId].hasRateLimit
                ? 'Disponible (1,500 req/mes)'
                : 'Disponible (Ilimitado)',
            usedRequests: isLimit ? 1500 : 342,
          },
        }

        // If the active provider is the one whose limit was triggered, switch to frankfurter
        let newActiveProvider = state.activeProviderId
        let newError = state.error

        if (isLimit && state.activeProviderId === providerId) {
          newError = `Límite alcanzado para ${PROVIDERS_CONFIG[providerId].name}. Se recomienda cambiar a Frankfurter o Currency CDN.`
        }

        return {
          simulatedLimits: updatedSimulated,
          providerStatuses: updatedStatuses,
          activeProviderId: newActiveProvider,
          error: newError,
        }
      })
    },

    resetSimulatedLimit: (providerId: ProviderId) => {
      set((state) => {
        const updatedSimulated = {
          ...state.simulatedLimits,
          [providerId]: false,
        }

        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(
              STORAGE_KEY_SIMULATED_LIMITS,
              JSON.stringify(updatedSimulated)
            )
          } catch {
            // Ignore
          }
        }

        return {
          simulatedLimits: updatedSimulated,
          providerStatuses: {
            ...state.providerStatuses,
            [providerId]: {
              ...state.providerStatuses[providerId],
              isAvailable: true,
              isLimitReached: false,
              statusLabel: PROVIDERS_CONFIG[providerId].hasRateLimit
                ? 'Disponible (1,500 req/mes)'
                : 'Disponible (Ilimitado)',
              usedRequests: 342,
            },
          },
          error: null,
        }
      })
    },

    refreshRates: async () => {
      const { activeProviderId, switchProvider } = get()
      await switchProvider(activeProviderId)
    },
  }
})
