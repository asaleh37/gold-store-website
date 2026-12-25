import { useEffect, useState } from 'react'
import { formatNumber, strings, type Lang } from '../i18n'

interface Props {
  nextAt: Date
  lang: Lang
}

// Two-digit zero-padded number in the active numeral system.
function twoDigits(n: number, lang: Lang) {
  return formatNumber(Math.floor(n / 10), lang, 0) + formatNumber(n % 10, lang, 0)
}

export function RefreshCountdown({ nextAt, lang }: Props) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const remaining = Math.max(0, Math.ceil((nextAt.getTime() - now) / 1000))
  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60

  return (
    <small className="refresh-countdown">
      {strings[lang].nextRefresh}: {twoDigits(minutes, lang)}:{twoDigits(seconds, lang)}
    </small>
  )
}
