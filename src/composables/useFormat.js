import { useSettingsStore } from '@/stores/settings'

const CCY = {
  VND: { locale: 'vi-VN', symbol: '₫', minor: 0 },
  USD: { locale: 'en-US', symbol: '$', minor: 2 },
  EUR: { locale: 'de-DE', symbol: '€', minor: 2 },
  JPY: { locale: 'ja-JP', symbol: '¥', minor: 0 },
}

export function useFormat() {
  const settings = useSettingsStore()
  const money = (n) => {
    const code = settings.currency || 'VND'
    const cfg = CCY[code] || CCY.VND
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency', currency: code,
      minimumFractionDigits: cfg.minor, maximumFractionDigits: cfg.minor,
    }).format(Number(n) || 0)
  }
  const compact = (n) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(n) || 0)
  const date = (d) => {
    if (!d) return ''
    const dt = typeof d === 'number' ? new Date(d * 1000) : new Date(d)
    return dt.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }
  const time = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
  return { money, compact, date, time }
}
