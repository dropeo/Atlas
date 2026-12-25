import { describe, expect, it } from 'vitest'
import { paymentKey } from './paymentKey'

describe('paymentKey', () => {
  it('mantém a chave quando o pagamento é o mesmo', () => {
    const first = paymentKey(null, '{"amount":10}')
    expect(paymentKey(first, '{"amount":10}').key).toBe(first.key)
  })

  it('cria outra quando o pagamento muda ou começa um novo', () => {
    const first = paymentKey(null, '{"amount":10}')
    expect(paymentKey(first, '{"amount":11}').key).not.toBe(first.key)
    expect(paymentKey(null, '{"amount":10}').key).not.toBe(first.key)
  })
})
