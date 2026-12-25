import { strings, type Lang } from '../i18n'

interface HeaderProps {
  lang: Lang
  onToggleLang: () => void
  onPresent: () => void
}

export function Header({ lang, onToggleLang, onPresent }: HeaderProps) {
  const t = strings[lang]

  return (
    <header className="header">
      <div className="brand">
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt={t.brand} className="logo" />
        <span className="brand-name">{t.brand}</span>
      </div>
      <div className="header-actions">
        <button className="btn ghost" onClick={onToggleLang}>
          {t.language}
        </button>
        <button className="btn" onClick={onPresent}>
          ▶ {t.presentation}
        </button>
      </div>
    </header>
  )
}
