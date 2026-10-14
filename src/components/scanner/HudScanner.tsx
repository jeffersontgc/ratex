"use client"

import React, { useCallback, useState } from 'react'
import { ChevronDown, ImageUp, SwitchCamera, X, Zap } from 'lucide-react'
import { usePriceScanner } from '../../hooks/usePriceScanner'
import { SCANNER_QUICK_TARGETS } from '../../utils/data'
import { formatCurrencyAmount, formatExchangeRate } from '../../utils/util'
import SegmentedControl from '../SegmentedControl'
import ScannerGalleryButton from './ScannerGalleryButton'
import ScannerPairSheet from './ScannerPairSheet'
import ScannerStatusOverlay from './ScannerStatusOverlay'
import type { PickerTarget, ScannerViewProps } from './scanner.types'

type ScanMode = 'auto' | 'manual'

const SCAN_MODE_OPTIONS: readonly { id: ScanMode; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'manual', label: 'Manual' },
]

const HUD_ICON_BUTTON_CLASSES =
  'flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white'

/**
 * Propuesta 5 · «HUD»: visor de cámara profesional. Lectura grande arriba como datos
 * de un visor, destinos rápidos con un toque y modos Auto/Manual como en una cámara.
 */
const HudScanner = ({ onClose }: ScannerViewProps): React.JSX.Element => {
  const { bindVideo, ...scanner } = usePriceScanner({ onApplied: onClose })
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null)
  const handleClosePicker = useCallback(() => setPickerTarget(null), [setPickerTarget])
  const scanMode: ScanMode = scanner.isAutoScanOn ? 'auto' : 'manual'
  const hasResult = scanner.currentAmount !== null && scanner.convertedAmount !== null

  return (
    <div className="relative h-full w-full bg-night text-white">
      <video ref={bindVideo} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-night/90 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-night/95 to-transparent" />

      {/* ── Lectura principal ── */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-4 pt-[max(env(safe-area-inset-top),16px)] sm:px-8">
        <div aria-live="polite" className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-lime">
            <span className={`h-1.5 w-1.5 rounded-full bg-lime ${scanner.isScanning ? 'animate-ping' : ''}`} aria-hidden="true" />
            {scanner.isScanning ? 'Leyendo' : 'Listo'}
            {scanner.processingMs !== null && <span className="text-white/50 tabular-nums">· {scanner.processingMs} ms</span>}
          </p>
          <p className="font-display mt-2 truncate text-5xl font-semibold leading-none tabular-nums sm:text-7xl">
            {hasResult ? formatCurrencyAmount(scanner.convertedAmount ?? 0) : '—'}
            <span className="ml-2 text-xl text-lime sm:text-2xl">{scanner.toCurrency}</span>
          </p>
          <button
            type="button"
            onClick={() => setPickerTarget('from')}
            className="mt-2 flex min-h-10 cursor-pointer items-center gap-1 text-sm tabular-nums text-white/75 hover:text-white"
          >
            {hasResult ? `${formatCurrencyAmount(scanner.currentAmount ?? 0)} ${scanner.fromCurrency}` : `Precio en ${scanner.fromCurrency}`}
            <span className="text-white/40"> · 1 = {formatExchangeRate(scanner.pairRate)}</span>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <button type="button" onClick={onClose} aria-label="Cerrar escáner" className={HUD_ICON_BUTTON_CLASSES}>
          <X className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      {/* ── Mira ── */}
      <button
        type="button"
        onClick={scanner.scanNow}
        aria-label="Escanear ahora"
        className="absolute left-1/2 top-1/2 z-10 h-[34vmin] w-[34vmin] -translate-x-1/2 -translate-y-1/2 cursor-pointer"
      >
        <span aria-hidden="true" className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 bg-lime" />
        <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-4 w-px -translate-x-1/2 bg-lime" />
        <span aria-hidden="true" className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 bg-lime" />
        <span aria-hidden="true" className="absolute right-0 top-1/2 h-px w-4 -translate-y-1/2 bg-lime" />
        <span aria-hidden="true" className={`absolute inset-[18%] rounded-sm border transition-colors ${scanner.hasJustDetected ? 'border-lime bg-lime/10' : 'border-white/40'}`} />
      </button>

      {/* ── Controles inferiores ── */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-4 pb-[max(env(safe-area-inset-bottom),20px)]">
        <div role="group" aria-label="Convertir a" className="no-scrollbar flex max-w-full gap-2 overflow-x-auto px-4">
          {SCANNER_QUICK_TARGETS.filter((code) => code !== scanner.fromCurrency).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={code === scanner.toCurrency}
              onClick={() => scanner.setToCurrency(code)}
              className={`font-display min-h-10 shrink-0 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors ${
                code === scanner.toCurrency ? 'bg-lime text-forest' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {code}
            </button>
          ))}
          <button type="button" onClick={() => setPickerTarget('to')} className="min-h-10 shrink-0 cursor-pointer rounded-full border border-white/25 px-4 text-sm text-white/80 hover:text-white">
            Otra…
          </button>
        </div>

        <div className="flex w-full max-w-sm items-center justify-between px-6">
          <ScannerGalleryButton onFileSelected={scanner.scanImageFile} className={HUD_ICON_BUTTON_CLASSES}>
            <ImageUp className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">Subir foto</span>
          </ScannerGalleryButton>

          <button
            type="button"
            onClick={scanner.applyToConverter}
            disabled={!hasResult}
            aria-label="Usar en el conversor"
            className="flex h-[72px] w-[72px] cursor-pointer items-center justify-center rounded-full border-[3px] border-lime transition-opacity disabled:opacity-40"
          >
            <span className="font-display flex h-14 w-14 items-center justify-center rounded-full bg-lime text-xs font-bold text-forest">USAR</span>
          </button>

          {scanner.hasTorch ? (
            <button type="button" onClick={scanner.toggleTorch} aria-label="Linterna" aria-pressed={scanner.isTorchOn} className={`${HUD_ICON_BUTTON_CLASSES} ${scanner.isTorchOn ? 'text-lime' : ''}`}>
              <Zap className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" onClick={scanner.toggleFacingMode} aria-label="Cambiar cámara" className={HUD_ICON_BUTTON_CLASSES}>
              <SwitchCamera className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <SegmentedControl
          label="Modo de lectura"
          options={SCAN_MODE_OPTIONS}
          value={scanMode}
          onChange={(mode) => scanner.setIsAutoScanOn(mode === 'auto')}
          className="border-white/15 bg-white/10 [&_button[aria-pressed=false]]:text-white/70"
        />
        {scanner.scanError && <p role="alert" className="px-4 text-sm text-down">{scanner.scanError}</p>}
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

export default HudScanner
