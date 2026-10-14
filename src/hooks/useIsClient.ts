"use client"

import { useSyncExternalStore } from 'react'

const subscribeToNothing = (): (() => void) => () => {}

/**
 * true solo tras hidratar en el cliente; evita el patrón useEffect + setMounted.
 */
export const useIsClient = (): boolean =>
  useSyncExternalStore(subscribeToNothing, () => true, () => false)
