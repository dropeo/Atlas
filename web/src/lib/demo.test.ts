import { beforeEach, describe, expect, it } from 'vitest'
import type { Me, Transfer } from './api'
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
})
