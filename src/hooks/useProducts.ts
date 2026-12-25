import { useCallback, useEffect, useState } from 'react'
import { REFRESH_INTERVAL_MS } from '../config'
import { fetchStore } from '../lib/sheet'
import type { KaratPrice, Product } from '../types'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [karatPrices, setKaratPrices] = useState<KaratPrice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [nextRefreshAt, setNextRefreshAt] = useState<Date | null>(
    () => new Date(Date.now() + REFRESH_INTERVAL_MS),
  )
  // Bumping this key restarts the timer and triggers an immediate load.
  const [refreshKey, setRefreshKey] = useState(0)

  const load = useCallback((signal?: AbortSignal) => {
    return fetchStore(signal)
      .then((store) => {
        setProducts(store.products)
        setKaratPrices(store.karatPrices)
        setError(null)
        setUpdatedAt(new Date())
      })
      .catch((err: unknown) => {
        if (signal?.aborted) return
        setError(err instanceof Error ? err.message : 'Unknown error')
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    const timer = setInterval(() => {
      setNextRefreshAt(new Date(Date.now() + REFRESH_INTERVAL_MS))
      load()
    }, REFRESH_INTERVAL_MS)
    return () => {
      controller.abort()
      clearInterval(timer)
    }
  }, [load, refreshKey])

  const refresh = useCallback(() => {
    setNextRefreshAt(new Date(Date.now() + REFRESH_INTERVAL_MS))
    setRefreshKey((k) => k + 1)
  }, [])

  return { products, karatPrices, loading, error, updatedAt, nextRefreshAt, refresh }
}
