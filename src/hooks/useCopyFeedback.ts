"use client"

import { useCallback, useEffect, useRef, useState } from 'react'
import { COPY_FEEDBACK_DURATION_MS } from '../utils/constants'

export interface UseCopyFeedbackReturn {
  isCopied: boolean
  hasCopyFailed: boolean
  copyText: (text: string) => Promise<void>
}

/**
 * Copia texto al portapapeles y expone un estado temporal de confirmación o error.
 */
export const useCopyFeedback = (): UseCopyFeedbackReturn => {
  const [isCopied, setIsCopied] = useState<boolean>(false)
  const [hasCopyFailed, setHasCopyFailed] = useState<boolean>(false)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    }
  }, [])

  const copyText = useCallback(async (text: string): Promise<void> => {
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current)

    try {
      await navigator.clipboard.writeText(text)
      setIsCopied(true)
      setHasCopyFailed(false)
    } catch {
      // Sin permiso de portapapeles: se informa en la UI en lugar de fallar en silencio
      setIsCopied(false)
      setHasCopyFailed(true)
    }

    resetTimerRef.current = setTimeout(() => {
      setIsCopied(false)
      setHasCopyFailed(false)
    }, COPY_FEEDBACK_DURATION_MS)
  }, [])

  return { isCopied, hasCopyFailed, copyText }
}
