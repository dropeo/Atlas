import { describe, expect, it } from 'vitest'
import { isValidIban, normalizeIban } from './iban'
import { ibanGroups } from './format'
import { iban as demoIban } from './demo'

describe('IBAN', () => {
  it.each([
    'PT50 0002 0123 1234 5678 9015 4',
    'pt50000201231234567890154',
    'DE89 3704 0044 0532 0130 00',
    'GB29 NWBK 6016 1331 9268 19',
    'PL61109010140000071219812874',
    'SE4550000000058398257466',
    'DK5000400440116243',
    'FI2112345600000785',
    'NO9386011117947',
    'GR1601101250000000012300695',
    'RO49AAAA1B31007593840000',
    'CZ6508000000192000145399',
    'MT84MALT011000012345MTLCAST001S',
    'GI75NWBK000000007099453',
    'AL47212110090000000235698741',
    'MD24AG000225100013104168',
    'ME25505000012345678951',
    'MK07250120000058984',
    'RS35260005601001611379',
  ])('aceita %s', (iban) => expect(isValidIban(iban)).toBe(true))

  it.each([
    'PT50 0002 0123 1234 5678 9015 5',
    'PT50 0002 0123 1234 5678 9015',
    'PT50 0002 0123 1234 5678 901A 4',
    'XX89 3704 0044 0532 0130 00',
    'PL6110901014000007121981287', // um dígito a menos
    '',
  ])('recusa %s', (iban) => expect(isValidIban(iban)).toBe(false))

  it('normaliza e agrupa em blocos de quatro', () => {
    expect(normalizeIban(' pt50 0002 ')).toBe('PT500002')
    expect(ibanGroups('pt50000201231234567890154')).toBe('PT50 0002 0123 1234 5678 9015 4')
  })
})

describe('IBANs da demo', () => {
  it.each([1, 2, 3, 7, 42])('conta %i gera um IBAN português válido', (n) => {
    const generated = demoIban(n)
    expect(generated).toHaveLength(25)
    expect(isValidIban(generated)).toBe(true)
  })
})
