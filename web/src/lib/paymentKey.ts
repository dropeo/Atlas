/** A chave de idempotência e o pedido a que pertence. */
export interface PaymentKey {
  key: string
  request: string
}

/**
 * O mesmo pagamento mantém a mesma chave. Se a ligação falhar depois de o servidor já ter transferido o
 * dinheiro, voltar atrás e confirmar de novo devolve a transferência feita, em vez de pagar duas vezes.
 */
export const paymentKey = (previous: PaymentKey | null, request: string): PaymentKey =>
  previous?.request === request ? previous : { key: crypto.randomUUID(), request }
