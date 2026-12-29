import { locale } from './i18n'

/** Criar um formatador custa muito mais do que usá-lo, e cada linha de uma tabela pede vários: fica um por idioma. */
function perLocale<T>(create: (locale: string) => T): () => T {
  const made = new Map<string, T>()
  return () => {
    const key = locale()
    let f = made.get(key)
    if (!f) made.set(key, (f = create(key)))
    return f
  }
}

const money = (opts: Intl.NumberFormatOptions) => {
  const f = perLocale((l) => new Intl.NumberFormat(l, { style: 'currency', currency: 'EUR', ...opts }))
  return (value: number) => f().format(value)
}

const date = (opts: Intl.DateTimeFormatOptions) => {
  const f = perLocale((l) => new Intl.DateTimeFormat(l, opts))
  return (d: Date) => f().format(d)
}

export const eur = money({})
export const eurSigned = money({ signDisplay: 'exceptZero' })
export const eurRound = money({ maximumFractionDigits: 0 })

const dayFormat = date({ day: '2-digit', month: 'short', year: 'numeric' })
export const day = (iso: string) => dayFormat(new Date(iso))

const dayLongFormat = date({ weekday: 'long', day: 'numeric', month: 'long' })
export const dayLong = (iso: string) => dayLongFormat(new Date(iso))

const dateTimeFormat = date({ day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
export const dateTime = (iso: string) => dateTimeFormat(new Date(iso))

export const monthShort = (yyyyMm: string) => {
  const [y, m] = yyyyMm.split('-').map(Number)
  return new Date(y!, m! - 1, 1).toLocaleDateString(locale(), { month: 'short' }).replace('.', '')
}

export const monthLong = (yyyyMm: string) => {
  const [y, m] = yyyyMm.split('-').map(Number)
  return new Date(y!, m! - 1, 1).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })
}

export const clock = date({ hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

/** "PT50 0099 0001 ..." */
export const ibanGroups = (iban: string) => iban.replace(/\s+/g, '').toUpperCase().replace(/(.{4})(?!$)/g, '$1 ')
