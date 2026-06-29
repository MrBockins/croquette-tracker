import { useEffect, useRef, useState } from 'react'

interface Options {
  /** Pixels the user must drag down before a refresh fires. */
  threshold?: number
}

/**
 * Minimal touch pull-to-refresh. Attach the returned ref to a scroll container;
 * when the user drags down past `threshold` from the top, `onRefresh` runs.
 * `pulling` exposes the live drag distance (0..threshold+) for an indicator.
 */
export function usePullToRefresh(onRefresh: () => void | Promise<unknown>, { threshold = 70 }: Options = {}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const startY = useRef<number | null>(null)
  const [pulling, setPulling] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const onTouchStart = (e: TouchEvent) => {
      // Only engage when the container is scrolled to the very top.
      if (el.scrollTop <= 0) startY.current = e.touches[0].clientY
    }
    const onTouchMove = (e: TouchEvent) => {
      if (startY.current === null) return
      const delta = e.touches[0].clientY - startY.current
      if (delta > 0) setPulling(Math.min(delta, threshold * 1.5))
    }
    const onTouchEnd = async () => {
      if (startY.current !== null && pulling >= threshold && !refreshing) {
        setRefreshing(true)
        try {
          await onRefresh()
        } finally {
          setRefreshing(false)
        }
      }
      startY.current = null
      setPulling(0)
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    el.addEventListener('touchend', onTouchEnd)
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [onRefresh, pulling, refreshing, threshold])

  return { ref, pulling, refreshing }
}
