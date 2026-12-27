import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { api } from '../lib/api'
import { TransfersPage } from './TransfersPage'

vi.mock('../lib/api', async (original) => ({ ...(await original<typeof import('../lib/api')>()), api: vi.fn() }))

it('mostra a falha ao carregar e recupera ao tentar novamente', async () => {
  vi.mocked(api).mockRejectedValueOnce(new Error('rede')).mockResolvedValue([] as never)
  render(<TransfersPage />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar.')
  fireEvent.click(screen.getByText('Tentar novamente'))
  expect(await screen.findByText('Ainda não fez transferências.')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
