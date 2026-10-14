"use client"

import React from 'react'
import { CameraOff, ImageUp, LoaderCircle, RefreshCw } from 'lucide-react'
import type { CameraStatus } from '../../hooks/usePriceScanner'
import ScannerGalleryButton from './ScannerGalleryButton'
import type { ScannerTone } from './ScannerCurrencySheet'

export interface ScannerStatusOverlayProps {
  status: CameraStatus
  errorMessage: string
  tone: ScannerTone
  onRetry: () => void
  onFileSelected: (file: File) => void
}

const TONE_CLASSES: Record<ScannerTone, { backdrop: string; text: string; muted: string; secondary: string }> = {
  light: {
    backdrop: 'bg-paper',
    text: 'text-ink',
    muted: 'text-ink-3',
    secondary: 'border-line-strong bg-surface text-ink',
  },
  dark: {
    backdrop: 'bg-black/90',
    text: 'text-white',
    muted: 'text-white/70',
    secondary: 'border-white/20 bg-white/10 text-white',
  },
}

/**
 * Estados de la cámara que no son "activa": solicitando permiso, denegada, sin soporte o error.
 */
const ScannerStatusOverlay = ({ status, errorMessage, tone, onRetry, onFileSelected }: ScannerStatusOverlayProps): React.JSX.Element | null => {
  if (status === 'active') return null
  const toneClasses = TONE_CLASSES[tone]

  if (status === 'requesting') {
    return (
      <div role="status" className={`absolute inset-0 z-40 flex flex-col items-center justify-center p-6 text-center ${toneClasses.backdrop} ${toneClasses.text}`}>
        <LoaderCircle className="h-8 w-8 animate-spin text-lime" aria-hidden="true" />
        <p className="font-display mt-4 text-lg font-semibold">Abriendo la cámara…</p>
        <p className={`mt-1 max-w-xs text-sm ${toneClasses.muted}`}>Si tu navegador lo pide, pulsa «Permitir».</p>
      </div>
    )
  }

  return (
    <div role="alert" className={`absolute inset-0 z-40 flex flex-col items-center justify-center p-6 text-center ${toneClasses.backdrop} ${toneClasses.text}`}>
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-down-soft text-down">
        <CameraOff className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="font-display mt-4 text-lg font-semibold">Cámara no disponible</p>
      <p className={`mt-1 max-w-xs text-sm leading-relaxed ${toneClasses.muted}`}>{errorMessage}</p>

      <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
        {status !== 'unsupported' && (
          <button
            type="button"
            onClick={onRetry}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-lime text-sm font-semibold text-forest hover:bg-lime-strong"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reintentar
          </button>
        )}
        <ScannerGalleryButton
          onFileSelected={onFileSelected}
          className={`flex min-h-12 items-center justify-center gap-2 rounded-full border text-sm font-semibold ${toneClasses.secondary}`}
        >
          <ImageUp className="h-4 w-4" aria-hidden="true" />
          Subir una foto
        </ScannerGalleryButton>
      </div>
    </div>
  )
}

export default ScannerStatusOverlay
