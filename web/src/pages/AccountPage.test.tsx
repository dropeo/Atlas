import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, download, type Me } from '../lib/api'
import { AccountPage } from './AccountPage'

vi.mock('../lib/api', async (original) => ({ ...(await original<typeof import('../lib/api')>()), api: vi.fn(), download: vi.fn() }))

const me: Me = {
  username: 'ana', fullName: 'Ana Ribeiro', totalBalance: 500,
  accounts: [{ id: 'a1', kind: 'CURRENT', status: 'ACTIVE', iban: 'PT50000201231234567890154', name: 'Conta corrente', balance: 500, currency: 'EUR' }],
}
const open = () => render(
  <MemoryRouter initialEntries={['/contas/a1']}>
    <Routes><Route path="/contas/:id" element={<AccountPage me={me} />} /></Routes>
  </MemoryRouter>,
)

describe('AccountPage', () => {
  beforeEach(() => void vi.mocked(api).mockResolvedValue([]))
  afterEach(() => vi.unstubAllGlobals())

  it('diz porque é que o extrato não foi descarregado', async () => {
    vi.mocked(download).mockRejectedValue(new ApiError(422, 'INVALID_MONTH', 'Mês inválido'))
    open()
    fireEvent.click(screen.getByText('Descarregar PDF'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Mês inválido')
    expect(screen.getByText('Descarregar PDF')).toBeEnabled()
  })

  it('só diz que copiou o IBAN quando copiou mesmo', async () => {
    const writeText = vi.fn().mockRejectedValueOnce(new DOMException('negado', 'NotAllowedError')).mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    open()
    fireEvent.click(screen.getByTitle('Copiar IBAN'))
    expect(await screen.findByText('não foi possível copiar')).toBeInTheDocument()
    fireEvent.click(screen.getByTitle('Copiar IBAN'))
    expect(await screen.findByText('copiado ✓')).toBeInTheDocument()
  })
})
