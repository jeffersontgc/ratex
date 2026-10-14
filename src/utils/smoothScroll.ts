/**
 * Scroll suave con duración controlada (la nativa del navegador no permite ajustarla
 * y en saltos largos resulta lenta o irregular). Respeta prefers-reduced-motion.
 */

const MIN_DURATION_MS = 350
const MAX_DURATION_MS = 650
// Velocidad base: ~4 px por ms, acotada entre la duración mínima y la máxima
const PIXELS_PER_MS = 4
// Separación extra bajo el header fijo
const HEADER_GAP_PX = 16
const APP_HEADER_SELECTOR = '[data-app-header]'
const USER_INTERRUPT_EVENTS = ['wheel', 'touchstart', 'keydown'] as const

let activeAnimationFrame: number | null = null
let stopActiveScroll: (() => void) | null = null

const easeInOutCubic = (progress: number): number =>
  progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2

const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const getHeaderOffset = (): number => {
  const header = document.querySelector<HTMLElement>(APP_HEADER_SELECTOR)
  return (header?.offsetHeight ?? 0) + HEADER_GAP_PX
}

const getScrollDuration = (distance: number): number =>
  Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, Math.abs(distance) / PIXELS_PER_MS))

/**
 * Desplaza la ventana hasta el elemento, dejando libre el alto del header.
 * Si el usuario usa la rueda, toca la pantalla o pulsa una tecla, la animación se detiene.
 */
export const scrollToElement = (element: HTMLElement): void => {
  stopActiveScroll?.()

  const startY = window.scrollY
  const maxY = document.documentElement.scrollHeight - window.innerHeight
  const targetY = Math.min(maxY, Math.max(0, element.getBoundingClientRect().top + startY - getHeaderOffset()))
  const distance = targetY - startY

  if (prefersReducedMotion() || Math.abs(distance) < 1) {
    window.scrollTo({ top: targetY, behavior: 'instant' })
    return
  }

  const duration = getScrollDuration(distance)
  const startTime = performance.now()

  const cleanUp = (): void => {
    if (activeAnimationFrame !== null) cancelAnimationFrame(activeAnimationFrame)
    activeAnimationFrame = null
    stopActiveScroll = null
    USER_INTERRUPT_EVENTS.forEach((eventName) => window.removeEventListener(eventName, cleanUp))
  }

  const step = (now: number): void => {
    const progress = Math.min(1, (now - startTime) / duration)
    window.scrollTo({ top: startY + distance * easeInOutCubic(progress), behavior: 'instant' })
    if (progress < 1) {
      activeAnimationFrame = requestAnimationFrame(step)
    } else {
      cleanUp()
    }
  }

  stopActiveScroll = cleanUp
  USER_INTERRUPT_EVENTS.forEach((eventName) => window.addEventListener(eventName, cleanUp, { passive: true }))
  activeAnimationFrame = requestAnimationFrame(step)
}

/**
 * Elemento de la página al que apunta un ancla (p. ej. "#historical-rates"), si existe.
 */
export const findHashTarget = (hash: string): HTMLElement | null =>
  hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null

/**
 * Desplaza hasta el ancla, la refleja en la URL sin recargar y lleva el foco del teclado
 * a la sección (lo que haría el salto nativo; necesario para el enlace «Saltar al conversor»).
 */
export const scrollToHashTarget = (hash: string, target: HTMLElement): void => {
  scrollToElement(target)
  if (window.location.hash !== hash) window.history.pushState(null, '', hash)
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
}
