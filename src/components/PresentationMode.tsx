import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from 'react'
import { PRESENTATION_INTERVAL_S } from '../config'
import { categoryLabel, formatPrice, strings, type Lang } from '../i18n'
import type { Product } from '../types'

const SWIPE_MIN_PX = 50

interface PresentationModeProps {
  products: Product[]
  lang: Lang
  onClose: () => void
}

export function PresentationMode({ products, lang, onClose }: PresentationModeProps) {
  const t = strings[lang]
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = products.length
  const touchStartX = useRef<number | null>(null)
  const swipedRef = useRef(false)

  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => undefined)
    return () => {
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [])

  useEffect(() => {
    if (paused || count === 0) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), PRESENTATION_INTERVAL_S * 1000)
    return () => clearInterval(timer)
  }, [paused, count])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') setIndex((i) => (i + 1) % count)
      if (event.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count)
      if (event.key === ' ') setPaused((p) => !p)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count, onClose])

  if (count === 0) return null
  const product = products[index % count]
  const name = lang === 'ar' ? product.nameAr : product.nameEn

  // Nav buttons stop propagation so they don't also toggle pause via the overlay click.
  const step = (delta: number) => (e: MouseEvent) => {
    e.stopPropagation()
    setIndex((i) => (i + delta + count) % count)
  }

  // Swipe direction follows reading direction: in Arabic (RTL) "next" is toward the left.
  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartX.current
    touchStartX.current = null
    if (start === null) return
    const dx = e.changedTouches[0].clientX - start
    if (Math.abs(dx) < SWIPE_MIN_PX) return
    swipedRef.current = true
    const forward = lang === 'ar' ? dx > 0 : dx < 0
    setIndex((i) => (i + (forward ? 1 : -1) + count) % count)
  }

  return (
    <div
      className="presentation"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX
        swipedRef.current = false
      }}
      onTouchEnd={handleTouchEnd}
      onClick={() => {
        // A swipe also fires a click on some browsers; don't pause on it.
        if (swipedRef.current) {
          swipedRef.current = false
          return
        }
        setPaused((p) => !p)
      }}
    >
      <button
        className="presentation-close"
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
      >
        ✕ {t.exit}
      </button>
      <button className="presentation-nav presentation-prev" onClick={step(-1)} aria-label={t.previous}>
        ‹ {t.previous}
      </button>
      <button className="presentation-nav presentation-next" onClick={step(1)} aria-label={t.next}>
        {t.next} ›
      </button>
      <div key={product.id} className="presentation-slide">
        <div className="presentation-image">
          {product.imageUrl ? <img src={product.imageUrl} alt={name} /> : <span>{t.noImage}</span>}
        </div>
        <div className="presentation-info">
          <span className="category">{categoryLabel(product.category, lang)}</span>
          <h2>{name}</h2>
          <p className="price">{formatPrice(product.price, product.currency, lang)}</p>
        </div>
      </div>
      <div className="presentation-progress">
        {products.map((p, i) => (
          <span key={p.id} className={i === index % count ? 'dot active' : 'dot'} />
        ))}
      </div>
    </div>
  )
}
