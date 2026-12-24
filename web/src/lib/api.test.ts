import { afterEach, describe, expect, it, vi } from 'vitest'
import { download, statementName } from './api'

describe('download', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('dá a extensão certa ao ficheiro que a API devolveu', () => {
    expect(statementName('extrato.pdf', 'application/pdf')).toBe('extrato.pdf')
    expect(statementName('extrato.pdf', 'text/csv; charset=utf-8')).toBe('extrato.csv')
  })

  it('só liberta o ficheiro depois de o browser o começar a guardar', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('a;b', { headers: { 'Content-Type': 'text/csv' } })))
    const revoke = vi.fn()
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: revoke }))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await download('/api/x', 'x.pdf')
    expect(vi.mocked(fetch).mock.calls[0]![1]!.signal).toBeInstanceOf(AbortSignal)
    expect(click).toHaveBeenCalledOnce()
    expect(revoke).not.toHaveBeenCalled()
  })
})
