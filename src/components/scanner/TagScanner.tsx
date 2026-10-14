"use client"

import React, { useCallback, useState } from 'react'
import { ArrowLeftRight, Check, ImageUp, SwitchCamera, X, Zap } from 'lucide-react'
import { usePriceScanner } from '../../hooks/usePriceScanner'
import { formatCurrencyAmount, getCurrencyMeta } from '../../utils/util'
import ScannerGalleryButton from './ScannerGalleryButton'
import ScannerPairSheet from './ScannerPairSheet'
import ScannerStatusOverlay from './ScannerStatusOverlay'
import type { PickerTarget, ScannerViewProps } from './scanner.types'

const MAX_ALTERNATIVES = 4
const ROUND_CONTROL_CLASSES =
  'flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25'

/**
 * Propuesta 3 · «Etiqueta»: realidad aumentada. El resultado cuelga del visor como
 * una etiqueta de precio física y, si el OCR dudó, ofrece las otras lecturas.
 */
const TagScanner = ({ onClose }: ScannerViewProps): React.JSX.Element => {
  const { bindVideo, ...scanner } = usePriceScanner({ onApplied: onClose })
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null)
  const handleClosePicker = useCallback(() => setPickerTarget(null), [setPickerTarget])
  const toMeta = getCurrencyMeta(scanner.toCurrency)
  const alternatives = scanner.detectedPrices.filter((price) => price.id !== scanner.selectedPriceId).slice(0, MAX_ALTERNATIVES)
  const hasResult = scanner.currentAmount !== null && scanner.convertedAmount !== null

  return (
    <div className="relative h-full w-full bg-night text-white">
      <video ref={bindVideo} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,color-mix(in_srgb,var(--rx-night)_60%,transparent)_100%)]" />

      {/* ── Par de divisas ── */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-[max(env(safe-area-inset-top),16px)]">
        <button type="button" onClick={onClose} aria-label="Cerrar escáner" className={ROUND_CONTROL_CLASSES}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="flex items-center rounded-full bg-black/45 p-1 backdrop-blur-md">
          <button type="button" onClick={() => setPickerTarget('from')} className="font-display min-h-10 cursor-pointer rounded-full px-4 font-semibold hover:bg-white/10">
            {scanner.fromCurrency}
          </button>
          <button type="button" onClick={scanner.swapCurrencies} aria-label="Invertir divisas" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-lime hover:bg-white/10">
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setPickerTarget('to')} className="font-display min-h-10 cursor-pointer rounded-full px-4 font-semibold hover:bg-white/10">
            {scanner.toCurrency}
          </button>
        </div>
        <span className="w-12" aria-hidden="true" />
      </div>

      {/* ── Visor + etiqueta colgante ── */}
      <div className="absolute left-1/2 top-[calc(50%-19vmin)] z-10 flex -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={scanner.scanNow}
          aria-label="Escanear ahora"
          className={`relative h-[38vmin] w-[38vmin] cursor-pointer rounded-full border-2 transition-colors ${scanner.isScanning ? 'border-lime' : 'border-white/70'}`}
        >
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime" />
        </button>

        <span aria-hidden="true" className="h-10 w-px bg-white/70" />

        <div aria-live="polite" className={`origin-top transition-transform duration-300 ${scanner.hasJustDetected ? 'rotate-2 scale-105' : '-rotate-2'}`}>
          {hasResult ? (
            <button
              type="button"
              onClick={scanner.applyToConverter}
              aria-label={`Usar ${formatCurrencyAmount(scanner.convertedAmount ?? 0)} ${scanner.toCurrency} en el conversor`}
              className="relative flex cursor-pointer flex-col items-center rounded-2xl bg-lime px-6 pb-4 pt-6 text-forest shadow-lift"
            >
              <span aria-hidden="true" className="absolute top-2 h-2.5 w-2.5 rounded-full bg-night" />
              <span className="text-xs font-semibold tabular-nums opacity-80">
                {formatCurrencyAmount(scanner.currentAmount ?? 0)} {scanner.fromCurrency}
              </span>
              <span className="font-display text-4xl font-bold leading-tight tabular-nums">
                {toMeta.symbol}
                {formatCurrencyAmount(scanner.convertedAmount ?? 0)}
              </span>
              <span className="mt-1 flex items-center gap-1 text-xs font-semibold">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Toca para usarlo
              </span>
            </button>
          ) : (
            <p className="rounded-2xl bg-white/90 px-5 py-3 text-center text-sm font-semibold text-ink shadow-lift">
              {scanner.isScanning ? 'Leyendo…' : 'Centra el precio en el círculo'}
            </p>
          )}
        </div>
      </div>

      {/* ── Lecturas alternativas ── */}
      {alternatives.length > 0 && (
        <div className="absolute inset-x-0 bottom-36 z-20 px-4 text-center">
          <p className="text-xs font-medium text-white/80">¿Era otro número?</p>
          <div className="no-scrollbar mt-2 flex justify-center gap-2 overflow-x-auto">
            {alternatives.map((price) => (
              <button
                key={price.id}
                type="button"
                onClick={() => scanner.selectPrice(price.id)}
                className="min-h-10 shrink-0 cursor-pointer rounded-full bg-black/55 px-4 text-sm font-semibold tabular-nums backdrop-blur-md hover:bg-black/75"
              >
                {formatCurrencyAmount(price.amount)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Controles tipo cámara ── */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-8 pb-[max(env(safe-area-inset-bottom),24px)]">
        <ScannerGalleryButton onFileSelected={scanner.scanImageFile} className={ROUND_CONTROL_CLASSES}>
          <ImageUp className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only">Subir foto</span>
        </ScannerGalleryButton>
        <button
          type="button"
          onClick={scanner.scanNow}
          aria-label="Escanear ahora"
          className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border-4 border-white"
        >
          <span className={`h-14 w-14 rounded-full transition-colors ${scanner.isScanning ? 'animate-pulse bg-lime' : 'bg-white'}`} />
        </button>
        {scanner.hasTorch ? (
          <button type="button" onClick={scanner.toggleTorch} aria-label="Linterna" aria-pressed={scanner.isTorchOn} className={`${ROUND_CONTROL_CLASSES} ${scanner.isTorchOn ? '!bg-lime !text-forest' : ''}`}>
            <Zap className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <button type="button" onClick={scanner.toggleFacingMode} aria-label="Cambiar cámara" className={ROUND_CONTROL_CLASSES}>
            <SwitchCamera className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <ScannerStatusOverlay status={scanner.cameraStatus} errorMessage={scanner.cameraErrorMessage} tone="dark" onRetry={scanner.retryCamera} onFileSelected={scanner.scanImageFile} />
      <ScannerPairSheet
        target={pickerTarget}
        fromCurrency={scanner.fromCurrency}
        toCurrency={scanner.toCurrency}
        onSelectFrom={scanner.setFromCurrency}
        onSelectTo={scanner.setToCurrency}
        tone="dark"
        onClose={handleClosePicker}
      />
    </div>
  )
}

export default TagScanner
