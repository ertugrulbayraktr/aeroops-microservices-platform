/**
 * Kafka ham mesaj izleme API'si. Bu endpoint Camel modulunde (8082) yasar;
 * Service'in arkasinda degildir cunku MongoDB staging katmaninin sahibi Camel'dir.
 */

const CAMEL_BASE_URL = import.meta.env.VITE_CAMEL_URL ?? 'http://localhost:8082'

export type RawMessageStatus = 'RECEIVED' | 'PROCESSED' | 'FAILED'

export interface RawMessage {
  id: string
  payload: string
  legId: string | null
  status: RawMessageStatus
  receivedAt: string
  processedAt?: string
  error?: string
}

export async function listRawMessages(status?: RawMessageStatus | ''): Promise<RawMessage[]> {
  const query = status ? `?status=${status}` : ''
  const response = await fetch(`${CAMEL_BASE_URL}/raw-messages${query}`)
  if (!response.ok) {
    throw new Error(`Failed to fetch messages: ${response.status}`)
  }
  return response.json()
}
