import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, type Account, type Me } from '../lib/api'
import { TransferPage } from './TransferPage'

vi.mock('../lib/api', async (original) => ({ ...(await original<typeof import('../lib/api')>()), api: vi.fn() }))

const account = (id: string, kind: Account['kind'], status: Account['status'] = 'ACTIVE'): Account =>
  ({ id, kind, status, iban: 'PT50000201231234567890154', name: id, balance: 500, currency: 'EUR' })
const me = (...accounts: Account[]): Me => ({ username: 'ana', fullName: 'Ana Ribeiro', totalBalance: 500, accounts })
const open = (m: Me) => render(<MemoryRouter><TransferPage me={m} onDone={() => {}} /></MemoryRouter>)

describe('TransferPage', () => {
  beforeEach(() => void vi.mocked(api).mockReset().mockResolvedValue([]))

  it('começa numa conta que pode pagar', () => {
    open(me(account('corrente', 'CURRENT', 'FROZEN'), account('poupanca', 'SAVINGS')))
    expect(screen.getByLabelText('Conta de origem')).toHaveValue('poupanca')
  })
})
