"use client"

import React, { useCallback, useState } from 'react'
import { ArrowRight, ImageUp, SwitchCamera, X, Zap } from 'lucide-react'
import { usePriceScanner } from '../../hooks/usePriceScanner'
import { formatCurrencyAmount, getCurrencyMeta } from '../../utils/util'
import FlagIcon from '../FlagIcon'
import ScannerGalleryButton from './ScannerGalleryButton'
import ScannerPairSheet from './ScannerPairSheet'
import ScannerStatusOverlay from './ScannerStatusOverlay'
import type { PickerTarget, ScannerViewProps } from './scanner.types'

const RETICLE_CORNERS = [
  'left-0 top-0 border-l-4 border-t-4 rounded-tl-[2rem]',
  'right-0 top-0 border-r-4 border-t-4 rounded-tr-[2rem]',
  'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-[2rem]',
  'bottom-0 right-0 border-b-4 border-r-4 rounded-br-[2rem]',
] as const

const GLASS_BUTTON_CLASSES =
  'flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/60'

/**
 * Propuesta 1 · «Lente»: cámara a pantalla completa y una tarjeta blanca inferior
 * con el lenguaje Bento Light del sitio. La más cercana a la marca.
 */
const LensScanner = ({ onClose }: ScannerViewProps): React.JSX.Element => {
  const { bindVideo, ...scanner } = usePriceScanner({ onApplied: onClose })
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null)
  const handleClosePicker = useCallback(() => setPickerTarget(null), [setPickerTarget])
  const fromMeta = getCurrencyMeta(scanner.fromCurrency)
  const toMeta = getCurrencyMeta(scanner.toCurrency)
  const hasResult = scanner.currentAmount !== null && scanner.convertedAmount !== null

  return (
    <div className="relative h-full w-full bg-night text-white">
      <video ref={bindVideo} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />

      {/* ── Barra superior ── */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-[max(env(safe-area-inset-top),16px)]">
        <button type="button" onClick={onClose} aria-label="Cerrar escáner" className={GLASS_BUTTON_CLASSES}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="flex gap-2">
          {scanner.hasTorch && (
            <button
              type="button"
              onClick={scanner.toggleTorch}
              aria-label="Linterna"
              aria-pressed={scanner.isTorchOn}
              className={`${GLASS_BUTTON_CLASSES} ${scanner.isTorchOn ? '!bg-lime !text-forest' : ''}`}
            >
              <Zap className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <button type="button" onClick={scanner.toggleFacingMode} aria-label="Cambiar cámara" className={GLASS_BUTTON_CLASSES}>
            <SwitchCamera className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ── Retícula: toca para escanear ahora ── */}
      <button
        type="button"
        onClick={scanner.scanNow}
        aria-label="Escanear ahora"
        className="absolute left-1/2 top-1/2 z-10 h-[40vmin] w-[40vmin] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-[2rem]"
      >
        {RETICLE_CORNERS.map((corner) => (
          <span key={corner} aria-hidden="true" className={`absolute h-10 w-10 border-lime transition-transform duration-300 ${corner} ${scanner.hasJustDetected ? 'scale-90' : ''}`} />
        ))}
        {scanner.isScanning && <span aria-hidden="true" className="absolute inset-x-6 top-1/2 h-0.5 animate-pulse rounded-full bg-lime" />}
      </button>

      {/* ── Tarjeta de resultado ── */}
      <section
        aria-live="polite"
        className="absolute inset-x-0 bottom-0 z-20 rounded-t-[2rem] bg-surface p-5 pb-[max(env(safe-area-inset-bottom),20px)] text-ink shadow-lift sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[420px] sm:-translate-x-1/2 sm:rounded-[2rem]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-full bg-sunken p-1">
            <button type="button" onClick={() => setPickerTarget('from')} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3 font-display font-semibold hover:bg-surface">
              <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="sm" className="!h-5 !w-5 rounded-full" />
              {scanner.fromCurrency}
            </button>
            <button type="button" onClick={scanner.swapCurrencies} aria-label="Invertir divisas" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ink-3 hover:bg-surface hover:text-ink">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setPickerTarget('to')} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3 font-display font-semibold hover:bg-surface">
              <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="sm" className="!h-5 !w-5 rounded-full" />
              {scanner.toCurrency}
            </button>
          </div>
          <ScannerGalleryButton onFileSelected={scanner.scanImageFile} className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink">
            <ImageUp className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">Subir foto</span>
          </ScannerGalleryButton>
        </div>

        {hasResult ? (
          <div className="mt-5">
            <p className="text-sm text-ink-3 tabular-nums">
              {fromMeta.symbol} {formatCurrencyAmount(scanner.currentAmount ?? 0)} {scanner.fromCurrency} detectado
            </p>
            <p className="font-display mt-1 text-5xl font-semibold leading-none tabular-nums text-forest">
              {formatCurrencyAmount(scanner.convertedAmount ?? 0)}
              <span className="ml-2 text-lg font-medium text-ink-3">{scanner.toCurrency}</span>
            </p>
            <button
              type="button"
              onClick={scanner.applyToConverter}
              className="mt-5 flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest font-semibold text-forest-ink transition-colors hover:bg-forest-2"
            >
              Usar en el conversor
              <ArrowRight className="h-4 w-4 text-lime" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl bg-sunken p-4">
            <p className="font-display text-lg font-semibold">Apunta a un precio</p>
            <p className="mt-1 text-sm text-ink-3">
              {scanner.isScanning ? 'Leyendo la etiqueta…' : 'Encuádralo dentro del marco verde o toca el marco para leerlo ahora.'}
            </p>
          </div>
        )}
        {scanner.scanError && <p role="alert" className="mt-3 text-sm text-down">{scanner.scanError}</p>}
      </section>

      <ScannerStatusOverlay status={scanner.cameraStatus} errorMessage={scanner.cameraErrorMessage} tone="light" onRetry={scanner.retryCamera} onFileSelected={scanner.scanImageFile} />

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

export default LensScanner
