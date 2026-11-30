import { useEffect, useState } from 'react'
import { NARROW_MAX_WIDTH_PX } from '../model/layout'

const NARROW_QUERY = `(max-width: ${NARROW_MAX_WIDTH_PX}px)`

const matchesNarrow = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia(NARROW_QUERY).matches
}

export function useNarrowViewport() {
  const [narrow, setNarrow] = useState(matchesNarrow)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(NARROW_QUERY)
    const onChange = () => setNarrow(media.matches)
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return narrow
}
