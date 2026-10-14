"use client"

import React, { useCallback, useState } from 'react'
import { ArrowDownUp, ImageUp, Minus, Pause, Play, Plus, X } from 'lucide-react'
import { usePriceScanner } from '../../hooks/usePriceScanner'
import { formatCurrencyAmount, getCurrencyMeta, sanitizeAmountInput } from '../../utils/util'
import FlagIcon from '../FlagIcon'
import ScannerGalleryButton from './ScannerGalleryButton'
import ScannerPairSheet from './ScannerPairSheet'
import ScannerStatusOverlay from './ScannerStatusOverlay'
import type { PickerTarget, ScannerViewProps } from './scanner.types'

const AMOUNT_STEP = 1
const STEPPER_CLASSES =
  'flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-ink disabled:opacity-30'

/**
 * Propuesta 4 · «Calculadora»: la cámara queda en una ventana pequeña y el foco está
 * en revisar y corregir el número leído antes de convertir. Para quien desconfía del OCR.
 */
const CalculatorScanner = ({ onClose }: ScannerViewProps): React.JSX.Element => {
  const { bindVideo, ...scanner } = usePriceScanner({ onApplied: onClose })
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null)
  const handleClosePicker = useCallback(() => setPickerTarget(null), [setPickerTarget])
  // Texto tecleado junto al importe que representa: si el OCR lee otro precio, se muestra ese
  const [draft, setDraft] = useState<{ text: string; amount: number | null }>({ text: '', amount: null })

  const fromMeta = getCurrencyMeta(scanner.fromCurrency)
  const toMeta = getCurrencyMeta(scanner.toCurrency)
  const amountText =
    draft.amount === scanner.currentAmount ? draft.text : scanner.currentAmount !== null ? String(scanner.currentAmount) : ''

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const nextAmount = event.target.value.trim() ? sanitizeAmountInput(event.target.value) : null
    setDraft({ text: event.target.value, amount: nextAmount })
    scanner.setManualAmount(nextAmount)
    // Al corregir a mano se pausa la lectura para que no pise la edición
    scanner.setIsAutoScanOn(false)
  }

  const handleStep = (delta: number): void => {
    scanner.setManualAmount(Math.max(0, (scanner.currentAmount ?? 0) + delta))
    scanner.setIsAutoScanOn(false)
  }

  return (
    <div className="flex h-full w-full flex-col bg-paper text-ink">
      <div className="flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),16px)] sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="font-display text-xl font-semibold">Escáner</h2>
        <button type="button" onClick={onClose} aria-label="Cerrar escáner" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full hover:bg-sunken">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-[max(env(safe-area-inset-bottom),16px)] pt-3 sm:mx-auto sm:w-full sm:max-w-md">
        {/* ── Ventana de cámara ── */}
        <div className="relative aspect-[16/9] shrink-0 overflow-hidden rounded-3xl bg-night">
          <video ref={bindVideo} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
          <button
            type="button"
            onClick={scanner.scanNow}
            aria-label="Escanear ahora"
            className={`absolute left-1/2 top-1/2 h-[62%] w-[34%] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl border-2 ${scanner.hasJustDetected ? 'border-lime' : 'border-white/80'}`}
          />
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => scanner.setIsAutoScanOn(!scanner.isAutoScanOn)}
              aria-pressed={scanner.isAutoScanOn}
              className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-black/60 px-3 text-xs font-semibold text-white backdrop-blur"
            >
              {scanner.isAutoScanOn ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
              {scanner.isAutoScanOn ? 'Lectura automática' : 'En pausa'}
            </button>
            <ScannerGalleryButton onFileSelected={scanner.scanImageFile} className="flex min-h-9 items-center gap-1.5 rounded-full bg-black/60 px-3 text-xs font-semibold text-white backdrop-blur">
              <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
              Foto
            </ScannerGalleryButton>
          </div>
          <ScannerStatusOverlay status={scanner.cameraStatus} errorMessage={scanner.cameraErrorMessage} tone="dark" onRetry={scanner.retryCamera} onFileSelected={scanner.scanImageFile} />
        </div>

        {/* ── Importe leído (editable) ── */}
        <div className="tile p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="scanner-amount" className="text-sm text-ink-3">
              {scanner.isScanning ? 'Leyendo…' : 'Precio leído · corrígelo si hace falta'}
            </label>
            <button type="button" onClick={() => setPickerTarget('from')} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-sunken px-3 font-display font-semibold">
              <FlagIcon countryCode={fromMeta.flag} alt={fromMeta.name} size="sm" className="!h-5 !w-5 rounded-full" />
              {scanner.fromCurrency}
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => handleStep(-AMOUNT_STEP)} disabled={!scanner.currentAmount} aria-label={`Restar ${AMOUNT_STEP}`} className={STEPPER_CLASSES}>
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <input
              id="scanner-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amountText}
              onChange={handleAmountChange}
              placeholder="0"
              className="font-display min-w-0 flex-1 bg-transparent text-center text-5xl font-semibold tabular-nums outline-none placeholder:text-ink-3/50"
            />
            <button type="button" onClick={() => handleStep(AMOUNT_STEP)} aria-label={`Sumar ${AMOUNT_STEP}`} className={STEPPER_CLASSES}>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {scanner.detectedPrices.length > 1 && (
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Otras lecturas">
              {scanner.detectedPrices.map((price) => (
                <button
                  key={price.id}
                  type="button"
                  aria-pressed={price.id === scanner.selectedPriceId}
                  onClick={() => scanner.selectPrice(price.id)}
                  className={`min-h-9 shrink-0 cursor-pointer rounded-full border px-3 text-sm tabular-nums ${price.id === scanner.selectedPriceId ? 'border-forest bg-forest text-forest-ink' : 'border-line-strong'}`}
                >
                  {formatCurrencyAmount(price.amount)}
                </button>
              ))}
            </div>
          )}
        </div>

        <button type="button" onClick={scanner.swapCurrencies} aria-label="Invertir divisas" className="mx-auto -my-5 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-4 border-paper bg-lime text-forest">
          <ArrowDownUp className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* ── Resultado ── */}
        <div aria-live="polite" className="rounded-3xl bg-forest p-4 text-forest-ink">
          <div className="flex items-center justify-between">
            <span className="text-sm text-forest-ink/80">Equivale a</span>
            <button type="button" onClick={() => setPickerTarget('to')} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-forest-ink/10 px-3 font-display font-semibold">
              <FlagIcon countryCode={toMeta.flag} alt={toMeta.name} size="sm" className="!h-5 !w-5 rounded-full" />
              {scanner.toCurrency}
            </button>
          </div>
          <p className="font-display mt-2 truncate text-center text-5xl font-semibold tabular-nums text-lime">
            {scanner.convertedAmount !== null ? formatCurrencyAmount(scanner.convertedAmount) : '—'}
          </p>
        </div>

        <button
          type="button"
          onClick={scanner.applyToConverter}
          disabled={scanner.currentAmount === null}
          className="mt-auto min-h-14 shrink-0 cursor-pointer rounded-full bg-ink font-semibold text-paper hover:bg-forest disabled:cursor-not-allowed disabled:opacity-40"
        >
          Usar en el conversor
        </button>
        {scanner.scanError && <p role="alert" className="text-sm text-down">{scanner.scanError}</p>}
      </div>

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

export default CalculatorScanner
