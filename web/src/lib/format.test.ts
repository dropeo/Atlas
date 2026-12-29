import { afterEach, describe, expect, it } from 'vitest'
import { clock, dateTime, dayLong, eur } from './format'
import { setLang } from './i18n'

const at = new Date(2026, 2, 9, 14, 5, 7)

describe('format', () => {
  afterEach(() => setLang('pt'))

  it('gives the same text as the browser formats without a cache', () => {
    for (const [lang, locale] of [['pt', 'pt-BR'], ['en', 'en-GB']] as const) {
      setLang(lang)
      expect(eur(1234.5)).toBe((1234.5).toLocaleString(locale, { style: 'currency', currency: 'EUR' }))
      expect(dateTime(at.toISOString())).toBe(at.toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))
      expect(dayLong(at.toISOString())).toBe(at.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }))
      expect(clock(at)).toBe(at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))
    }
  })

  it('follows a change of language', () => {
    setLang('en')
    const english = dayLong(at.toISOString())
    setLang('pt')
    expect(dayLong(at.toISOString())).not.toBe(english)
  })
})
