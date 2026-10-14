"use client"

import React, { useCallback, useState } from 'react'
import { ArrowLeftRight, Check, ImageUp, ReceiptText, ScanLine, X } from 'lucide-react'
import { usePriceScanner } from '../../hooks/usePriceScanner'
import { formatCurrencyAmount } from '../../utils/util'
import ScannerGalleryButton from './ScannerGalleryButton'
import ScannerPairSheet from './ScannerPairSheet'
import ScannerStatusOverlay from './ScannerStatusOverlay'
import type { PickerTarget, ScannerViewProps } from './scanner.types'

const PAIR_BUTTON_CLASSES =
  'font-display min-h-11 cursor-pointer rounded-full border border-dashed border-line-strong px-4 text-lg font-semibold text-ink hover:border-ink'

/**
 * Propuesta 2 · «Ticket»: cámara arriba y un ticket de compra abajo que acumula
 * cada precio escaneado con su conversión y un total. Pensada para ir de compras.
 */
const ReceiptScanner = ({ onClose }: ScannerViewProps): React.JSX.Element => {
  const { bindVideo, ...scanner } = usePriceScanner({ onApplied: onClose, isAutoScanInitiallyOn: false })
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null)
  const handleClosePicker = useCallback(() => setPickerTarget(null), [setPickerTarget])

  const historyTotal = scanner.scanHistory.reduce((total, price) => total + price.amount, 0)

  return (
    <div className="flex h-full w-full flex-col bg-paper text-ink">
      {/* ── Visor ── */}
      <div className="relative h-[46dvh] shrink-0 overflow-hidden rounded-b-[2rem] bg-night">
        <video ref={bindVideo} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />

        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),16px)]">
          <p className="flex items-center gap-2 rounded-full bg-surface/90 px-3 py-2 text-sm font-semibold backdrop-blur">
            <ReceiptText className="h-4 w-4 text-forest" aria-hidden="true" />
            Modo compras
          </p>
          <button type="button" onClick={onClose} aria-label="Cerrar escáner" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-surface/90 backdrop-blur">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={scanner.scanNow}
          aria-label="Escanear ahora"
          className="absolute left-1/2 top-1/2 z-10 h-[36vmin] max-h-[60%] w-[56vmin] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-2xl border-2 border-dashed border-white/80"
        >
          <span className={`absolute inset-x-0 -bottom-9 mx-auto w-fit rounded-full px-3 py-1 text-xs font-semibold ${scanner.hasJustDetected ? 'bg-lime text-forest' : 'bg-black/60 text-white'}`}>
            {scanner.isScanning ? 'Leyendo…' : 'Toca para añadir'}
          </span>
        </button>

        <ScannerStatusOverlay status={scanner.cameraStatus} errorMessage={scanner.cameraErrorMessage} tone="dark" onRetry={scanner.retryCamera} onFileSelected={scanner.scanImageFile} />
      </div>

      {/* ── Ticket ── */}
      <section aria-labelledby="receipt-title" className="flex min-h-0 flex-1 flex-col px-4 pt-4 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="flex items-center justify-between gap-2">
          <h2 id="receipt-title" className="font-display text-xl font-semibold">Tu ticket</h2>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setPickerTarget('from')} className={PAIR_BUTTON_CLASSES}>{scanner.fromCurrency}</button>
            <button type="button" onClick={scanner.swapCurrencies} aria-label="Invertir divisas" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink-3 hover:text-ink">
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setPickerTarget('to')} className={PAIR_BUTTON_CLASSES}>{scanner.toCurrency}</button>
          </div>
        </div>

        <ol aria-live="polite" className="mt-3 flex-1 overflow-y-auto border-y-2 border-dashed border-line-strong">
          {scanner.scanHistory.length === 0 && (
            <li className="py-10 text-center text-sm text-ink-3">
              <ScanLine className="mx-auto mb-2 h-6 w-6" aria-hidden="true" />
              Cada precio que escanees aparecerá aquí con su conversión.
            </li>
          )}
          {scanner.scanHistory.map((price, index) => {
            const isSelected = price.id === scanner.selectedPriceId
            return (
              <li key={price.id} className="border-b border-dashed border-line last:border-b-0">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => scanner.selectPrice(price.id)}
                  className={`flex min-h-14 w-full cursor-pointer items-center gap-3 px-2 text-left tabular-nums ${isSelected ? 'bg-lime-soft' : 'hover:bg-sunken'}`}
                >
                  <span className="w-6 text-xs text-ink-3">{String(scanner.scanHistory.length - index).padStart(2, '0')}</span>
                  <span className="flex-1 text-ink-2">{formatCurrencyAmount(price.amount)} {scanner.fromCurrency}</span>
                  <span className="font-display text-lg font-semibold">{formatCurrencyAmount(scanner.convertAmount(price.amount))}</span>
                  {isSelected && <Check className="h-4 w-4 text-forest" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ol>

        <div className="flex items-end justify-between py-3 tabular-nums">
          <span className="text-sm text-ink-3">Total estimado ({scanner.scanHistory.length})</span>
          <span className="font-display text-3xl font-semibold">
            {formatCurrencyAmount(scanner.convertAmount(historyTotal))} <span className="text-base text-ink-3">{scanner.toCurrency}</span>
          </span>
        </div>

        <div className="flex gap-2 pb-[max(env(safe-area-inset-bottom),16px)]">
          <ScannerGalleryButton onFileSelected={scanner.scanImageFile} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line-strong">
            <ImageUp className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">Subir foto</span>
          </ScannerGalleryButton>
          <button
            type="button"
            onClick={scanner.applyToConverter}
            disabled={scanner.currentAmount === null}
            className="min-h-14 flex-1 cursor-pointer rounded-full bg-forest font-semibold text-forest-ink hover:bg-forest-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Llevar el seleccionado al conversor
          </button>
        </div>
        {scanner.scanError && <p role="alert" className="pb-3 text-sm text-down">{scanner.scanError}</p>}
      </section>

      <ScannerPairSheet
        target={pickerTarget}
        fromCurrency={scanner.fromCurrency}
        toCurrency={scanner.toCurrency}
        onSelectFrom={scanner.setFromCurrency}
        onSelectTo={scanner.setToCurrency}
        tone="light"
        onClose={handleClosePicker}
      />
    </div>
  )
}

export default ReceiptScanner
