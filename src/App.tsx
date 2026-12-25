import { useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { KaratPrices } from './components/KaratPrices'
import { PresentationMode } from './components/PresentationMode'
import { ProductCard } from './components/ProductCard'
import { RefreshCountdown } from './components/RefreshCountdown'
import { DEFAULT_CURRENCY } from './config'
import { useProducts } from './hooks/useProducts'
import { categoryLabel, strings, type Lang } from './i18n'

type View = 'items' | 'karat'

function App() {
  const [lang, setLang] = useState<Lang>('ar')
  const [view, setView] = useState<View>('karat')
  const [category, setCategory] = useState<string>('all')
  const [presenting, setPresenting] = useState(false)
  const { products, karatPrices, loading, error, updatedAt, nextRefreshAt, refresh } = useProducts()
  const t = strings[lang]
  const hasItems = products.length > 0
  // Items tab is hidden when there are no items, so fall back to karat prices.
  const activeView: View = hasItems ? view : 'karat'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = t.brand
  }, [lang, t.brand])

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).filter(Boolean),
    [products],
  )

  const visible = useMemo(
    () => (category === 'all' ? products : products.filter((p) => p.category === category)),
    [products, category],
  )

  return (
    <div className="app">
      <Header
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
        onPresent={() => setPresenting(true)}
      />

      <div className="status-bar">
        <div className="status-info">
          {updatedAt && (
            <span>
              {t.updated}: {updatedAt.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US')}
            </span>
          )}
          {nextRefreshAt && <RefreshCountdown nextAt={nextRefreshAt} lang={lang} />}
        </div>
        <button type="button" className="refresh-button" onClick={refresh} disabled={loading}>
          ↻ {t.refreshNow}
        </button>
      </div>

      <section className="hero">
        <h1>{t.brand}</h1>
        <p>{t.tagline}</p>
      </section>

      {hasItems && (
        <nav className="filters">
          <button
            className={activeView === 'items' ? 'chip active' : 'chip'}
            onClick={() => setView('items')}
          >
            {t.viewItems}
          </button>
          <button
            className={activeView === 'karat' ? 'chip active' : 'chip'}
            onClick={() => setView('karat')}
          >
            {t.viewKarat}
          </button>
        </nav>
      )}

      {loading && <p className="status">{t.loading}</p>}
      {!loading && error && <p className="status error">{error || t.error}</p>}

      {activeView === 'karat' && !loading && !error && (
        <KaratPrices prices={karatPrices} currency={DEFAULT_CURRENCY} lang={lang} />
      )}

      {activeView === 'items' && (
        <>
          <nav className="filters">
            <button
              className={category === 'all' ? 'chip active' : 'chip'}
              onClick={() => setCategory('all')}
            >
              {t.all}
            </button>
            {categories.map((c) => (
              <button
                key={c}
                className={category === c ? 'chip active' : 'chip'}
                onClick={() => setCategory(c)}
              >
                {categoryLabel(c, lang)}
              </button>
            ))}
          </nav>

          <main className="grid">
            {visible.map((product, i) => (
              <ProductCard key={product.id} product={product} lang={lang} index={i} />
            ))}
          </main>
        </>
      )}

      {presenting && (
        <PresentationMode products={visible} lang={lang} onClose={() => setPresenting(false)} />
      )}
    </div>
  )
}

export default App
