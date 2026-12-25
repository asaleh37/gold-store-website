import { formatNumber, formatPrice, strings, type Lang } from '../i18n'
import type { KaratPrice } from '../types'

interface Props {
  prices: KaratPrice[]
  currency: string
  lang: Lang
}

export function KaratPrices({ prices, currency, lang }: Props) {
  const t = strings[lang]

  if (prices.length === 0) return <p className="status">{t.noKarat}</p>

  return (
    <section className="karat-view">
      <h2 className="karat-title">{t.karatTitle}</h2>
      <table className="karat-table">
        <thead>
          <tr>
            <th>{t.karat}</th>
            <th>{t.perGram}</th>
          </tr>
        </thead>
        <tbody>
          {prices.map((p) => (
            <tr key={p.karat}>
              <td className="karat-value">
                {formatNumber(p.karat, lang, 0)}
                {lang === 'en' ? 'K' : ''}
              </td>
              <td>{formatPrice(p.pricePerGram, currency, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
