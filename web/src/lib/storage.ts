// O browser pode bloquear o sessionStorage (cookies bloqueados) ou ter lá um valor estragado.
// Nenhum dos casos pode impedir a aplicação de abrir.

export function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export function readSessionJson<T>(key: string): T | null {
  try {
    return JSON.parse(readSession(key) ?? 'null') as T | null
  } catch {
    return null
  }
}

export function writeSession(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key)
    else window.sessionStorage.setItem(key, value)
  } catch {
    /* fica só em memória */
  }
}
