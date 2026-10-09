import { create } from 'zustand'
import {
  DEFAULT_AMOUNT,
  DEFAULT_BASE_CURRENCY,
  DEFAULT_TARGET_CURRENCY,
} from '../utils/constants'

export interface ConverterState {
  amount: number
  sourceCurrency: string
  targetCurrency: string
}

export interface ConverterActions {
  setAmount: (amount: number) => void
  setSourceCurrency: (code: string) => void
  setTargetCurrency: (code: string) => void
  swapCurrencies: () => void
  resetToDefaults: () => void
}

export type ConverterStore = ConverterState & ConverterActions

export const useConverterStore = create<ConverterStore>((set) => ({
  amount: DEFAULT_AMOUNT,
  sourceCurrency: DEFAULT_BASE_CURRENCY,
  targetCurrency: DEFAULT_TARGET_CURRENCY,

  setAmount: (amount: number): void => {
    set({ amount })
  },

  setSourceCurrency: (code: string): void => {
    set({ sourceCurrency: code.toUpperCase() })
  },

  setTargetCurrency: (code: string): void => {
    set({ targetCurrency: code.toUpperCase() })
  },

  swapCurrencies: (): void => {
    set((state: ConverterState): Partial<ConverterState> => ({
      sourceCurrency: state.targetCurrency,
      targetCurrency: state.sourceCurrency,
    }))
  },

  resetToDefaults: (): void => {
    set({
      amount: DEFAULT_AMOUNT,
      sourceCurrency: DEFAULT_BASE_CURRENCY,
      targetCurrency: DEFAULT_TARGET_CURRENCY,
    })
  },
}))
