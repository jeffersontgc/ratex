"use client"

import React from 'react'
import ScannerCurrencySheet, { type ScannerTone } from './ScannerCurrencySheet'
import type { PickerTarget } from './scanner.types'

export interface ScannerPairSheetProps {
  target: PickerTarget
  fromCurrency: string
  toCurrency: string
  onSelectFrom: (code: string) => void
  onSelectTo: (code: string) => void
  tone: ScannerTone
  onClose: () => void
}

/**
 * Abre el selector de divisa para el origen o el destino del par del escáner.
 */
const ScannerPairSheet = ({
  target,
  fromCurrency,
  toCurrency,
  onSelectFrom,
  onSelectTo,
  tone,
  onClose,
}: ScannerPairSheetProps): React.JSX.Element | null => {
  if (!target) return null
  const isFrom = target === 'from'

  return (
    <ScannerCurrencySheet
      title={isFrom ? 'Moneda del precio' : 'Convertir a'}
      value={isFrom ? fromCurrency : toCurrency}
      tone={tone}
      onSelect={isFrom ? onSelectFrom : onSelectTo}
      onClose={onClose}
    />
  )
}

export default ScannerPairSheet
