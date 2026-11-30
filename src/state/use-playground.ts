import { useCallback, useEffect, useState } from 'react'
import {
  nextPosition,
  normalizePrefill,
  stateFromPrefill,
  STORAGE_KEY,
  storedState,
} from '../model/state'
import type { PlacementRow, PlaygroundState, StoredRaw } from '../model/state'

const EMPTY_PREFILL = { api: '', app: '', p1: '' }

const readRaw = (): StoredRaw => {
  try {
    return {
      current: localStorage.getItem(STORAGE_KEY),
      legacyV2: localStorage.getItem('playground:v2'),
      legacy: localStorage.getItem('playground'),
    }
  } catch {
    return { current: null, legacyV2: null, legacy: null }
  }
}

export function usePlayground() {
  const [stored] = useState(() => storedState(readRaw()))
  const [state, setState] = useState<PlaygroundState>(
    () => stored ?? stateFromPrefill(EMPTY_PREFILL),
  )
  const [hydrated, setHydrated] = useState(stored !== null)

  useEffect(() => {
    if (stored !== null) return
    let cancel = false
    fetch('/__playground/config')
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}))
      .then((body: unknown) => {
        if (cancel) return
        setState(stateFromPrefill(normalizePrefill(body)))
        setHydrated(true)
      })
    return () => {
      cancel = true
    }
  }, [stored])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state, hydrated])

  const patch = useCallback((partial: Partial<PlaygroundState>) => {
    setState((current) => ({ ...current, ...partial }))
  }, [])

  const updateRow = useCallback((index: number, partial: Partial<PlacementRow>) => {
    setState((current) => ({
      ...current,
      rows: current.rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, ...partial } : row,
      ),
    }))
  }, [])

  const removeRow = useCallback((index: number) => {
    setState((current) => {
      const rows = current.rows.filter((_, rowIndex) => rowIndex !== index)
      return { ...current, rows: rows.length === 0 ? [{ token: '', position: 'top' }] : rows }
    })
  }, [])

  const addRow = useCallback(() => {
    setState((current) => ({
      ...current,
      rows: [...current.rows, { token: '', position: nextPosition(current.rows) }],
    }))
  }, [])

  return { state, hydrated, patch, updateRow, removeRow, addRow }
}
