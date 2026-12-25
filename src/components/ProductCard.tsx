import { formatNumber, formatPrice, strings, categoryLabel, type Lang } from '../i18n'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
  lang: Lang
  index: number
}

export function ProductCard({ product, lang, index }: ProductCardProps) {
  const t = strings[lang]
  const name = lang === 'ar' ? product.nameAr : product.nameEn
  const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn

  return (
    <article className="card" style={{ animationDelay: `${index * 60}ms` }}>
      {product.featured && <span className="badge">{t.featured}</span>}
      <div className="card-image">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={name} loading="lazy" />
        ) : (
          <span className="no-image">{t.noImage}</span>
        )}
      </div>
      <div className="card-body">
        <span className="category">{categoryLabel(product.category, lang)}</span>
        <h3>{name}</h3>
        {description && <p className="description">{description}</p>}
        <div className="meta">
          {product.karat != null && (
            <span>
              {t.karat} {formatNumber(product.karat, lang, 0)}
            </span>
          )}
          {product.weightG != null && (
            <span>
              {formatNumber(product.weightG, lang)} {t.grams}
            </span>
          )}
        </div>
        <p className="price">{formatPrice(product.price, product.currency, lang)}</p>
        {product.pricePerGram != null && (
          <small className="per-gram">
            {t.perGram}: {formatPrice(product.pricePerGram, product.currency, lang)}
          </small>
        )}
      </div>
    </article>
  )
}
