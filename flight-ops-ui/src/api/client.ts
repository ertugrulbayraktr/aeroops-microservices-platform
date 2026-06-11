import { keycloak } from '../auth/keycloak'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8081'

export class ApiError extends Error {
  status: number
  body: string

  constructor(status: number, body: string) {
    super(`API error: ${status}`)
    this.status = status
    this.body = body
  }
}

/**
 * Tum API cagrilarinin gectigi tek nokta:
 * 1) Token suresi dolmak uzereyse yeniler (30 sn kala)
 * 2) Authorization header'ini ekler
 * 3) Hatali yanitlari ApiError olarak firlatir
 */
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  try {
    await keycloak.updateToken(30)
  } catch {
    keycloak.login()
    throw new Error('Session could not be refreshed, redirecting to login')
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${keycloak.token}`,
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new ApiError(response.status, await response.text())
  }
  if (response.status === 204) {
    return undefined as T
  }
  return response.json() as Promise<T>
}
