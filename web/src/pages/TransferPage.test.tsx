import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, type Account, type Me, type PayeeCheck } from '../lib/api'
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

  it('não deixa trocar o IBAN enquanto o beneficiário está a ser verificado', async () => {
    let answer: (r: PayeeCheck) => void = () => {}
    vi.mocked(api).mockImplementation((path) => (path === '/api/payees/verify' ? new Promise((r) => (answer = r)) : Promise.resolve([])) as never)
    open(me(account('corrente', 'CURRENT')))
    const iban = screen.getByLabelText('IBAN do destinatário')
    fireEvent.change(iban, { target: { value: 'DE89370400440532013000' } })
    fireEvent.change(screen.getByLabelText('Nome do beneficiário'), { target: { value: 'Rui Matos' } })
    fireEvent.change(screen.getByLabelText('Valor (€)'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Descritivo'), { target: { value: 'teste' } })
    fireEvent.click(screen.getByText('Continuar'))
    await waitFor(() => expect(iban).toBeDisabled())
    answer({ result: 'NOT_AVAILABLE', suggestedName: null })
    expect(await screen.findByText('Verificação do beneficiário')).toBeInTheDocument()
  })
})
