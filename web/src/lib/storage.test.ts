import { afterEach, describe, expect, it, vi } from 'vitest'
import { readSession, readSessionJson, writeSession } from './storage'

describe('sessionStorage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('ignora um valor que não é JSON', () => {
    writeSession('x', '{estragado')
    expect(readSessionJson('x')).toBeNull()
    writeSession('x', null)
    expect(readSession('x')).toBeNull()
  })

  it('continua a funcionar quando o browser bloqueia o armazenamento', () => {
    vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
      throw new DOMException('bloqueado', 'SecurityError')
    })
    expect(readSession('x')).toBeNull()
    expect(() => writeSession('x', '1')).not.toThrow()
  })
})
