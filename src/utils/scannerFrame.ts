/**
 * Preparación del fotograma de cámara para el OCR: recorte central y contraste.
 */

// Lado del cuadrado central que se analiza, relativo a la dimensión menor del vídeo
export const SCAN_CROP_RATIO = 0.35
const SCAN_CANVAS_SIZE = 260

const toGray = (red: number, green: number, blue: number): number => 0.299 * red + 0.587 * green + 0.114 * blue

/**
 * Escala de grises con normalización lineal de contraste: conserva puntos decimales finos.
 */
const normalizeContrast = (context: CanvasRenderingContext2D, width: number, height: number): void => {
  const imageData = context.getImageData(0, 0, width, height)
  const pixels = imageData.data
  let minGray = 255
  let maxGray = 0

  for (let i = 0; i < pixels.length; i += 4) {
    const gray = toGray(pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0)
    minGray = Math.min(minGray, gray)
    maxGray = Math.max(maxGray, gray)
  }

  const range = maxGray - minGray || 1
  for (let i = 0; i < pixels.length; i += 4) {
    const gray = toGray(pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0)
    const normalized = Math.round(((gray - minGray) / range) * 255)
    pixels[i] = normalized
    pixels[i + 1] = normalized
    pixels[i + 2] = normalized
  }

  context.putImageData(imageData, 0, 0)
}

/**
 * Copia al canvas el cuadrado central del vídeo, listo para el OCR.
 * Devuelve false si el vídeo todavía no tiene dimensiones.
 */
export const captureCenterSquare = (video: HTMLVideoElement, canvas: HTMLCanvasElement): boolean => {
  const { videoWidth, videoHeight } = video
  if (videoWidth === 0 || videoHeight === 0) return false

  const cropSize = Math.round(Math.min(videoWidth, videoHeight) * SCAN_CROP_RATIO)
  canvas.width = SCAN_CANVAS_SIZE
  canvas.height = SCAN_CANVAS_SIZE

  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return false

  context.drawImage(
    video,
    Math.round((videoWidth - cropSize) / 2),
    Math.round((videoHeight - cropSize) / 2),
    cropSize,
    cropSize,
    0,
    0,
    SCAN_CANVAS_SIZE,
    SCAN_CANVAS_SIZE,
  )

  try {
    normalizeContrast(context, SCAN_CANVAS_SIZE, SCAN_CANVAS_SIZE)
  } catch {
    // Canvas contaminado (tainted): se envía el recorte sin normalizar
  }
  return true
}

/**
 * Carga un archivo de imagen del usuario como HTMLImageElement.
 */
export const loadImageFile = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('No se pudo leer la imagen seleccionada'))
    }
    image.src = objectUrl
  })
