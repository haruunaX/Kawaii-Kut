import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function getQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia(QUERY)
}

/** True when animations are welcome (false when the user prefers reduced motion). */
export function prefersMotion(): boolean {
  const mq = getQuery()
  return mq ? !mq.matches : true
}

function subscribe(onChange: () => void): () => void {
  const mq = getQuery()
  if (!mq) return () => {}
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }
  // Safari < 14
  mq.addListener(onChange)
  return () => mq.removeListener(onChange)
}

/** False when `prefers-reduced-motion: reduce`; updates live when the setting changes. */
export function useMotionOK(): boolean {
  return useSyncExternalStore(subscribe, prefersMotion, () => true)
}
