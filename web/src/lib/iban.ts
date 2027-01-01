// Mesma validação que o servidor (ISO 13616, mod 97), para avisar antes de enviar.
// Países do espaço SEPA
const LENGTHS: Record<string, number> = {
  PT: 25, ES: 24, FR: 27, DE: 22, IT: 27, NL: 18, BE: 16, IE: 22, LU: 20, AT: 20, CH: 21, GB: 22,
  AD: 24, BG: 22, CY: 28, CZ: 24, DK: 18, EE: 20, FI: 18, GR: 27, HR: 21, HU: 28, IS: 26, LI: 21,
  LT: 20, LV: 21, MC: 27, MT: 31, NO: 15, PL: 28, RO: 24, SE: 24, SI: 19, SK: 24, SM: 27, VA: 22,
  GI: 23,
  AL: 28, MD: 24, ME: 22, MK: 19, RS: 22, // entraram no SEPA em 2024 e 2025
}

export const normalizeIban = (raw: string) => raw.replace(/\s+/g, '').toUpperCase()

export function isValidIban(raw: string): boolean {
  const iban = normalizeIban(raw)
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) return false
  const length = LENGTHS[iban.slice(0, 2)]
  if (!length || iban.length !== length) return false
  if (iban.startsWith('PT') && !/^\d{21}$/.test(iban.slice(4))) return false
  const rearranged = iban.slice(4) + iban.slice(0, 4)
  let remainder = 0
  for (const ch of rearranged) {
    const value = /\d/.test(ch) ? Number(ch) : ch.charCodeAt(0) - 55
    remainder = value < 10 ? (remainder * 10 + value) % 97 : (remainder * 100 + value) % 97
  }
  return remainder === 1
}
