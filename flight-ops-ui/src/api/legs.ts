import { api } from './client'
import type { FlightLeg, FlightLegRequest, HistoryEntry, LegFilters } from './types'

export function searchLegs(filters: LegFilters): Promise<FlightLeg[]> {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  const query = params.toString()
  return api<FlightLeg[]>(`/legs${query ? `?${query}` : ''}`)
}

export function getLeg(legId: string): Promise<FlightLeg> {
  return api<FlightLeg>(`/legs/${encodeURIComponent(legId)}`)
}

export function getLegHistory(legId: string): Promise<HistoryEntry[]> {
  return api<HistoryEntry[]>(`/legs/${encodeURIComponent(legId)}/history`)
}

export function createLeg(request: FlightLegRequest): Promise<FlightLeg> {
  return api<FlightLeg>('/legs', { method: 'POST', body: JSON.stringify(request) })
}

export function updateLeg(legId: string, request: FlightLegRequest): Promise<FlightLeg> {
  return api<FlightLeg>(`/legs/${encodeURIComponent(legId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  })
}

export function deleteLeg(legId: string): Promise<void> {
  return api<void>(`/legs/${encodeURIComponent(legId)}`, { method: 'DELETE' })
}
