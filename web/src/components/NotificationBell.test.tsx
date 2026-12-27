import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, type Inbox } from '../lib/api'
import { NotificationBell } from './NotificationBell'

vi.mock('../lib/api', async (original) => ({ ...(await original<typeof import('../lib/api')>()), api: vi.fn() }))

const inbox = (title: string): Inbox => ({ unread: 1, items: [{ id: title, kind: 'SENT', title, body: '', createdAt: '2026-12-01T10:00:00Z', readAt: null }] })

describe('NotificationBell', () => {
  beforeEach(() => void vi.mocked(api).mockReset())

  it('mantém a contagem quando não consegue marcar como lidas', async () => {
    vi.mocked(api).mockImplementation((path) => (path.endsWith('read-all') ? Promise.reject(new Error('rede')) : Promise.resolve(inbox('Primeira'))) as never)
    render(<NotificationBell />)
    const bell = await screen.findByLabelText('Notificações, 1 por ler')
    await act(async () => void fireEvent.click(bell))
    expect(screen.getByLabelText('Notificações, 1 por ler')).toBeInTheDocument()
  })

  it('não perde uma notificação que chega enquanto marca as outras como lidas', async () => {
    let done = () => {}
    let list = inbox('Primeira')
    vi.mocked(api).mockImplementation((path) => (path.endsWith('read-all') ? new Promise<void>((r) => (done = r)) : Promise.resolve(list)) as never)
    render(<NotificationBell />)
    fireEvent.click(await screen.findByLabelText('Notificações, 1 por ler'))
    list = inbox('Segunda')
    await act(async () => void window.dispatchEvent(new Event('atlas:refresh')))
    await act(async () => done())
    expect(screen.getByText('Segunda')).toBeInTheDocument()
  })

  it('fecha com Escape e devolve o foco ao sino', async () => {
    vi.mocked(api).mockResolvedValue({ unread: 0, items: [] } as never)
    render(<NotificationBell />)
    const bell = screen.getByRole('button')
    await act(async () => void fireEvent.click(bell))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(bell).toHaveFocus()
  })
})
