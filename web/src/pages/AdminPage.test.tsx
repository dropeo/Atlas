import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError, type AdminAccount } from '../lib/api'
import { AdminPage } from './AdminPage'

vi.mock('../lib/api', async (original) => ({ ...(await original<typeof import('../lib/api')>()), api: vi.fn() }))

const account: AdminAccount = { id: 'a1', iban: 'PT50000201231234567890154', name: 'Conta corrente', kind: 'CURRENT', status: 'ACTIVE', balance: 10, holder: 'Rui Matos' }

describe('AdminPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('avisa quando o bloqueio de uma conta falha', async () => {
    vi.stubGlobal('prompt', () => 'suspeita de fraude')
    vi.mocked(api).mockImplementation((path) =>
      (path.endsWith('/freeze') ? Promise.reject(new ApiError(500, 'INTERNAL_ERROR', 'Ocorreu um erro inesperado'))
        : Promise.resolve(path.endsWith('/overview') ? null : path.endsWith('/accounts') ? [account] : [])) as never)
    render(<AdminPage />)
    fireEvent.click(screen.getByRole('tab', { name: 'Contas' }))
    fireEvent.click(await screen.findByText('Bloquear'))
    expect(await screen.findByRole('alert')).toHaveTextContent('A conta não foi bloqueada: Ocorreu um erro inesperado')
  })

  it.each([['Contas', '/accounts'], ['Auditoria', '/audit'], ['Reconciliação', '/reconciliation']])('avisa quando o separador %s não carrega', async (tab, path) => {
    vi.mocked(api).mockImplementation((url) =>
      (url.includes(path) ? Promise.reject(new Error('rede')) : Promise.resolve(url.endsWith('/overview') ? null : [])) as never)
    render(<AdminPage />)
    fireEvent.click(screen.getByRole('tab', { name: tab }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar.')
  })

  it('distingue uma fila vazia de uma fila que não carregou', async () => {
    let up = false
    vi.mocked(api).mockImplementation((path) =>
      (path.includes('PENDING_REVIEW') && !up ? Promise.reject(new Error('rede')) : Promise.resolve(path.endsWith('/overview') ? null : [])) as never)
    render(<AdminPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar.')
    expect(screen.queryByText('Nada para analisar.')).not.toBeInTheDocument()
    up = true
    fireEvent.click(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('Nada para analisar.')).toBeInTheDocument()
  })
})
