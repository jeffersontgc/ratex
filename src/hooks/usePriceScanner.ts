"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Worker as TesseractWorker } from 'tesseract.js'
import { useConverterStore } from '../store/useConverterStore'
import { useRatesStore } from '../store/useRatesStore'
import { convertCurrency, getSingleRate } from '../utils/util'
import { extractPricesFromText, type ParsedPrice } from '../utils/priceParser'
import { captureCenterSquare, loadImageFile } from '../utils/scannerFrame'

export type CameraStatus = 'requesting' | 'active' | 'denied' | 'unsupported' | 'error'
export type FacingMode = 'environment' | 'user'

export interface UsePriceScannerOptions {
  /** Se llama tras enviar el precio al conversor principal (normalmente, cerrar) */
  onApplied: () => void
  /** Escaneo continuo al abrir; desactívalo si cada lectura debe ser intencional */
  isAutoScanInitiallyOn?: boolean
}

export interface DetectedPrice extends ParsedPrice {
  id: string
}

export interface UsePriceScannerReturn {
  /** Callback ref para el <video> del visor */
  bindVideo: React.RefCallback<HTMLVideoElement>
  // Divisas
  fromCurrency: string
  toCurrency: string
  setFromCurrency: (code: string) => void
  setToCurrency: (code: string) => void
  swapCurrencies: () => void
  pairRate: number
  // Cámara
  cameraStatus: CameraStatus
  cameraErrorMessage: string
  retryCamera: () => void
  facingMode: FacingMode
  toggleFacingMode: () => void
  hasTorch: boolean
  isTorchOn: boolean
  toggleTorch: () => Promise<void>
  // Escaneo
  isScanning: boolean
  isAutoScanOn: boolean
  setIsAutoScanOn: (isOn: boolean) => void
  scanNow: () => void
  scanImageFile: (file: File) => Promise<void>
  hasJustDetected: boolean
  processingMs: number | null
  scanError: string | null
  // Resultados
  detectedPrices: DetectedPrice[]
  selectedPriceId: string | null
  selectPrice: (priceId: string) => void
  scanHistory: DetectedPrice[]
  currentAmount: number | null
  convertedAmount: number | null
  setManualAmount: (amount: number | null) => void
  convertAmount: (amount: number) => number
  applyToConverter: () => void
}

const AUTO_SCAN_FIRST_DELAY_MS = 700
const AUTO_SCAN_INTERVAL_MS = 1400
const DETECTION_FEEDBACK_MS = 800
const MAX_HISTORY_ITEMS = 8
const OCR_CHARACTER_WHITELIST = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,$€£¥₹-/'
const CAMERA_CONSTRAINTS = { width: { ideal: 1280 }, height: { ideal: 720 } } as const

const CAMERA_ERROR_MESSAGES: Record<Exclude<CameraStatus, 'requesting' | 'active'>, string> = {
  denied: 'Permiso denegado. Permite el acceso a la cámara en los ajustes de tu navegador.',
  unsupported: 'Tu navegador o dispositivo no soporta acceso a la cámara.',
  error: 'No se pudo conectar con la cámara. Prueba a subir una foto o revisa los permisos.',
}

// La API de linterna aún no está en los tipos estándar del DOM
type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean }
type TorchConstraintSet = MediaTrackConstraintSet & { torch?: boolean }

const isCameraSupported = (): boolean =>
  typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)

const isPermissionError = (error: unknown): boolean =>
  error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')

const stopStream = (stream: MediaStream | null): void => {
  stream?.getTracks().forEach((track) => track.stop())
}

/**
 * Toda la lógica del escáner de precios: cámara, OCR, detecciones y conversión.
 * Pensado para montarse solo mientras el escáner está abierto.
 */
