import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { AdminAccount, AuditEntry, Me, MonthTotals, PayeeCheck, Transfer } from './api'
import { demoFetch } from './demo'

const GERMAN = 'DE89370400440532013000'
const token = (user: string) => `Bearer x.${btoa(JSON.stringify({ preferred_username: user }))}.`

async function call(user: string, path: string, body?: unknown) {
  return demoFetch(path, { method: body ? 'POST' : 'GET', headers: { Authorization: token(user) }, body: body ? JSON.stringify(body) : undefined })
}
const json = async <T>(user: string, path: string, body?: unknown) => (await (await call(user, path, body)).json()) as T
const account = async (kind: 'CURRENT' | 'SAVINGS') => (await json<Me>('ana', '/api/me')).accounts.find((a) => a.kind === kind)!
const pay = async (destinationIban: string, amount: number, description = 'teste', from: 'CURRENT' | 'SAVINGS' = 'SAVINGS') =>
  json<Transfer>('ana', '/api/transfers', { sourceAccountId: (await account(from)).id, destinationIban, beneficiaryName: 'Autohaus', amount, description })

describe('demo', () => {
  beforeEach(() => localStorage.clear())

  it('não conta transferências entre contas próprias para o limite diário', async () => {
    const current = await account('CURRENT')
    expect((await pay(current.iban, 45_000)).status).toBe('COMPLETED')
    expect((await pay(GERMAN, 900)).status).toBe('COMPLETED')
  })

  it('só conhece um beneficiário depois de uma transferência concluída', async () => {
    expect((await pay(GERMAN, 1_500)).status).toBe('PENDING_REVIEW')
    const second = await pay(GERMAN, 1_500)
    expect(second.reasons.map((r) => r.code)).toContain('NEW_BENEFICIARY')
  })

  it('regista como recusada uma aprovação que falha por falta de saldo ou conta bloqueada', async () => {
    const held = await pay(GERMAN, 1_500)
    const savings = await account('SAVINGS')
    await call('helena', `/api/admin/accounts/${savings.id}/freeze`, { note: 'teste' })
    const decided = await json<Transfer>('helena', `/api/admin/transfers/${held.id}/approve`, {})
    expect(decided.status).toBe('REJECTED')
    const [last] = await json<AuditEntry[]>('helena', '/api/admin/audit')
    expect(last).toMatchObject({ action: 'TRANSFER_REJECTED', details: 'ACCOUNT_FROZEN_AT_REVIEW' })
    expect((await json<AdminAccount[]>('helena', '/api/admin/accounts')).find((a) => a.id === savings.id)?.balance).toBe(savings.balance)
  })

  it('não deixa entrar dinheiro numa conta bloqueada, nem ao criar nem ao aprovar', async () => {
    const bruno = (await json<Me>('bruno', '/api/me')).accounts[0]!
    const held = await pay(bruno.iban, 1_500)
    expect(held.status).toBe('PENDING_REVIEW')
    await call('helena', `/api/admin/accounts/${bruno.id}/freeze`, { note: 'teste' })
    expect(await pay(bruno.iban, 10)).toMatchObject({ code: 'DESTINATION_UNAVAILABLE' })
    expect((await json<Transfer>('helena', `/api/admin/transfers/${held.id}/approve`, {})).status).toBe('REJECTED')
    expect((await json<Me>('bruno', '/api/me')).accounts[0]!.balance).toBe(bruno.balance)
  })

  it('só revela o nome do titular quando o primeiro e o último nome coincidem', async () => {
    const { iban } = await account('CURRENT')
    const check = (name: string) => json<PayeeCheck>('bruno', '/api/payees/verify', { iban, name })
    expect(await check('Ana Sofia Ribeiro')).toEqual({ result: 'MATCH', suggestedName: null })
    expect(await check('Ana Ribeiro')).toEqual({ result: 'CLOSE_MATCH', suggestedName: 'Ana Sofia Ribeiro' })
    expect(await check('Ana')).toEqual({ result: 'NO_MATCH', suggestedName: null })
    expect(await check('Анна Рибейро')).toEqual({ result: 'NO_MATCH', suggestedName: null })
    expect(await check('Ana Łukasz Ribeiro')).toEqual({ result: 'CLOSE_MATCH', suggestedName: 'Ana Sofia Ribeiro' })
    expect(await check('Sofia Costa')).toEqual({ result: 'NO_MATCH', suggestedName: null })
  })

  it('continua a funcionar, em memória, com o armazenamento cheio ou bloqueado', async () => {
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError')
    })
    try {
      const before = await account('SAVINGS')
      expect((await pay(GERMAN, 100)).status).toBe('COMPLETED')
      expect((await account('SAVINGS')).balance).toBe(before.balance - 100)
    } finally {
      full.mockRestore()
    }
    await account('SAVINGS') // volta a gravar no browser
    expect(localStorage.length).toBe(1)
  })

  it('neutraliza fórmulas e separadores no extrato CSV', async () => {
    await pay(GERMAN, 10, '=HYPERLINK("http://x.test";"ver")')
    const month = new Intl.DateTimeFormat('sv', { year: 'numeric', month: '2-digit' }).format(new Date())
    const csv = await (await call('ana', `/api/accounts/${(await account('SAVINGS')).id}/statement?month=${month}`)).text()
    expect(csv).toContain(`"'=HYPERLINK(""http://x.test"";""ver"")"`)
    expect(csv).toContain(';-10.00;')
  })

  it('decide pelas contas, e não pelo nome escrito, o que é passar dinheiro entre contas próprias', async () => {
    const month = async () => (await json<MonthTotals[]>('ana', '/api/me/summary?months=1'))[0]!
    const before = await month()
    await pay((await account('CURRENT')).iban, 100) // para si própria, com outro nome no beneficiário
    expect(await month()).toEqual(before)
    await json('ana', '/api/transfers', { sourceAccountId: (await account('SAVINGS')).id, destinationIban: GERMAN, beneficiaryName: 'Ana Sofia Ribeiro', amount: 50, description: 'teste' })
    expect((await month()).moneyOut).toBeCloseTo(before.moneyOut + 50, 2)
  })

  it('põe um movimento da noite do dia 31 no mês em que o utilizador o fez', async () => {
    const zone = process.env.TZ
    process.env.TZ = 'America/Sao_Paulo'
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-08-01T01:30:00Z') }) // 31 de julho, 22:30
    try {
      await pay(GERMAN, 12, 'noite de 31')
      const csv = await (await call('ana', `/api/accounts/${(await account('SAVINGS')).id}/statement?month=2026-07`)).text()
      expect(csv).toContain('2026-07-31;noite de 31;')
    } finally {
      vi.useRealTimers()
      if (zone === undefined) delete process.env.TZ
      else process.env.TZ = zone
    }
  })
})
