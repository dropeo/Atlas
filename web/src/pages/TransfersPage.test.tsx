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

it('procura por nome ou IBAN e filtra por estado', async () => {
  const transfer = { id: '1', beneficiaryName: 'Carla Matos', destinationIban: 'PT50009900010000000000492', description: 'Prenda', amount: 42, createdAt: '2026-12-19T13:18:00Z', status: 'COMPLETED', reasons: [] }
  vi.mocked(api).mockResolvedValue([transfer, { ...transfer, id: '2', beneficiaryName: 'Autohaus Weber', destinationIban: 'DE89370400440532013000', status: 'PENDING_REVIEW' }] as never)
  render(<TransfersPage />)
  const search = await screen.findByRole('searchbox')
  fireEvent.change(search, { target: { value: 'DE89 3704' } })
  expect(screen.getByText('Autohaus Weber')).toBeInTheDocument()
  expect(screen.queryByText('Carla Matos')).not.toBeInTheDocument()
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'COMPLETED' } })
  expect(screen.getByText('Nenhuma transferência corresponde à procura.')).toBeInTheDocument()
  fireEvent.change(search, { target: { value: 'carla' } })
  expect(screen.getByText('Carla Matos')).toBeInTheDocument()
})
