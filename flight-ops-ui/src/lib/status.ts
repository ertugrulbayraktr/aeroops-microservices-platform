// Ucus status kodlarinin TEK kaynagi.
// Badge tonu, grafik rengi ve okunur etiket her sayfada buradan beslenir;
// boylece "Dashboard'da farkli renk, listede farkli ton" tutarsizligi olmaz.

export type BadgeTone = 'gray' | 'green' | 'yellow' | 'red' | 'blue'

export interface StatusMeta {
  label: string
  tone: BadgeTone
  /** Recharts gibi SVG tabanli grafiklerde kullanilan sabit renk */
  chartColor: string
}

export const STATUS_META: Record<string, StatusMeta> = {
  SKD: { label: 'Scheduled', tone: 'blue', chartColor: '#0284c7' },
  DEP: { label: 'Departed', tone: 'green', chartColor: '#059669' },
  ARR: { label: 'Arrived', tone: 'green', chartColor: '#10b981' },
  ONB: { label: 'On Block', tone: 'green', chartColor: '#34d399' },
  DLY: { label: 'Delayed', tone: 'yellow', chartColor: '#d97706' },
  CNL: { label: 'Cancelled', tone: 'red', chartColor: '#dc2626' },
}

const UNKNOWN: StatusMeta = { label: 'Unknown', tone: 'gray', chartColor: '#64748b' }

export function statusMeta(code?: string | null): StatusMeta {
  if (!code) return UNKNOWN
  return STATUS_META[code] ?? { ...UNKNOWN, label: code }
}
