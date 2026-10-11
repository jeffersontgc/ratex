"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { createPortal } from "react-dom";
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
  Search,
} from "lucide-react";
import { useConverterStore } from "../store/useConverterStore";
import { useRatesStore } from "../store/useRatesStore";
import {
  convertCurrency,
  formatCurrencyAmount,
  formatExchangeRate,
  getCurrencyMeta,
  getSingleRate,
} from "../utils/util";
import { CURRENCY_INFO_LIST } from "../utils/data";
import FlagIcon from "./FlagIcon";

export interface PriceScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type CameraStatus =
  | "idle"
  | "requesting"
  | "active"
  | "denied"
  | "unsupported"
  | "error";

interface DetectedPrice {
  id: string;
  rawText: string;
  amount: number;
  currencyCode?: string;
  convertedAmount: number;
  confidence?: number;
  box?: { x: number; y: number; width: number; height: number };
}

export const PriceScannerModal: React.FC<PriceScannerModalProps> = ({
  isOpen,
  onClose,
}) => {
  // Store values
  const storeRates = useRatesStore((state) => state.rates);
  const storeBase = useRatesStore((state) => state.base) || "USD";
  const storeSource = useConverterStore((state) => state.sourceCurrency);
  const storeTarget = useConverterStore((state) => state.targetCurrency);
  const setStoreAmount = useConverterStore((state) => state.setAmount);
  const setStoreSource = useConverterStore((state) => state.setSourceCurrency);
  const setStoreTarget = useConverterStore((state) => state.setTargetCurrency);

  // Local currency selection
  const [fromCurrency, setFromCurrency] = useState<string>(
    storeSource || "USD",
  );
  const [toCurrency, setToCurrency] = useState<string>(storeTarget || "EUR");
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [currencySearch, setCurrencySearch] = useState("");
  const dropdownOpenRef = useRef(false);

  useEffect(() => {
    dropdownOpenRef.current = showFromDropdown || showToDropdown;
  }, [showFromDropdown, showToDropdown]);

  const currentPairRate = useMemo(() => {
    return getSingleRate(fromCurrency, toCurrency, storeRates, storeBase);
  }, [fromCurrency, toCurrency, storeRates, storeBase]);

  const filteredCurrencies = useMemo(() => {
    if (!currencySearch.trim()) return CURRENCY_INFO_LIST.slice(0, 24);
    const q = currencySearch.toLowerCase().trim();
    return CURRENCY_INFO_LIST.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q),
    ).slice(0, 24);
  }, [currencySearch]);

  // Camera & Stream refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const tesseractWorkerRef = useRef<any>(null);

  // UI States
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment",
  );
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [hasTorchCapability, setHasTorchCapability] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  // Auto scan enabled by default for seamless AR experience
  const [autoScan, setAutoScan] = useState(true);
  const [scanSuccessAnim, setScanSuccessAnim] = useState(false);
  const [tapRipple, setTapRipple] = useState<{ x: number; y: number } | null>(
    null,
  );

  // Detected prices state
  const [detectedPrices, setDetectedPrices] = useState<DetectedPrice[]>([]);
  const [selectedPrice, setSelectedPrice] = useState<DetectedPrice | null>(
    null,
  );
  const [manualAdjustment, setManualAdjustment] = useState<number | null>(null);
  const [activeOcrEngine, setActiveOcrEngine] = useState<
    "python" | "client" | "auto"
  >("auto");
  const [processingMs, setProcessingMs] = useState<number | null>(null);

  // Sync with store initial currencies
  useEffect(() => {
    if (isOpen) {
      setFromCurrency(storeSource || "USD");
      setToCurrency(storeTarget || "EUR");
    }
  }, [isOpen, storeSource, storeTarget]);

  // Stop camera stream cleanly
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Start camera stream
  const startCamera = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraStatus("unsupported");
      setErrorMessage(
        "Tu navegador o dispositivo no soporta acceso a la cámara.",
      );
      return;
    }

    setCameraStatus("requesting");
    setErrorMessage("");
    stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(() => {});
        };
      }

      // Check torch capability
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        const capabilities = videoTrack.getCapabilities?.() as any;
        setHasTorchCapability(Boolean(capabilities?.torch));
      }

      setCameraStatus("active");
    } catch (err: any) {
      console.error("Camera access error:", err);
      if (
        err.name === "NotAllowedError" ||
        err.name === "PermissionDeniedError"
      ) {
        setCameraStatus("denied");
        setErrorMessage(
          "Permiso denegado. Permite el acceso a la cámara en los ajustes de tu navegador.",
        );
      } else {
        setCameraStatus("error");
        setErrorMessage(
          "No se pudo conectar con la cámara. Intenta subir una foto o verifica los permisos.",
        );
      }
    }
  }, [facingMode, stopCamera]);

  // Toggle Torch/Flashlight
  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (!track) return;

    try {
      const nextTorch = !torchEnabled;
      await track.applyConstraints({
        advanced: [{ torch: nextTorch } as any],
      });
      setTorchEnabled(nextTorch);
    } catch (e) {
      console.warn("Torch toggle failed:", e);
    }
  };

  // Toggle Camera Front / Back
  const toggleFacingMode = () => {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    setTorchEnabled(false);
  };

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Effect to manage camera lifecycle with modal open/close
  useEffect(() => {
    if (typeof document === "undefined") return;

    if (isOpen) {
      document.body.classList.add("scanner-active");
      document.body.style.overflow = "hidden";
      startCamera();
    } else {
      document.body.classList.remove("scanner-active");
      document.body.style.overflow = "";
      stopCamera();
      setDetectedPrices([]);
      setSelectedPrice(null);
      setIsScanning(false);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dropdownOpenRef.current) {
          setShowFromDropdown(false);
          setShowToDropdown(false);
          return;
        }
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("scanner-active");
      document.body.style.overflow = "";
      stopCamera();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, startCamera, stopCamera, onClose]);

  // Cleanup Tesseract worker on unmount
  useEffect(() => {
    return () => {
      if (tesseractWorkerRef.current) {
        tesseractWorkerRef.current.terminate().catch(() => {});
        tesseractWorkerRef.current = null;
      }
    };
  }, []);

  // Parse price strings from OCR text
  // Helper function to validate and parse genuine retail price tokens
  // Accurately differentiates integers like 150 from decimals like 1.20
  const parseRetailPriceToken = (
    rawStr: string,
    precedingWord: string,
    followingWord: string
  ): { amount: number; confidence: number; currency?: string } | null => {
    const s = rawStr.trim();

    // 1. Barcode check: 6 or more consecutive digits without any separators
    if (/^\d{6,}$/.test(s)) return null;

    // 2. Reject dates or times (e.g. 10/11/26, 2024-2028, 12:30)
    if (/\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/.test(s) || /^\d{1,2}:\d{2}$/.test(s)) return null;
    if (/^(19\d\d|20\d\d)$/.test(s)) return null; // Standalone 4-digit years like 2024-2027

    // 3. Reject package measurements or units attached or directly following
    // e.g. "150g", "500ml", "1.5L", "100%", "24h", "12pz", "300kcal"
    const unitRegex = /^(?:g|gr|kg|kgr|mg|ml|cl|dl|l|lt|ltr|oz|lb|lbs|cm|mm|m|km|in|pcs|pza|pz|u|unid|pack|x|%|cal|kcal|kj|w|v|hz|mah|gb|mb|tb|dpi|fps|°c|°f)$/i;
    if (unitRegex.test(followingWord)) return null;
    if (/[0-9](?:g|gr|kg|kgr|mg|ml|cl|l|lt|oz|lb|lbs|cm|mm|m|pcs|pz|pza|%|kcal|w|v|mah|gb)\b/i.test(s)) return null;

    // 4. Reject phone numbers or hyphenated codes: "55-1234"
    if (/^\d+-\d+$/.test(s)) return null;

    // 5. Detect explicit currency symbols or codes
    let detectedCurrency: string | undefined = undefined;
    let confidence = 50; // Base confidence

    const currMatches = s.match(/([$€£¥₹]|AED|USD|EUR|MXN|COP|BRL|CAD|PEN|DHS|DH)/i);
    const contextCurr = `${precedingWord} ${followingWord}`.match(/([$€£¥₹]|AED|USD|EUR|MXN|COP|BRL|CAD|PEN|DHS|DH)/i);
    const matchedCurr = currMatches?.[1] || contextCurr?.[1];

    if (matchedCurr) {
      confidence += 35; // High confidence if currency was explicitly present
      const upper = matchedCurr.toUpperCase();
      if (upper.includes("$")) {
        detectedCurrency = ["USD", "MXN", "CAD", "COP"].includes(fromCurrency) ? fromCurrency : "USD";
      } else if (upper.includes("€")) {
        detectedCurrency = "EUR";
      } else if (upper.includes("£")) {
        detectedCurrency = "GBP";
      } else if (upper.includes("¥")) {
        detectedCurrency = "JPY";
      } else if (upper.includes("AED") || upper.includes("DHS") || upper.includes("DH")) {
        detectedCurrency = "AED";
      } else {
        detectedCurrency = upper;
      }
    }

    // Check retail context keywords ("precio", "price", "total", "oferta", "sale")
    if (/(?:precio|price|total|oferta|sale|promo|antes|ahora|cost|valor)/i.test(precedingWord)) {
      confidence += 20;
    }

    // 6. Strip all characters except digits, dots, commas
    let numStr = s.replace(/[^0-9.,]/g, "");
    if (!numStr) return null;

    // Strip trailing/leading punctuation (e.g. "150." -> "150")
    numStr = numStr.replace(/^[.,]+|[.,]+$/g, "");
    if (!numStr) return null;

    // 7. Parse Integer vs Decimal vs Thousands accurately:
    let finalAmount = NaN;
    const hasComma = numStr.includes(",");
    const hasDot = numStr.includes(".");

    if (hasComma && hasDot) {
      // Both present: determine which is thousands vs decimal
      const lastComma = numStr.lastIndexOf(",");
      const lastDot = numStr.lastIndexOf(".");
      if (lastDot > lastComma) {
        // e.g. "1,500.50" -> comma is thousand, dot is decimal
        finalAmount = parseFloat(numStr.replace(/,/g, ""));
      } else {
        // e.g. "1.500,50" -> dot is thousand, comma is decimal
        finalAmount = parseFloat(numStr.replace(/\./g, "").replace(",", "."));
      }
    } else if (hasDot) {
      // Only dot present: e.g. "1.20", "150.00", "1.500"
      const parts = numStr.split(".");
      if (parts.length === 2) {
        const whole = parts[0] ?? "";
        const decimals = parts[1] ?? "";
        if (decimals.length === 1 || decimals.length === 2) {
          // Exactly 1 or 2 decimals -> DECIMAL (e.g. 1.20, 9.99, 0.50)
          finalAmount = parseFloat(numStr);
          confidence += 15;
        } else if (decimals.length === 3 && whole.length <= 3) {
          // Exactly 3 digits -> Thousands (e.g. 1.500 -> 1500)
          finalAmount = parseFloat(whole + decimals);
        } else {
          finalAmount = parseFloat(numStr);
        }
      } else {
        // Multiple dots: e.g. "1.000.000"
        finalAmount = parseFloat(numStr.replace(/\./g, ""));
      }
    } else if (hasComma) {
      // Only comma present: e.g. "1,20", "150,00", "1,500"
      const parts = numStr.split(",");
      if (parts.length === 2) {
        const whole = parts[0] ?? "";
        const decimals = parts[1] ?? "";
        if (decimals.length === 1 || decimals.length === 2) {
          // Exactly 1 or 2 decimals -> DECIMAL (e.g. 1,20 -> 1.2)
          finalAmount = parseFloat(numStr.replace(",", "."));
          confidence += 15;
        } else if (decimals.length === 3 && whole.length <= 3) {
          // Exactly 3 digits -> Thousands (e.g. 1,500 -> 1500)
          finalAmount = parseFloat(whole + decimals);
        } else {
          finalAmount = parseFloat(numStr.replace(",", "."));
        }
      } else {
        finalAmount = parseFloat(numStr.replace(/,/g, ""));
      }
    } else {
      // NO separator at all -> PURE INTEGER (e.g. 150, 25, 1200)
      finalAmount = parseInt(numStr, 10);
      if (numStr.length >= 6) return null; // Reject overly long barcodes
    }

    if (!Number.isFinite(finalAmount) || finalAmount < 0.1 || finalAmount > 999999) {
      return null;
    }

    return {
      amount: finalAmount,
      confidence,
      currency: detectedCurrency,
    };
  };

  // Parse price strings from OCR text with strict letters & units filtering
  const extractPricesFromText = useCallback(
    (text: string): DetectedPrice[] => {
      const lines = text.split("\n");
      const candidates: DetectedPrice[] = [];
      const seenAmounts = new Set<number>();

      for (const line of lines) {
        const lowerLine = line.toLowerCase();
        // Ignore lines with technical metadata, barcodes or urls
        if (
          lowerLine.includes("sku") ||
          lowerLine.includes("ref") ||
          lowerLine.includes("lote") ||
          lowerLine.includes("serial") ||
          lowerLine.includes("barcode") ||
          lowerLine.includes("http") ||
          lowerLine.includes("www.")
        ) {
          continue;
        }

        // Tokenize line into words
        const words = line.trim().split(/\s+/).filter(Boolean);

        for (let i = 0; i < words.length; i++) {
          const word = words[i]!;
          const prevWord = i > 0 ? words[i - 1]! : "";
          const nextWord = i < words.length - 1 ? words[i + 1]! : "";

          // Must contain at least one digit! Pure words ("CHOCOLATE", "ARROZ", "OFERTA") are strictly ignored.
          if (!/\d/.test(word)) {
            continue;
          }

          // If word has alphabetic letters, verify if they are strictly a valid currency code.
          // Non-currency letters (e.g. "150g", "500ml", "A150", "REF20", "V1.0") cause immediate rejection!
          const nonCurrencyLetters = word.replace(
            /[$€£¥₹]|AED|USD|EUR|MXN|COP|BRL|CAD|PEN|DHS|DH|[0-9.,]/gi,
            ""
          );
          if (nonCurrencyLetters.length > 0) {
            continue;
          }

          const parsed = parseRetailPriceToken(word, prevWord, nextWord);
          if (!parsed) continue;

          const { amount, confidence, currency } = parsed;
          if (seenAmounts.has(amount)) continue;
          seenAmounts.add(amount);

          const lineCurrency = currency || fromCurrency;
          const converted = convertCurrency(
            amount,
            lineCurrency,
            toCurrency,
            storeRates,
            storeBase
          );

          candidates.push({
            id: `${amount}-${Date.now()}-${Math.random()}`,
            rawText: word,
            amount,
            convertedAmount: converted,
            currencyCode: lineCurrency,
            confidence,
          });
        }
      }

      // Sort by confidence: prioritize numbers with explicit currency signs or 2-decimal retail format
      candidates.sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
      return candidates;
    },
    [fromCurrency, toCurrency, storeRates, storeBase]
  );

  // High-performance client-side OCR engine
  const processFrameOCR = async (
    imageSource: HTMLCanvasElement | HTMLImageElement,
  ) => {
    if (isScanning) return;
    setIsScanning(true);
    const t0 = performance.now();

    try {
      const { createWorker } = await import("tesseract.js");

      if (!tesseractWorkerRef.current) {
        const worker = await createWorker("eng");
        // Allow letters, digits and symbols so Tesseract DOES NOT distort words into fake digits!
        await worker.setParameters({
          tessedit_char_whitelist:
            "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,$€£¥₹-/",
          tessedit_pageseg_mode: "11" as any, // Sparse text: ideal for price tags and retail labels
        });
        tesseractWorkerRef.current = worker;
      }

      const ret = await tesseractWorkerRef.current.recognize(imageSource);
      const recognizedText = ret?.data?.text || "";
      const elapsed = Math.round(performance.now() - t0);
      setProcessingMs(elapsed);
      setActiveOcrEngine("client");

      const prices = extractPricesFromText(recognizedText);

      if (prices.length > 0) {
        setDetectedPrices(prices);
        setSelectedPrice(prices[0] || null);
        setManualAdjustment(null);
        setScanSuccessAnim(true);
        setTimeout(() => setScanSuccessAnim(false), 800);
      }
    } catch (err) {
      console.warn("OCR processing error:", err);
    } finally {
      setIsScanning(false);
    }
  };

  // Capture current video frame with Region-of-Interest (ROI) crop & Contrast boost
  const captureAndScan = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (vw === 0 || vh === 0) return;

    // Central precision square reticle (tight crop to isolate only the target number)
    const minDim = Math.min(vw, vh);
    const cropSize = Math.round(minDim * 0.35);
    const startX = Math.round((vw - cropSize) / 2);
    const startY = Math.round((vh - cropSize) / 2);

    // Destination canvas: compact 260x260 square (fast, razor-sharp focus)
    canvas.width = 260;
    canvas.height = 260;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Draw only the focused square target area
    ctx.drawImage(
      video,
      startX,
      startY,
      cropSize,
      cropSize,
      0,
      0,
      canvas.width,
      canvas.height,
    );

    // Pre-processing: Grayscale & Adaptive Linear Contrast Normalization
    // Preserves fine details like decimal dots (1.20) and crisp integers (150)
    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const len = data.length;

      let minGray = 255;
      let maxGray = 0;
      for (let i = 0; i < len; i += 4) {
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        if (gray < minGray) minGray = gray;
        if (gray > maxGray) maxGray = gray;
      }

      const range = maxGray - minGray || 1;
      for (let i = 0; i < len; i += 4) {
        const r = data[i] ?? 0;
        const g = data[i + 1] ?? 0;
        const b = data[i + 2] ?? 0;
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        const normalized = Math.min(
          255,
          Math.max(0, Math.round(((gray - minGray) / range) * 255))
        );
        data[i] = normalized;
        data[i + 1] = normalized;
        data[i + 2] = normalized;
      }
      ctx.putImageData(imgData, 0, 0);
    } catch {
      // Graceful fallback if getImageData throws
    }

    processFrameOCR(canvas);
  }, [isScanning, fromCurrency, toCurrency, storeRates, storeBase]);

  // Handle tap on screen to trigger immediate focus scan with visual ripple
  const handleViewportTap = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
  ) => {
    if (
      (e.target as HTMLElement).closest("button") ||
      (e.target as HTMLElement).closest(".pointer-events-auto")
    ) {
      return;
    }

    if (showFromDropdown || showToDropdown) {
      setShowFromDropdown(false);
      setShowToDropdown(false);
      return;
    }

    let clientX = 0;
    let clientY = 0;
    if ("touches" in e && e.touches.length > 0) {
      const touch = e.touches[0];
      if (touch) {
        clientX = touch.clientX;
        clientY = touch.clientY;
      }
    } else if ("clientX" in e) {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    setTapRipple({ x: clientX, y: clientY });
    setTimeout(() => setTapRipple(null), 500);

    captureAndScan();
  };

  // Handle file gallery upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        processFrameOCR(img);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Automatic high-frequency scanner: runs smoothly as soon as camera is ready
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen && autoScan && cameraStatus === "active") {
      // Run right after opening
      const initialDelay = setTimeout(() => {
        captureAndScan();
      }, 700);

      // Continuous automatic detection loop
      timer = setInterval(() => {
        captureAndScan();
      }, 1400);

      return () => {
        clearTimeout(initialDelay);
        clearInterval(timer);
      };
    }
  }, [isOpen, autoScan, cameraStatus, captureAndScan]);

  // Recalculate converted price when currencies change
  const currentAmount =
    manualAdjustment ??
    selectedPrice?.amount ??
    (detectedPrices[0]?.amount || null);
  const convertedCurrentAmount =
    currentAmount !== null
      ? convertCurrency(
          currentAmount,
          fromCurrency,
          toCurrency,
          storeRates,
          storeBase,
        )
      : null;

  // Swap currencies
  const handleSwapCurrencies = (e: React.MouseEvent) => {
    e.stopPropagation();
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
    if (selectedPrice) {
      setSelectedPrice({
        ...selectedPrice,
        currencyCode: toCurrency,
        convertedAmount: convertCurrency(
          selectedPrice.amount,
          toCurrency,
          temp,
          storeRates,
          storeBase,
        ),
      });
    }
  };

  // Apply to main converter
  const handleApplyToConverter = () => {
    if (currentAmount !== null) {
      setStoreAmount(currentAmount);
      setStoreSource(fromCurrency);
      setStoreTarget(toCurrency);
      onClose();
    }
  };

  if (!isOpen || !mounted) return null;

  const fromMeta = getCurrencyMeta(fromCurrency);
  const toMeta = getCurrencyMeta(toCurrency);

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

      {/* ── FLOATING TOP HEADER (Centered Switch with 2 Rounded Pills) ── */}
      <header
        className="absolute top-0 inset-x-0 z-30 flex flex-col items-center gap-2 px-4 pt-[max(env(safe-area-inset-top),16px)] sm:pt-6 pointer-events-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pills & Center Switch container */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
          {/* Origin Pill (fromCurrency) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowFromDropdown((prev) => !prev);
                setShowToDropdown(false);
                setCurrencySearch("");
              }}
              aria-label={`Cambiar moneda de origen, actual: ${fromCurrency}`}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold shadow-xl backdrop-blur-xl transition-all active:scale-95 cursor-pointer ${
                showFromDropdown
                  ? "border-emerald-400 bg-[#1e293b] text-white ring-2 ring-emerald-400/30"
                  : "border-white/15 bg-[#28374a]/90 hover:bg-[#33465e]/95 text-white"
              }`}
            >
              <FlagIcon
                countryCode={fromMeta.flag}
                className="h-3.5 w-4.5 rounded-[2px] object-cover shadow-xs shrink-0"
              />
              <span className="tracking-wide">{fromCurrency}</span>
            </button>

            {/* Dropdown rendered directly under Origin Pill */}
            {showFromDropdown && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-full mt-2 w-64 max-h-72 overflow-hidden rounded-2xl border border-white/20 bg-[#070e1e]/98 p-2 shadow-2xl z-50 backdrop-blur-2xl animate-float-up"
              >
                <div className="relative mb-1.5 px-1">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar moneda o país..."
                    value={currencySearch}
                    onChange={(e) => setCurrencySearch(e.target.value)}
                    autoFocus
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-slate-400 outline-none focus:border-emerald-400/60 focus:bg-white/10"
                  />
                </div>

                <div className="max-h-52 overflow-y-auto pr-1 no-scrollbar space-y-0.5">
                  {filteredCurrencies.map((curr) => {
                    const isSelected = curr.code === fromCurrency;
                    return (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => {
                          setFromCurrency(curr.code);
                          setShowFromDropdown(false);
                          setCurrencySearch("");
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/20 text-emerald-300 font-bold"
                            : "text-slate-200 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FlagIcon
                            countryCode={curr.flag}
                            className="h-3 w-4 rounded-xs object-cover shrink-0"
                          />
                          <span className="font-semibold text-white">
                            {curr.code}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            {curr.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                          {curr.symbol}
                        </span>
                      </button>
                    );
                  })}
                  {filteredCurrencies.length === 0 && (
                    <p className="py-3 text-center text-xs text-slate-400">
                      No se encontraron monedas
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Center Switch Icon Button */}
          <button
            type="button"
            onClick={handleSwapCurrencies}
            title="Invertir divisas"
            aria-label="Invertir divisas"
            className="group flex h-8 w-8 items-center justify-center text-slate-300 transition-all duration-300 hover:text-white hover:scale-115 active:scale-90 active:rotate-180 cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4 drop-shadow-sm transition-transform duration-300 group-hover:scale-110" />
          </button>

          {/* Destination Pill (toCurrency) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowToDropdown((prev) => !prev);
                setShowFromDropdown(false);
                setCurrencySearch("");
              }}
              aria-label={`Cambiar moneda de destino, actual: ${toCurrency}`}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-bold shadow-xl backdrop-blur-xl transition-all active:scale-95 cursor-pointer ${
                showToDropdown
                  ? "border-emerald-400 bg-[#1e293b] text-white ring-2 ring-emerald-400/30"
                  : "border-white/15 bg-[#28374a]/90 hover:bg-[#33465e]/95 text-white"
              }`}
            >
              <FlagIcon
                countryCode={toMeta.flag}
                className="h-3.5 w-4.5 rounded-[2px] object-cover shadow-xs shrink-0"
              />
              <span className="tracking-wide">{toCurrency}</span>
            </button>

            {/* Dropdown rendered directly under Destination Pill */}
            {showToDropdown && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-full mt-2 w-64 max-h-72 overflow-hidden rounded-2xl border border-white/20 bg-[#070e1e]/98 p-2 shadow-2xl z-50 backdrop-blur-2xl animate-float-up"
              >
                <div className="relative mb-1.5 px-1">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Buscar moneda o país..."
                    value={currencySearch}
                    onChange={(e) => setCurrencySearch(e.target.value)}
                    autoFocus
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-slate-400 outline-none focus:border-emerald-400/60 focus:bg-white/10"
                  />
                </div>

                <div className="max-h-52 overflow-y-auto pr-1 no-scrollbar space-y-0.5">
                  {filteredCurrencies.map((curr) => {
                    const isSelected = curr.code === toCurrency;
                    return (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => {
                          setToCurrency(curr.code);
                          setShowToDropdown(false);
                          setCurrencySearch("");
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/20 text-emerald-300 font-bold"
                            : "text-slate-200 hover:bg-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FlagIcon
                            countryCode={curr.flag}
                            className="h-3 w-4 rounded-xs object-cover shrink-0"
                          />
                          <span className="font-semibold text-white">
                            {curr.code}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            {curr.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                          {curr.symbol}
                        </span>
                      </button>
                    );
                  })}
                  {filteredCurrencies.length === 0 && (
                    <p className="py-3 text-center text-xs text-slate-400">
                      No se encontraron monedas
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Sub-indicator: Exchange Rate & Scanner Pulse */}
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-0.5 text-[10px] font-semibold text-slate-300 shadow-md backdrop-blur-md">
          <span>
            1 {fromCurrency} ={" "}
            <strong className="text-emerald-400 font-mono">
              {currentPairRate ? formatExchangeRate(currentPairRate) : "—"}
            </strong>{" "}
            {toCurrency}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-500"></span>
          {isScanning ? (
            <span className="flex items-center gap-1 text-emerald-400">
              <RefreshCw className="h-2.5 w-2.5 animate-spin" />
              <span>Escaneando foco...</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-cyan-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>En vivo {processingMs ? `(${processingMs}ms)` : ""}</span>
            </span>
          )}
        </div>
      </header>

      {/* ── CENTER VIEWPORT WITH LIVE DETECTION & SIDE-BY-SIDE BADGE ── */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4">
        {/* AR Scan Target Reticle - Compact Precision Square */}
        <div className="relative flex flex-col items-center justify-center w-44 h-44 sm:w-52 sm:h-52 max-w-[55vw] max-h-[55vw] aspect-square rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.03] shadow-[0_0_24px_rgba(52,211,153,0.15)]">
          {/* Clean neon corner guides */}
          <div className="absolute -top-0.5 -left-0.5 h-5 w-5 border-t-2 border-l-2 border-emerald-400 rounded-tl-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <div className="absolute -top-0.5 -right-0.5 h-5 w-5 border-t-2 border-r-2 border-emerald-400 rounded-tr-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <div className="absolute -bottom-0.5 -left-0.5 h-5 w-5 border-b-2 border-l-2 border-emerald-400 rounded-bl-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 border-b-2 border-r-2 border-emerald-400 rounded-br-xl shadow-[0_0_8px_rgba(52,211,153,0.6)]" />

          {/* Precision center crosshair */}
          <div className="absolute h-1.5 w-1.5 rounded-full bg-emerald-400/50 pointer-events-none shadow-[0_0_4px_#34d399]" />

          {/* Continuous scanning laser sweep */}
          <div className="absolute inset-x-2 top-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-pulse" />

          {/* ── AR PRICE BADGE: PRECIO ORIGINAL + CONVERSIÓN A LA PAR ── */}
          {currentAmount !== null && convertedCurrentAmount !== null && (
            <div
              onClick={handleApplyToConverter}
              className={`pointer-events-auto absolute -bottom-16 sm:-bottom-20 flex flex-col items-center cursor-pointer transition-all duration-300 select-none ${
                scanSuccessAnim
                  ? "scale-105"
                  : "scale-100 hover:scale-105 active:scale-95"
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
                    ≈ {toMeta.symbol || ""}
                    {formatCurrencyAmount(convertedCurrentAmount)}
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
                  ? "border border-amber-400 bg-amber-400/30 text-amber-300 shadow-amber-400/30"
                  : "text-slate-300 hover:bg-white/15 hover:text-white"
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
      {cameraStatus === "requesting" && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/85 p-6 text-center backdrop-blur-md">
          <RefreshCw className="h-8 w-8 animate-spin text-emerald-400 mb-3" />
          <h3 className="text-base font-bold text-white">
            Iniciando cámara...
          </h3>
          <p className="mt-1 text-xs text-slate-300 max-w-xs">
            Pulsa "Permitir" si tu navegador solicita acceso a la cámara.
          </p>
        </div>
      )}

      {(cameraStatus === "denied" ||
        cameraStatus === "error" ||
        cameraStatus === "unsupported") && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/90 p-6 text-center backdrop-blur-md">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 mb-3">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-white">
            Cámara no disponible
          </h3>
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
    document.body,
  );
};

export default PriceScannerModal;
