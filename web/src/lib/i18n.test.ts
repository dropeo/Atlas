import { afterEach, describe, expect, it } from 'vitest'
import { apiError, getLang, reason, setLang, t, td } from './i18n'

describe('i18n', () => {
  afterEach(() => setLang('pt'))

  it('starts in Portuguese in tests and keeps the choice for the tab', () => {
    expect(getLang()).toBe('pt')
    setLang('en')
    expect(sessionStorage.getItem('atlas.lang')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(t('Entrar', 'Sign in')).toBe('Sign in')
  })

  it('translates demo data only in English', () => {
    expect(td('Conta corrente')).toBe('Conta corrente')
    setLang('en')
    expect(td('Conta corrente')).toBe('Current account')
    expect(td('Renda · Imobiliária Foz')).toBe('Rent · Imobiliária Foz')
    expect(td('9500.00 € para Autohaus Weber GmbH aguarda verificação')).toBe('€9500.00 to Autohaus Weber GmbH is awaiting review')
    expect(td('Continente')).toBe('Continente')
  })

  it('translates the texts of the notifications service', () => {
    setLang('en')
    expect(td('12,50\u00a0€ para Bruno Costa · Jantar')).toBe('€12,50 to Bruno Costa · Jantar')
    expect(td('Recebeu 12,50\u00a0€')).toBe('You received €12,50')
    expect(td('De Ana Ribeiro · Jantar')).toBe('From Ana Ribeiro · Jantar')
    expect(td('12,50\u00a0€ para Bruno Costa aguarda validação da equipa de segurança.')).toBe('€12,50 to Bruno Costa is awaiting review')
    expect(td('12,50\u00a0€ para Bruno Costa foi recusada. O dinheiro não saiu da sua conta.')).toBe('€12,50 to Bruno Costa was declined. The money did not leave your account.')
    expect(td('Transferência não efetuada')).toBe('Transfer not made')
  })

  it('maps risk reasons and API errors by code', () => {
    setLang('en')
    expect(reason({ code: 'LARGE_AMOUNT', label: 'Valor elevado' })).toBe('Large amount')
    expect(reason({ code: 'NEW_RULE', label: 'Regra nova' })).toBe('Regra nova')
    expect(apiError('INSUFFICIENT_FUNDS', 'Saldo insuficiente')).toBe('Insufficient balance')
    expect(apiError('NOT_PENDING', 'A transferência não está pendente de análise')).toBe('This transfer is no longer awaiting review')
    expect(apiError('NEW_CODE', 'Texto do servidor')).toBe('Texto do servidor')
  })
})
