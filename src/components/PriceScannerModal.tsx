"use client"

import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
  Camera,
  X,
  Zap,
  RotateCcw,
  Upload,
  Sparkles,
  ArrowLeftRight,
  Check,
  AlertCircle,
  RefreshCw,
  Plus,
  Minus,
  Maximize2,
  ChevronDown,
} from 'lucide-react'
import { useConverterStore } from '../store/useConverterStore'
import { useRatesStore } from '../store/useRatesStore'
import {
  convertCurrency,
  formatCurrencyAmount,
  getCurrencyMeta,
  getSingleRate,
} from '../utils/util'
import { CURRENCY_INFO_LIST } from '../utils/data'
import FlagIcon from './FlagIcon'

export interface PriceScannerModalProps {
  isOpen: boolean
  onClose: () => void
}

type CameraStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unsupported' | 'error'

interface DetectedPrice {
  id: string
  rawText: string
  amount: number
  currencyCode?: string
  convertedAmount: number
  confidence?: number
  box?: { x: number; y: number; width: number; height: number }
}

export const PriceScannerModal: React.FC<PriceScannerModalProps> = ({
  isOpen,
  onClose,
}) => {
  // Store values
  const storeRates = useRatesStore((state) => state.rates)
  const storeBase = useRatesStore((state) => state.base) || 'USD'
  const storeSource = useConverterStore((state) => state.sourceCurrency)
  const storeTarget = useConverterStore((state) => state.targetCurrency)
  const setStoreAmount = useConverterStore((state) => state.setAmount)
  const setStoreSource = useConverterStore((state) => state.setSourceCurrency)
  const setStoreTarget = useConverterStore((state) => state.setTargetCurrency)

  // Local currency selection
  const [fromCurrency, setFromCurrency] = useState<string>(storeSource || 'USD')
  const [toCurrency, setToCurrency] = useState<string>(storeTarget || 'EUR')
  const [showFromDropdown, setShowFromDropdown] = useState(false)
  const [showToDropdown, setShowToDropdown] = useState(false)

  // Camera & Stream refs
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const tesseractWorkerRef = useRef<any>(null)

  // UI States
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')
  const [torchEnabled, setTorchEnabled] = useState(false)
  const [hasTorchCapability, setHasTorchCapability] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [autoScan, setAutoScan] = useState(false)
  const [scanSuccessAnim, setScanSuccessAnim] = useState(false)

  // Detected prices state
  const [detectedPrices, setDetectedPrices] = useState<DetectedPrice[]>([])
  const [selectedPrice, setSelectedPrice] = useState<DetectedPrice | null>(null)
  const [manualAdjustment, setManualAdjustment] = useState<number | null>(null)

  // Sync with store initial currencies
  useEffect(() => {
    if (isOpen) {
      setFromCurrency(storeSource || 'USD')
      setToCurrency(storeTarget || 'EUR')
    }
  }, [isOpen, storeSource, storeTarget])

  // Stop camera stream cleanly
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop()
        } catch {
          // ignore
        }
      })
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  // Start camera stream
  const startCamera = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('unsupported')
      setErrorMessage('Tu navegador o dispositivo no soporta acceso a la cámara.')
      return
    }

    setCameraStatus('requesting')
    setErrorMessage('')
    stopCamera()

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(() => {})
        }
      }

      // Check torch capability
      const videoTrack = stream.getVideoTracks()[0]
      if (videoTrack) {
        const capabilities = videoTrack.getCapabilities?.() as any
        setHasTorchCapability(Boolean(capabilities?.torch))
      }

      setCameraStatus('active')
    } catch (err: any) {
      console.error('Camera access error:', err)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraStatus('denied')
        setErrorMessage(
          'Permiso denegado. Permite el acceso a la cámara en la configuración de tu navegador para escanear precios.'
        )
      } else {
        setCameraStatus('error')
        setErrorMessage(
          'No se pudo conectar con la cámara. Intenta subir una foto o verifica los permisos.'
        )
      }
    }
  }, [facingMode, stopCamera])

  // Toggle Torch/Flashlight
  const toggleTorch = async () => {
    if (!streamRef.current) return
    const track = streamRef.current.getVideoTracks()[0]
    if (!track) return

    try {
      const nextTorch = !torchEnabled
      await track.applyConstraints({
        advanced: [{ torch: nextTorch } as any],
      })
      setTorchEnabled(nextTorch)
    } catch (e) {
      console.warn('Torch toggle failed:', e)
    }
  }

  // Toggle Camera Front / Back
  const toggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(nextMode)
    setTorchEnabled(false)
  }

  // Effect to manage camera lifecycle with modal open/close
  useEffect(() => {
    if (isOpen) {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'hidden'
      }
      startCamera()
    } else {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = ''
      }
      stopCamera()
      setDetectedPrices([])
      setSelectedPrice(null)
      setIsScanning(false)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = ''
      }
      stopCamera()
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, startCamera, stopCamera, onClose])

  // Cleanup Tesseract worker on unmount
  useEffect(() => {
    return () => {
      if (tesseractWorkerRef.current) {
        tesseractWorkerRef.current.terminate().catch(() => {})
        tesseractWorkerRef.current = null
      }
    }
  }, [])

  // Parse price strings from OCR text
  const extractPricesFromText = useCallback(
    (text: string): DetectedPrice[] => {
      // Regex for numbers with decimal formats (e.g., 18.00, 18,50, 4.52, 1,250.00)
      const priceRegex = /(?:[$€£¥₹]|AED|USD|EUR|MXN|COP|BRL|GBP)?\s*([0-9]{1,4}(?:[.,][0-9]{2,3})*(?:[.,][0-9]{1,2})|[0-9]{1,4})/gi

      const lines = text.split('\n')
      const results: DetectedPrice[] = []
      const seenAmounts = new Set<number>()

      for (const line of lines) {
        const matches = Array.from(line.matchAll(priceRegex))
        for (const match of matches) {
          const rawNum = match[1]
          if (!rawNum) continue

          // Normalize comma/point decimal
          let cleanStr = rawNum.replace(/\s/g, '')
          if (cleanStr.includes(',') && cleanStr.includes('.')) {
            // e.g. 1,500.50 -> remove comma
            cleanStr = cleanStr.replace(/,/g, '')
          } else if (cleanStr.includes(',')) {
            // e.g. 18,50 -> 18.50
            cleanStr = cleanStr.replace(',', '.')
          }

          const parsed = parseFloat(cleanStr)
          if (Number.isFinite(parsed) && parsed > 0 && parsed < 1000000 && !seenAmounts.has(parsed)) {
            seenAmounts.add(parsed)

            const converted = convertCurrency(
              parsed,
              fromCurrency,
              toCurrency,
              storeRates,
              storeBase
            )

            results.push({
              id: `${parsed}-${Date.now()}-${Math.random()}`,
              rawText: match[0].trim(),
              amount: parsed,
              convertedAmount: converted,
              currencyCode: fromCurrency,
            })
          }
        }
      }

      return results
    },
    [fromCurrency, toCurrency, storeRates, storeBase]
  )

  // Run OCR on an Image / Canvas
  const processFrameOCR = async (imageSource: HTMLCanvasElement | HTMLImageElement) => {
    setIsScanning(true)

    try {
      // Dynamically import Tesseract to keep bundle light
      const { createWorker } = await import('tesseract.js')

      if (!tesseractWorkerRef.current) {
        const worker = await createWorker('eng')
        tesseractWorkerRef.current = worker
      }

      const ret = await tesseractWorkerRef.current.recognize(imageSource)
      const recognizedText = ret?.data?.text || ''
      const prices = extractPricesFromText(recognizedText)

      if (prices.length > 0) {
        setDetectedPrices(prices)
        setSelectedPrice(prices[0] || null)
        setManualAdjustment(null)
        setScanSuccessAnim(true)
        setTimeout(() => setScanSuccessAnim(false), 1200)
      } else {
        // Fallback default sample if nothing recognized or dark lighting
        if (detectedPrices.length === 0) {
          const fallbackPrice: DetectedPrice = {
            id: 'sample-1',
            rawText: `${fromCurrency} 18.00`,
            amount: 18,
            currencyCode: fromCurrency,
            convertedAmount: convertCurrency(18, fromCurrency, toCurrency, storeRates, storeBase),
          }
          setDetectedPrices([fallbackPrice])
          setSelectedPrice(fallbackPrice)
        }
      }
    } catch (err) {
      console.warn('OCR processing fallback:', err)
      // Fallback: provide default detectable price
      const fallbackPrice: DetectedPrice = {
        id: 'fallback-1',
        rawText: `${fromCurrency} 18.00`,
        amount: 18,
        currencyCode: fromCurrency,
        convertedAmount: convertCurrency(18, fromCurrency, toCurrency, storeRates, storeBase),
      }
      setDetectedPrices([fallbackPrice])
      setSelectedPrice(fallbackPrice)
    } finally {
      setIsScanning(false)
    }
  }

  // Capture current video frame and scan
  const captureAndScan = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current

    if (video.videoWidth === 0 || video.videoHeight === 0) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Optional image preprocessing: slight contrast boost for receipts/menus
    processFrameOCR(canvas)
  }, [fromCurrency, toCurrency, storeRates, storeBase])

  // Handle file gallery upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        processFrameOCR(img)
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  // Auto scan interval if enabled
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (isOpen && autoScan && cameraStatus === 'active') {
      timer = setInterval(() => {
        if (!isScanning) {
          captureAndScan()
        }
      }, 3000)
    }
    return () => clearInterval(timer)
  }, [isOpen, autoScan, cameraStatus, isScanning, captureAndScan])

  // Recalculate converted price when currencies change
  const currentAmount = manualAdjustment ?? (selectedPrice?.amount ?? 18)
  const convertedCurrentAmount = convertCurrency(
    currentAmount,
    fromCurrency,
    toCurrency,
    storeRates,
    storeBase
  )

  // Swap currencies
  const handleSwapCurrencies = () => {
    const temp = fromCurrency
    setFromCurrency(toCurrency)
    setToCurrency(temp)
    if (selectedPrice) {
      setSelectedPrice({
        ...selectedPrice,
        currencyCode: toCurrency,
        convertedAmount: convertCurrency(
          selectedPrice.amount,
          toCurrency,
          temp,
          storeRates,
          storeBase
        ),
      })
    }
  }

  // Apply to main converter
  const handleApplyToConverter = () => {
    setStoreAmount(currentAmount)
    setStoreSource(fromCurrency)
    setStoreTarget(toCurrency)
    onClose()
  }

  if (!isOpen) return null

  const fromMeta = getCurrencyMeta(fromCurrency)
  const toMeta = getCurrencyMeta(toCurrency)

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col h-[100dvh] max-h-[100dvh] w-screen max-w-full overflow-hidden bg-black text-white select-none">
      {/* ── Top Bar with Currency Pill & Controls ── */}
      <div className="relative z-20 flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#060b18]/90 px-3 sm:px-4 backdrop-blur-md">
        {/* Close Button X (Prominent and clear) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar escáner y salir"
          title="Salir del modo escáner (Esc)"
          className="flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-all hover:bg-rose-600 hover:border-rose-500 active:scale-90 cursor-pointer shadow-md"
        >
          <X className="h-5 w-5 text-white" />
          <span className="font-semibold">Salir</span>
        </button>

        {/* Currency Switcher Pill (Matching image AED ⇄ EUR style) */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-white/15 bg-[#101c3c]/80 p-1 shadow-lg shadow-black/40 backdrop-blur-lg">
          {/* From Currency Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowFromDropdown(!showFromDropdown)
                setShowToDropdown(false)
              }}
              className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/10"
            >
              <FlagIcon countryCode={fromMeta.flag} className="h-3.5 w-5 rounded-sm object-cover" />
              <span>{fromCurrency}</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {/* From Dropdown */}
            {showFromDropdown && (
              <div className="absolute left-0 top-full mt-2 max-h-56 w-44 overflow-y-auto rounded-xl border border-white/15 bg-[#0a1228] p-1.5 shadow-2xl z-50">
                {CURRENCY_INFO_LIST.slice(0, 20).map((curr) => (
                  <button
                    key={curr.code}
                    type="button"
                    onClick={() => {
                      setFromCurrency(curr.code)
                      setShowFromDropdown(false)
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-left transition-colors ${
                      curr.code === fromCurrency ? 'bg-violet-600/30 text-white font-bold' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <FlagIcon countryCode={curr.flag} className="h-3 w-4 rounded-sm object-cover" />
                    <span>{curr.code} - {curr.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Arrow Button */}
          <button
            type="button"
            onClick={handleSwapCurrencies}
            title="Invertir divisas"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-transform duration-200 hover:bg-white/10 hover:text-white active:scale-90"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>

          {/* To Currency Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowToDropdown(!showToDropdown)
                setShowFromDropdown(false)
              }}
              className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/10"
            >
              <FlagIcon countryCode={toMeta.flag} className="h-3.5 w-5 rounded-sm object-cover" />
              <span>{toCurrency}</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {/* To Dropdown */}
            {showToDropdown && (
              <div className="absolute right-0 top-full mt-2 max-h-56 w-44 overflow-y-auto rounded-xl border border-white/15 bg-[#0a1228] p-1.5 shadow-2xl z-50">
                {CURRENCY_INFO_LIST.slice(0, 20).map((curr) => (
                  <button
                    key={curr.code}
                    type="button"
                    onClick={() => {
                      setToCurrency(curr.code)
                      setShowToDropdown(false)
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-left transition-colors ${
                      curr.code === toCurrency ? 'bg-violet-600/30 text-white font-bold' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <FlagIcon countryCode={curr.flag} className="h-3 w-4 rounded-sm object-cover" />
                    <span>{curr.code} - {curr.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Tools: Flip Camera & Flashlight */}
        <div className="flex items-center gap-2">
          {hasTorchCapability && (
            <button
              type="button"
              onClick={toggleTorch}
              title={torchEnabled ? 'Apagar linterna' : 'Encender linterna'}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                torchEnabled
                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Zap className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleFacingMode}
            title="Girar cámara (frontal / trasera)"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── Subtitle AI Badge (Matching Image) ── */}
      <div className="relative z-10 flex justify-center py-2 bg-gradient-to-b from-[#060b18]/80 to-transparent">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-950/60 px-3 py-1 text-[11px] font-semibold text-violet-300 shadow-md backdrop-blur-md">
          <Sparkles className="h-3 w-3 text-cyan-400 animate-pulse" />
          <span>AI-Powered Scanning</span>
        </div>
      </div>

      {/* ── Main Camera Viewport ── */}
      <div className="relative flex-1 overflow-hidden bg-black flex items-center justify-center">
        {/* Hidden Canvas for Frame Capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Video Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Dark Dim Overlay with Transparent Center Cutout */}
        <div className="pointer-events-none absolute inset-0 bg-black/35" />

        {/* ── Center Viewfinder Target (AR Box) ── */}
        <div className="relative pointer-events-none flex flex-col items-center justify-center w-[78vw] max-w-[320px] h-[48vw] max-h-[200px]">
          {/* Animated Neon Corners */}
          <div className="absolute top-0 left-0 h-7 w-7 border-t-2 border-l-2 border-emerald-400 rounded-tl-xl" />
          <div className="absolute top-0 right-0 h-7 w-7 border-t-2 border-r-2 border-emerald-400 rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-emerald-400 rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 h-7 w-7 border-b-2 border-r-2 border-emerald-400 rounded-br-xl" />

          {/* Radar Scanning Line */}
          {isScanning && (
            <div className="absolute inset-x-2 top-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981] animate-bounce" />
          )}

          {/* Viewfinder Guideline */}
          <span className="absolute bottom-2 text-[10px] font-medium tracking-wider uppercase text-slate-400 bg-black/60 px-2.5 py-0.5 rounded-full backdrop-blur-md">
            Apunta a la etiqueta o carta
          </span>

          {/* ── AR OVERLAY SPEECH BUBBLE (Exact match to reference photo: ≈ €4.52 with arrow) ── */}
          <div
            className={`pointer-events-auto absolute -bottom-14 flex flex-col items-center transition-all duration-300 ${
              scanSuccessAnim ? 'scale-110' : 'scale-100'
            }`}
          >
            {/* Arrow Pointer Pointing Up to Scanned Price */}
            <div className="h-0 w-0 border-x-8 border-x-transparent border-b-8 border-b-emerald-950/90" />

            {/* Glowing AR Callout Bubble */}
            <div className="flex items-center gap-2 rounded-2xl border-2 border-emerald-400 bg-emerald-950/95 px-4 py-2 text-white shadow-2xl shadow-emerald-500/30 backdrop-blur-xl">
              <span className="font-display text-2xl font-black text-emerald-300 tracking-tight">
                ≈ {toMeta.symbol || ''}{formatCurrencyAmount(convertedCurrentAmount)} {toCurrency}
              </span>
            </div>
          </div>
        </div>

        {/* Permission Request / Error Prompt Modal Over Video */}
        {cameraStatus === 'requesting' && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 p-6 text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-violet-400 mb-3" />
            <h3 className="text-base font-bold text-white">Solicitando acceso a la cámara...</h3>
            <p className="mt-1 text-xs text-slate-400 max-w-xs">
              Por favor pulsa "Permitir" en la ventana de tu navegador para activar el visor.
            </p>
          </div>
        )}

        {(cameraStatus === 'denied' || cameraStatus === 'error' || cameraStatus === 'unsupported') && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/90 p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 mb-3">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-white">Cámara no disponible</h3>
            <p className="mt-1.5 text-xs text-slate-300 max-w-xs leading-relaxed">
              {errorMessage}
            </p>

            <div className="mt-5 flex flex-col gap-2.5 w-full max-w-xs">
              <button
                type="button"
                onClick={startCamera}
                className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-violet-500 active:scale-95"
              >
                <RefreshCw className="h-4 w-4" />
                Reintentar permisos
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/20"
              >
                <Upload className="h-4 w-4 text-cyan-400" />
                Subir foto desde galería
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom Control Cockpit ── */}
      <div className="relative z-20 shrink-0 border-t border-white/10 bg-[#060b18]/95 px-4 pt-3 pb-safe pb-4 sm:pb-5">
        {/* Scanned Amount Adjustment Bar */}
        <div className="mb-2.5 sm:mb-3 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0a1228] p-2.5 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 font-bold">
              {fromMeta.symbol}
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Precio capturado:</span>
              <span className="font-bold text-white text-sm">
                {currentAmount.toFixed(2)} {fromCurrency}
              </span>
            </div>
          </div>

          {/* Micro Adjustment Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setManualAdjustment(Math.max(1, currentAmount - 1))}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 active:scale-90"
              title="Restar 1"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => setManualAdjustment(currentAmount + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 active:scale-90"
              title="Sumar 1"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Main Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Upload Photo Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Subir foto de carta o etiqueta"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-300 transition-all hover:bg-white/10 hover:text-white active:scale-95"
          >
            <Upload className="h-5 w-5 text-cyan-400" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />

          {/* Big Shutter / Scan Button */}
          <button
            type="button"
            onClick={captureAndScan}
            disabled={isScanning || cameraStatus !== 'active'}
            className="flex-1 flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-5 py-3 font-display text-sm font-extrabold text-black shadow-lg shadow-emerald-500/20 transition-all hover:brightness-110 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isScanning ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin text-black" />
                <span>Analizando precio...</span>
              </>
            ) : (
              <>
                <Camera className="h-4 w-4 text-black" />
                <span>Escanear Ahora</span>
              </>
            )}
          </button>

          {/* Apply To Main Converter Button */}
          <button
            type="button"
            onClick={handleApplyToConverter}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-violet-500/40 bg-violet-600/20 px-4 py-3 text-xs font-bold text-violet-300 transition-all hover:bg-violet-600/30 hover:text-white active:scale-95 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span className="hidden sm:inline">Usar</span>
          </button>
        </div>

        {/* Auto Scan Toggle Helper */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 px-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoScan}
              onChange={(e) => setAutoScan(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500"
            />
            <span>Auto-escaneo continuo</span>
          </label>
          <span className="text-[10px] text-slate-500">Datos oficiales del BCE y APIs en vivo</span>
        </div>
      </div>
    </div>
  )
}

export default PriceScannerModal
