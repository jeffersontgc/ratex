"use client"

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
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
  // Auto scan enabled by default for seamless AR experience
  const [autoScan, setAutoScan] = useState(true)
  const [scanSuccessAnim, setScanSuccessAnim] = useState(false)
  const [tapRipple, setTapRipple] = useState<{ x: number; y: number } | null>(null)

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
          'Permiso denegado. Permite el acceso a la cámara en los ajustes de tu navegador.'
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

  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  // Effect to manage camera lifecycle with modal open/close
  useEffect(() => {
    if (typeof document === 'undefined') return

    if (isOpen) {
      document.body.classList.add('scanner-active')
      document.body.style.overflow = 'hidden'
      startCamera()
    } else {
      document.body.classList.remove('scanner-active')
      document.body.style.overflow = ''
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
      document.body.classList.remove('scanner-active')
      document.body.style.overflow = ''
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
      const priceRegex = /(?:[$€£¥₹]|AED|USD|EUR|MXN|COP|BRL|GBP)?\s*([0-9]{1,4}(?:[.,][0-9]{2,3})*(?:[.,][0-9]{1,2})|[0-9]{1,4})/gi

      const lines = text.split('\n')
      const results: DetectedPrice[] = []
      const seenAmounts = new Set<number>()

      for (const line of lines) {
        const matches = Array.from(line.matchAll(priceRegex))
        for (const match of matches) {
          const rawNum = match[1]
          if (!rawNum) continue

          let cleanStr = rawNum.replace(/\s/g, '')
          if (cleanStr.includes(',') && cleanStr.includes('.')) {
            cleanStr = cleanStr.replace(/,/g, '')
          } else if (cleanStr.includes(',')) {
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
  // Run continuous automatic OCR on an Image / Canvas
  const processFrameOCR = async (imageSource: HTMLCanvasElement | HTMLImageElement) => {
    if (isScanning) return
    setIsScanning(true)

    try {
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
        setTimeout(() => setScanSuccessAnim(false), 800)
      }
    } catch (err) {
      console.warn('OCR processing error:', err)
    } finally {
      setIsScanning(false)
    }
  }

  // Capture current video frame and scan
  const captureAndScan = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || isScanning) return
    const video = videoRef.current
    const canvas = canvasRef.current

    if (video.videoWidth === 0 || video.videoHeight === 0) return

    canvas.width = Math.min(video.videoWidth, 800)
    canvas.height = Math.min(video.videoHeight, 600)
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    processFrameOCR(canvas)
  }, [isScanning, fromCurrency, toCurrency, storeRates, storeBase])

  // Handle tap on screen to trigger immediate focus scan with visual ripple
  const handleViewportTap = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('.pointer-events-auto')) {
      return
    }

    let clientX = 0
    let clientY = 0
    if ('touches' in e && e.touches.length > 0) {
      const touch = e.touches[0]
      if (touch) {
        clientX = touch.clientX
        clientY = touch.clientY
      }
    } else if ('clientX' in e) {
      clientX = (e as React.MouseEvent).clientX
      clientY = (e as React.MouseEvent).clientY
    }

    setTapRipple({ x: clientX, y: clientY })
    setTimeout(() => setTapRipple(null), 500)

    captureAndScan()
  }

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

  // Automatic high-frequency scanner: runs smoothly as soon as camera is ready
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (isOpen && autoScan && cameraStatus === 'active') {
      // Run right after opening
      const initialDelay = setTimeout(() => {
        captureAndScan()
      }, 700)

      // Continuous automatic detection loop
      timer = setInterval(() => {
        captureAndScan()
      }, 1400)

      return () => {
        clearTimeout(initialDelay)
        clearInterval(timer)
      }
    }
  }, [isOpen, autoScan, cameraStatus, captureAndScan])

  // Recalculate converted price when currencies change
  const currentAmount = manualAdjustment ?? (selectedPrice?.amount ?? (detectedPrices[0]?.amount || null))
  const convertedCurrentAmount = currentAmount !== null
    ? convertCurrency(currentAmount, fromCurrency, toCurrency, storeRates, storeBase)
    : null

  // Swap currencies
  const handleSwapCurrencies = (e: React.MouseEvent) => {
    e.stopPropagation()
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
    if (currentAmount !== null) {
      setStoreAmount(currentAmount)
      setStoreSource(fromCurrency)
      setStoreTarget(toCurrency)
      onClose()
    }
  }

  if (!isOpen || !mounted) return null

  const fromMeta = getCurrencyMeta(fromCurrency)
  const toMeta = getCurrencyMeta(toCurrency)

  return createPortal(
    <div
      onClick={handleViewportTap}
      onTouchStart={handleViewportTap}
      className="fixed inset-0 z-[999999] h-[100dvh] w-screen overflow-hidden bg-black text-white select-none"
    >
      {/* ── Hidden Canvas & File Input ── */}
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

      {/* Touch-to-focus ripple */}
      {tapRipple && (
        <div
          className="pointer-events-none fixed z-30 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-400 bg-emerald-400/20 animate-ping"
          style={{ left: tapRipple.x, top: tapRipple.y }}
        />
      )}

      {/* ── TOP-RIGHT CLOSE BUTTON ── */}
      <div className="absolute top-0 right-0 z-40 p-4 sm:p-6 pt-[max(env(safe-area-inset-top),16px)] pointer-events-none">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar escáner"
          className="pointer-events-auto flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-xl transition-all hover:bg-rose-600/80 hover:border-rose-500/50 active:scale-90 shadow-xl shadow-black/50 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* ── FLOATING TOP HEADER (Centered with top spacing) ── */}
      <header
        className="absolute top-0 inset-x-0 z-30 flex flex-col items-center gap-2.5 px-4 pt-[max(env(safe-area-inset-top),24px)] sm:pt-7 pointer-events-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Currency Capsules [ Flag AED ] ⇄ [ Flag EUR ] */}
        <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
          {/* From Currency Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowFromDropdown(!showFromDropdown)
                setShowToDropdown(false)
              }}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-[#252f44]/85 hover:bg-[#2f3b54] px-4 py-2 sm:px-4.5 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xl backdrop-blur-xl transition-all active:scale-95 cursor-pointer"
            >
              <FlagIcon countryCode={fromMeta.flag} className="h-3.5 w-5 rounded-[3px] object-cover shadow-xs" />
              <span className="tracking-wide">{fromCurrency}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 -mr-0.5" />
            </button>

            {showFromDropdown && (
              <div className="absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 top-full mt-2 max-h-56 w-48 overflow-y-auto rounded-2xl border border-white/20 bg-[#070e1e]/95 p-1.5 shadow-2xl z-50 backdrop-blur-xl">
                {CURRENCY_INFO_LIST.slice(0, 24).map((curr) => (
                  <button
                    key={curr.code}
                    type="button"
                    onClick={() => {
                      setFromCurrency(curr.code)
                      setShowFromDropdown(false)
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                      curr.code === fromCurrency ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <FlagIcon countryCode={curr.flag} className="h-3 w-4 rounded-xs object-cover" />
                    <span>{curr.code} - {curr.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button (Arrows) */}
          <button
            type="button"
            onClick={handleSwapCurrencies}
            title="Invertir divisas"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 transition-all hover:text-white hover:scale-110 active:rotate-180 cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          {/* To Currency Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowToDropdown(!showToDropdown)
                setShowFromDropdown(false)
              }}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-[#252f44]/85 hover:bg-[#2f3b54] px-4 py-2 sm:px-4.5 sm:py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xl backdrop-blur-xl transition-all active:scale-95 cursor-pointer"
            >
              <FlagIcon countryCode={toMeta.flag} className="h-3.5 w-5 rounded-[3px] object-cover shadow-xs" />
              <span className="tracking-wide">{toCurrency}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 -mr-0.5" />
            </button>

            {showToDropdown && (
              <div className="absolute right-1/2 translate-x-1/2 sm:right-0 sm:translate-x-0 top-full mt-2 max-h-56 w-48 overflow-y-auto rounded-2xl border border-white/20 bg-[#070e1e]/95 p-1.5 shadow-2xl z-50 backdrop-blur-xl">
                {CURRENCY_INFO_LIST.slice(0, 24).map((curr) => (
                  <button
                    key={curr.code}
                    type="button"
                    onClick={() => {
                      setToCurrency(curr.code)
                      setShowToDropdown(false)
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                      curr.code === toCurrency ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <FlagIcon countryCode={curr.flag} className="h-3 w-4 rounded-xs object-cover" />
                    <span>{curr.code} - {curr.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Auto-Scanning Status Indicator */}
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-black/55 px-3 py-1 text-[11px] font-semibold text-emerald-300 shadow-lg backdrop-blur-xl">
          {isScanning ? (
            <>
              <RefreshCw className="h-3 w-3 animate-spin text-emerald-400" />
              <span>Detectando precios en vivo...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3 text-cyan-400" />
              <span>Escaneo automático activo</span>
            </>
          )}
        </div>
      </header>

      {/* ── CENTER VIEWPORT WITH LIVE DETECTION & SIDE-BY-SIDE BADGE ── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4">
        {/* AR Scan Target Reticle */}
        <div className="relative flex flex-col items-center justify-center w-[76vw] max-w-[300px] h-[40vw] max-h-[160px]">
          {/* Clean neon corner guides */}
          <div className="absolute top-0 left-0 h-6 w-6 border-t-2 border-l-2 border-emerald-400 rounded-tl-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <div className="absolute top-0 right-0 h-6 w-6 border-t-2 border-r-2 border-emerald-400 rounded-tr-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <div className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-emerald-400 rounded-bl-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <div className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-emerald-400 rounded-br-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />

          {/* Continuous scanning laser sweep */}
          <div className="absolute inset-x-2 top-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-pulse" />

          {/* ── AR PRICE BADGE: PRECIO ORIGINAL + CONVERSIÓN A LA PAR ── */}
          {currentAmount !== null && convertedCurrentAmount !== null && (
            <div
              onClick={handleApplyToConverter}
              className={`pointer-events-auto absolute -bottom-16 sm:-bottom-20 flex flex-col items-center cursor-pointer transition-all duration-300 select-none ${
                scanSuccessAnim ? 'scale-105' : 'scale-100 hover:scale-105 active:scale-95'
              }`}
              title="Toca para usar este precio en el conversor"
            >
              {/* Arrow pointing directly to detected price */}
              <div className="w-0 h-0 border-x-[8px] border-x-transparent border-b-[8px] border-b-[#22c55e]" />

              {/* Speech bubble: Original price + Converted price SIDE-BY-SIDE (a la par) */}
              <div className="relative -mt-[1px] flex items-center gap-2 sm:gap-3 rounded-2xl border-2 border-[#22c55e] bg-[#0c2419]/95 px-3.5 py-2 sm:px-5 sm:py-2.5 shadow-[0_4px_24px_rgba(34,197,94,0.45)] backdrop-blur-xl">
                {/* 1. Precio Original Detectado */}
                <div className="flex items-center gap-1.5 pr-2 sm:pr-3 border-r border-white/20">
                  <span className="text-[10px] sm:text-xs font-semibold text-emerald-300/80 uppercase">
                    {fromCurrency}
                  </span>
                  <span className="font-display text-lg sm:text-xl font-bold text-slate-200">
                    {formatCurrencyAmount(currentAmount)}
                  </span>
                </div>

                {/* 2. Conversión Directa a la par (Right beside it) */}
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-xl sm:text-2xl font-black text-white tracking-tight drop-shadow-sm">
                    ≈ {toMeta.symbol || ''}{formatCurrencyAmount(convertedCurrentAmount)}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-400">
                    {toCurrency}
                  </span>
                </div>
              </div>

              {/* Sub-hint */}
              <span className="mt-1 text-[10px] font-bold text-emerald-200/90 bg-black/60 px-2 py-0.5 rounded-full border border-emerald-500/30 backdrop-blur-md shadow">
                Toca para usar en el conversor
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── MINIMAL BOTTOM BAR (Controls: Flash, Flip Camera & Gallery) ── */}
      <footer className="absolute bottom-0 inset-x-0 z-20 pb-[max(env(safe-area-inset-bottom),20px)] flex flex-col items-center justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-2.5 py-1.5 backdrop-blur-xl shadow-2xl">
          {hasTorchCapability && (
            <button
              type="button"
              onClick={toggleTorch}
              title="Linterna"
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-90 cursor-pointer ${
                torchEnabled
                  ? 'border border-amber-400 bg-amber-400/30 text-amber-300 shadow-amber-400/30'
                  : 'text-slate-300 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Zap className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleFacingMode}
            title="Cambiar cámara"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition-transform hover:bg-white/15 hover:text-white active:scale-90 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <div className="h-4 w-px bg-white/20 my-auto mx-0.5" />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Subir foto desde galería"
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-slate-300 transition-all hover:bg-white/15 hover:text-white active:scale-95 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-cyan-300" />
            <span>Galería</span>
          </button>
        </div>
      </footer>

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
    </div>,
    document.body
  )
}

export default PriceScannerModal
