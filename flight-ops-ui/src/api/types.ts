/** Worker'daki FlightLegResponse ile birebir ayni sozlesme */

export interface AlternativeAirport {
  airportCode: string | null
  airportName: string | null
  reason: string | null
}

export interface CrewMember {
  staffNumber: string
  firstName: string | null
  lastName: string | null
  role: 'CAPTAIN' | 'FIRST_OFFICER' | 'PURSER' | 'CABIN_ATTENDANT' | null
}

export interface Aircraft {
  acRegNo: string | null
  aircraftType: string | null
  aircraftSubtype: string | null
}

export interface FlightLeg {
  id: number | null
  udor: string | null
  carrier: string | null
  legId: string
  flightNumber: string | null
  suffix: string | null
  callCode: string | null
  departureAirport: string | null
  arrivalAirport: string | null
  serviceType: string | null
  scheduledOffBlockTime: string | null
  scheduledInBlockTime: string | null
  estimatedOffBlockTime: string | null
  estimatedInBlockTime: string | null
  actualOffBlockTime: string | null
  actualInBlockTime: string | null
  scheduledTakeOffTime: string | null
  scheduledLandingTime: string | null
  estimatedTakeOffTime: string | null
  estimatedLandingTime: string | null
  actualTakeOffTime: string | null
  actualLandingTime: string | null
  estimatedDelayDuration: number | null
  statusCode: string | null
  departureGate: string | null
  arrivalGate: string | null
  openForCheckin: string | null
  actualDelayDuration: number | null
  depStand: string | null
  arrStand: string | null
  ctot: string | null
  changeReason: string | null
  rescheduledDepartureAirport: string | null
  rescheduledArrivalAirport: string | null
  boardingStartDate: string | null
  estimatedEnrouteTime: number | null
  traffic: string | null
  slotStatus: string | null
  legVersion: string | null
  flightId: string | null
  marker: string | null
  alternativeAirport: AlternativeAirport[] | null
  aircraft: Aircraft | null
  crew: CrewMember[]
}

/** POST/PUT govdesi: aircraft alanlari duz (flat) gider */
export interface FlightLegRequest {
  udor: string
  carrier: string
  legId: string
  flightNumber: string
  departureAirport: string
  arrivalAirport: string
  suffix?: string | null
  serviceType?: string | null
  statusCode?: string | null
  scheduledOffBlockTime?: string | null
  scheduledTakeOffTime?: string | null
  scheduledLandingTime?: string | null
  estimatedTakeOffTime?: string | null
  estimatedLandingTime?: string | null
  actualTakeOffTime?: string | null
  actualLandingTime?: string | null
  estimatedDelayDuration?: number | null
  actualDelayDuration?: number | null
  departureGate?: string | null
  arrivalGate?: string | null
  depStand?: string | null
  arrStand?: string | null
  changeReason?: string | null
  acRegNo?: string | null
  aircraftType?: string | null
  aircraftSubtype?: string | null
  crew?: CrewMember[]
}

export interface HistoryEntry {
  revision: number
  revisionType: 'ADD' | 'MOD' | 'DEL'
  revisionDate: string
  data: FlightLeg | null
}

export interface LegFilters {
  udor?: string
  carrier?: string
  departureAirport?: string
  arrivalAirport?: string
  statusCode?: string
}
