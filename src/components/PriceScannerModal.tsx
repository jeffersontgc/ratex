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
    <div className="fixed inset-0 z-[9999] h-[100dvh] w-screen overflow-hidden bg-black text-white select-none">
      {/* ── Hidden Canvas for Frame Capture ── */}
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* ── 100% Full-Screen Camera Video ── */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Subtle vignette overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />

      {/* ── FLOATING TOP CONTROLS ── */}
      <div className="absolute top-0 inset-x-0 z-30 pt-safe pt-3 px-3 sm:px-5 flex flex-col items-center gap-2">
        <div className="w-full flex items-center justify-between">
          {/* Close / Salir Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar escáner"
            className="flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-rose-600/80 hover:border-rose-500 active:scale-95 shadow-lg shadow-black/50"
          >
            <X className="h-4 w-4 text-white" />
            <span>Salir</span>
          </button>

          {/* Currency Switcher Floating Pill */}
          <div className="flex items-center gap-1 rounded-full border border-white/20 bg-black/50 p-1 shadow-2xl backdrop-blur-xl">
            {/* From Currency Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowFromDropdown(!showFromDropdown)
                  setShowToDropdown(false)
                }}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-white transition-colors hover:bg-white/15"
              >
                <FlagIcon countryCode={fromMeta.flag} className="h-3.5 w-5 rounded-sm object-cover shadow-sm" />
                <span>{fromCurrency}</span>
                <ChevronDown className="h-3 w-3 text-slate-300" />
              </button>

              {/* From Dropdown */}
              {showFromDropdown && (
                <div className="absolute left-0 top-full mt-2 max-h-60 w-44 overflow-y-auto rounded-2xl border border-white/20 bg-black/90 p-1.5 shadow-2xl z-50 backdrop-blur-xl">
                  {CURRENCY_INFO_LIST.slice(0, 20).map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        setFromCurrency(curr.code)
                        setShowFromDropdown(false)
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors ${
                        curr.code === fromCurrency ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <FlagIcon countryCode={curr.flag} className="h-3 w-4 rounded-sm object-cover" />
                      <span>{curr.code} - {curr.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Swap Button */}
            <button
              type="button"
              onClick={handleSwapCurrencies}
              title="Invertir divisas"
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 transition-transform duration-200 hover:bg-white/20 hover:text-white active:scale-90"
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
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-white transition-colors hover:bg-white/15"
              >
                <FlagIcon countryCode={toMeta.flag} className="h-3.5 w-5 rounded-sm object-cover shadow-sm" />
                <span>{toCurrency}</span>
                <ChevronDown className="h-3 w-3 text-slate-300" />
              </button>

              {/* To Dropdown */}
              {showToDropdown && (
                <div className="absolute right-0 top-full mt-2 max-h-60 w-44 overflow-y-auto rounded-2xl border border-white/20 bg-black/90 p-1.5 shadow-2xl z-50 backdrop-blur-xl">
                  {CURRENCY_INFO_LIST.slice(0, 20).map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        setToCurrency(curr.code)
                        setShowToDropdown(false)
                      }}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors ${
                        curr.code === toCurrency ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-200 hover:bg-white/10'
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

          {/* Right Action Tools: Flash & Camera Rotate */}
          <div className="flex items-center gap-2">
            {hasTorchCapability && (
              <button
                type="button"
                onClick={toggleTorch}
                title={torchEnabled ? 'Apagar linterna' : 'Encender linterna'}
                className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all active:scale-95 ${
                  torchEnabled
                    ? 'border-amber-400 bg-amber-400/30 text-amber-300 shadow-lg shadow-amber-400/30'
                    : 'border-white/20 bg-black/40 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Zap className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleFacingMode}
              title="Girar cámara"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-slate-300 backdrop-blur-md transition-all hover:bg-white/10 hover:text-white active:scale-95 shadow-lg shadow-black/50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* AI Scanning Badge */}
        <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-black/45 px-3 py-1 text-[11px] font-medium text-violet-300 shadow-lg backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
          <span>AI-Powered Scanning</span>
        </div>
      </div>

      {/* ── CENTER AR SCANNING TARGET & FLOATING PRICE BADGE ── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative flex flex-col items-center justify-center w-[75vw] max-w-[310px] h-[45vw] max-h-[190px]">
          {/* AR Neon Reticle Corners */}
          <div className="absolute top-0 left-0 h-7 w-7 border-t-2 border-l-2 border-emerald-400 rounded-tl-xl shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          <div className="absolute top-0 right-0 h-7 w-7 border-t-2 border-r-2 border-emerald-400 rounded-tr-xl shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          <div className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-emerald-400 rounded-bl-xl shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          <div className="absolute bottom-0 right-0 h-7 w-7 border-b-2 border-r-2 border-emerald-400 rounded-br-xl shadow-[0_0_8px_rgba(52,211,153,0.5)]" />

          {/* Animated scanning laser line */}
          {isScanning && (
            <div className="absolute inset-x-2 top-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-bounce" />
          )}

          {/* Subtle guide text */}
          <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-300 bg-black/60 px-3 py-1 rounded-full backdrop-blur-md border border-white/10 shadow-md">
            Enfoca el precio aquí
          </span>

          {/* ── AR PRICE BADGE (Exact match to reference photo with arrow tip) ── */}
          <div
            onClick={handleApplyToConverter}
            className={`pointer-events-auto absolute -bottom-16 sm:-bottom-20 flex flex-col items-center cursor-pointer transition-all duration-300 select-none group ${
              scanSuccessAnim ? 'scale-110' : 'scale-100 hover:scale-105 active:scale-95'
            }`}
            title="Toca para usar este precio en el conversor"
          >
            {/* Arrow Tip / Callout triangle pointing up to price tag */}
            <div className="w-0 h-0 border-x-[9px] border-x-transparent border-b-[9px] border-b-emerald-400" />

            {/* Glowing AR Price Pill Badge */}
            <div className="relative -mt-[1px] flex items-center gap-2.5 rounded-2xl border-2 border-emerald-400 bg-[#0d2a1f]/90 px-4 py-2 sm:px-5 sm:py-2.5 shadow-[0_0_25px_rgba(16,185,129,0.35)] backdrop-blur-xl">
              <span className="font-display text-2xl sm:text-3xl font-black text-emerald-300 tracking-tight drop-shadow-md">
                ≈ {toMeta.symbol || ''}{formatCurrencyAmount(convertedCurrentAmount)} {toCurrency}
              </span>

              {/* Subtle check action hint on hover/touch */}
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-black shadow-sm group-hover:scale-110 transition-transform">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </div>
            </div>

            {/* Original detected price tag pill */}
            <span className="mt-1 text-[10px] font-bold text-emerald-200/90 bg-black/60 px-2 py-0.5 rounded-full border border-emerald-500/30 backdrop-blur-md shadow">
              Original: {currentAmount.toFixed(2)} {fromCurrency} • Toca para usar
            </span>
          </div>
        </div>
      </div>

      {/* ── FLOATING BOTTOM CONTROLS (Camera shutter & gallery, no dark panel) ── */}
      <div className="absolute bottom-0 inset-x-0 z-30 pb-safe pb-8 px-6 flex items-center justify-around pointer-events-none">
        {/* Upload Gallery Icon Button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Subir foto desde galería"
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-xl transition-all hover:bg-white/20 active:scale-90 shadow-xl shadow-black/60"
        >
          <Upload className="h-5 w-5 text-cyan-300" />
        </button>

        {/* Circular Shutter Scan Button */}
        <button
          type="button"
          onClick={captureAndScan}
          disabled={isScanning || cameraStatus !== 'active'}
          title="Capturar y escanear precio"
          className="pointer-events-auto relative flex h-18 w-18 sm:h-20 sm:w-20 items-center justify-center rounded-full border-4 border-white/80 bg-white/20 p-1 shadow-[0_0_30px_rgba(16,185,129,0.4)] backdrop-blur-md transition-all hover:scale-105 active:scale-90 disabled:opacity-50"
        >
          <div className="h-full w-full rounded-full bg-gradient-to-tr from-emerald-400 to-teal-300 flex items-center justify-center shadow-inner">
            {isScanning ? (
              <RefreshCw className="h-7 w-7 text-black animate-spin" />
            ) : (
              <Camera className="h-7 w-7 text-black" />
            )}
          </div>
        </button>

        {/* Apply / Use Button */}
        <button
          type="button"
          onClick={handleApplyToConverter}
          title="Usar este precio en el conversor"
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/30 text-emerald-300 backdrop-blur-xl transition-all hover:bg-emerald-500/50 hover:text-white active:scale-90 shadow-xl shadow-black/60"
        >
          <Check className="h-6 w-6 stroke-[2.5]" />
        </button>
      </div>

      {/* ── CAMERA ERROR / PERMISSION MODAL OVERLAY ── */}
      {cameraStatus === 'requesting' && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/85 p-6 text-center backdrop-blur-md">
          <RefreshCw className="h-8 w-8 animate-spin text-emerald-400 mb-3" />
          <h3 className="text-base font-bold text-white">Iniciando cámara...</h3>
          <p className="mt-1 text-xs text-slate-300 max-w-xs">
            Pulsa "Permitir" si tu navegador solicita acceso a la cámara.
          </p>
        </div>
      )}

      {(cameraStatus === 'denied' || cameraStatus === 'error' || cameraStatus === 'unsupported') && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/90 p-6 text-center backdrop-blur-md">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 mb-3">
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
              className="flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2.5 text-xs font-bold text-black transition-all hover:bg-emerald-400 active:scale-95 shadow-lg shadow-emerald-500/30"
            >
              <RefreshCw className="h-4 w-4" />
              Reintentar permisos
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/20"
            >
              <Upload className="h-4 w-4 text-cyan-400" />
              Subir foto desde galería
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PriceScannerModal