export const usePriceScanner = ({
  onApplied,
  isAutoScanInitiallyOn = true,
}: UsePriceScannerOptions): UsePriceScannerReturn => {
  const storeRates = useRatesStore((state) => state.rates)
  const storeBase = useRatesStore((state) => state.base) || 'USD'
  const storeSource = useConverterStore((state) => state.sourceCurrency)
  const storeTarget = useConverterStore((state) => state.targetCurrency)
  const setStoreAmount = useConverterStore((state) => state.setAmount)
  const setStoreSource = useConverterStore((state) => state.setSourceCurrency)
  const setStoreTarget = useConverterStore((state) => state.setTargetCurrency)

  const [fromCurrency, setFromCurrency] = useState<string>(storeSource || 'USD')
  const [toCurrency, setToCurrency] = useState<string>(storeTarget || 'EUR')

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const workerRef = useRef<TesseractWorker | null>(null)
  const isScanningRef = useRef<boolean>(false)
  const detectionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const priceIdCounterRef = useRef<number>(0)

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>(() =>
    isCameraSupported() ? 'requesting' : 'unsupported',
  )
  const [cameraAttempt, setCameraAttempt] = useState<number>(0)
  const [facingMode, setFacingMode] = useState<FacingMode>('environment')
  const [hasTorch, setHasTorch] = useState<boolean>(false)
  const [isTorchOn, setIsTorchOn] = useState<boolean>(false)

  const [isScanning, setIsScanning] = useState<boolean>(false)
  const [isAutoScanOn, setIsAutoScanOn] = useState<boolean>(isAutoScanInitiallyOn)
  const [hasJustDetected, setHasJustDetected] = useState<boolean>(false)
  const [processingMs, setProcessingMs] = useState<number | null>(null)
  const [scanError, setScanError] = useState<string | null>(null)

  const [detectedPrices, setDetectedPrices] = useState<DetectedPrice[]>([])
  const [selectedPriceId, setSelectedPriceId] = useState<string | null>(null)
  const [scanHistory, setScanHistory] = useState<DetectedPrice[]>([])
  const [manualAmount, setManualAmount] = useState<number | null>(null)

  // Callback ref: si el <video> se monta después de abrir el stream, se conecta igualmente
  const attachVideoElement = useCallback((node: HTMLVideoElement | null): void => {
    videoRef.current = node
    if (node && streamRef.current && node.srcObject !== streamRef.current) {
      node.srcObject = streamRef.current
      node.play().catch(() => {
        // autoplay bloqueado: el vídeo arranca con la primera interacción
      })
    }
  }, [])

  // ── Ciclo de vida de la cámara (se reabre al cambiar de cámara o al reintentar) ──
  useEffect(() => {
    if (!isCameraSupported()) return

    let isCancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: facingMode }, ...CAMERA_CONSTRAINTS }, audio: false })
      .then((stream) => {
        if (isCancelled) {
          stopStream(stream)
          return
        }
        streamRef.current = stream
        attachVideoElement(videoRef.current)
        const capabilities = stream.getVideoTracks()[0]?.getCapabilities?.() as TorchCapabilities | undefined
        setHasTorch(Boolean(capabilities?.torch))
        setCameraStatus('active')
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setCameraStatus(isPermissionError(error) ? 'denied' : 'error')
      })

    return () => {
      isCancelled = true
      stopStream(streamRef.current)
      streamRef.current = null
    }
  }, [facingMode, cameraAttempt, attachVideoElement])

  // ── Limpieza del worker OCR y temporizadores al desmontar ──
  useEffect(() => {
    return () => {
      workerRef.current?.terminate().catch(() => {})
      workerRef.current = null
      if (detectionTimerRef.current) clearTimeout(detectionTimerRef.current)
    }
  }, [])

  const getWorker = useCallback(async (): Promise<TesseractWorker> => {
    if (workerRef.current) return workerRef.current
    const { createWorker, PSM } = await import('tesseract.js')
    const worker = await createWorker('eng')
    // Texto disperso: ideal para etiquetas de precio
    await worker.setParameters({
      tessedit_char_whitelist: OCR_CHARACTER_WHITELIST,
      tessedit_pageseg_mode: PSM.SPARSE_TEXT,
    })
    workerRef.current = worker
    return worker
  }, [])

  const recognizePrices = useCallback(
    async (source: HTMLCanvasElement | HTMLImageElement): Promise<void> => {
      if (isScanningRef.current) return
      isScanningRef.current = true
      setIsScanning(true)
      const startedAt = performance.now()

      try {
        const worker = await getWorker()
        const result = await worker.recognize(source)
        setProcessingMs(Math.round(performance.now() - startedAt))
        setScanError(null)

        const prices = extractPricesFromText(result.data.text, fromCurrency).map((price) => {
          priceIdCounterRef.current += 1
          return { ...price, id: `price-${priceIdCounterRef.current}` }
        })
        const bestPrice = prices[0]
        if (!bestPrice) return

        setDetectedPrices(prices)
        setSelectedPriceId(bestPrice.id)
        setManualAmount(null)
        setScanHistory((history) =>
          history.some((item) => item.amount === bestPrice.amount)
            ? history
            : [bestPrice, ...history].slice(0, MAX_HISTORY_ITEMS),
        )
        setHasJustDetected(true)
        if (detectionTimerRef.current) clearTimeout(detectionTimerRef.current)
        detectionTimerRef.current = setTimeout(() => setHasJustDetected(false), DETECTION_FEEDBACK_MS)
      } catch {
        setScanError('No se pudo analizar la imagen. Inténtalo de nuevo.')
      } finally {
        isScanningRef.current = false
        setIsScanning(false)
      }
    },
    [fromCurrency, getWorker],
  )

  const scanNow = useCallback((): void => {
    const video = videoRef.current
    if (!video || isScanningRef.current) return
    canvasRef.current ??= document.createElement('canvas')
    if (captureCenterSquare(video, canvasRef.current)) {
      void recognizePrices(canvasRef.current)
    }
  }, [recognizePrices])

  const scanImageFile = useCallback(
    async (file: File): Promise<void> => {
      try {
        await recognizePrices(await loadImageFile(file))
      } catch {
        setScanError('No se pudo leer la imagen seleccionada.')
      }
    },
    [recognizePrices],
  )

  // ── Escaneo automático continuo ──
  useEffect(() => {
    if (!isAutoScanOn || cameraStatus !== 'active') return
    const firstScan = setTimeout(scanNow, AUTO_SCAN_FIRST_DELAY_MS)
    const loop = setInterval(scanNow, AUTO_SCAN_INTERVAL_MS)
    return () => {
      clearTimeout(firstScan)
      clearInterval(loop)
    }
  }, [isAutoScanOn, cameraStatus, scanNow])

  const retryCamera = (): void => {
    setCameraStatus(isCameraSupported() ? 'requesting' : 'unsupported')
    setCameraAttempt((attempt) => attempt + 1)
  }

  const toggleFacingMode = (): void => {
    setCameraStatus('requesting')
    setIsTorchOn(false)
    setFacingMode((mode) => (mode === 'environment' ? 'user' : 'environment'))
  }

  const toggleTorch = async (): Promise<void> => {
    const track = streamRef.current?.getVideoTracks()[0]
    if (!track) return
    const nextIsOn = !isTorchOn
    try {
      await track.applyConstraints({ advanced: [{ torch: nextIsOn } as TorchConstraintSet] })
      setIsTorchOn(nextIsOn)
    } catch {
      setHasTorch(false)
    }
  }

  const swapCurrencies = (): void => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
  }

  const selectPrice = (priceId: string): void => {
    const historyPrice = scanHistory.find((price) => price.id === priceId)
    if (historyPrice && !detectedPrices.some((price) => price.id === priceId)) {
      setDetectedPrices((prices) => [historyPrice, ...prices])
    }
    setSelectedPriceId(priceId)
    setManualAmount(null)
  }

  const selectedPrice =
    detectedPrices.find((price) => price.id === selectedPriceId) ?? detectedPrices[0] ?? null
  const currentAmount = manualAmount ?? selectedPrice?.amount ?? null

  const pairRate = useMemo(
    () => getSingleRate(fromCurrency, toCurrency, storeRates, storeBase),
    [fromCurrency, toCurrency, storeRates, storeBase],
  )
  const convertAmount = (amount: number): number =>
    convertCurrency(amount, fromCurrency, toCurrency, storeRates, storeBase)
  const convertedAmount = currentAmount !== null ? convertAmount(currentAmount) : null

  const applyToConverter = (): void => {
    if (currentAmount === null) return
    setStoreAmount(currentAmount)
    setStoreSource(fromCurrency)
    setStoreTarget(toCurrency)
    onApplied()
  }

  return {
    bindVideo: attachVideoElement,
    fromCurrency,
    toCurrency,
    setFromCurrency,
    setToCurrency,
    swapCurrencies,
    pairRate,
    cameraStatus,
    cameraErrorMessage: cameraStatus === 'requesting' || cameraStatus === 'active' ? '' : CAMERA_ERROR_MESSAGES[cameraStatus],
    retryCamera,
    facingMode,
    toggleFacingMode,
    hasTorch,
    isTorchOn,
    toggleTorch,
    isScanning,
    isAutoScanOn,
    setIsAutoScanOn,
    scanNow,
    scanImageFile,
    hasJustDetected,
    processingMs,
    scanError,
    detectedPrices,
    selectedPriceId: selectedPrice?.id ?? null,
    selectPrice,
    scanHistory,
    currentAmount,
    convertedAmount,
    setManualAmount,
    convertAmount,
    applyToConverter,
  }
}
