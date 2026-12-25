import { useEffect, useState } from 'react'
import { PRESENTATION_INTERVAL_S } from '../config'
import { categoryLabel, formatPrice, strings, type Lang } from '../i18n'
import type { Product } from '../types'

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

  return (
    <div className="presentation" onClick={() => setPaused((p) => !p)}>
      <button
        className="presentation-close"
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
      >
        ✕ {t.exit}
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
