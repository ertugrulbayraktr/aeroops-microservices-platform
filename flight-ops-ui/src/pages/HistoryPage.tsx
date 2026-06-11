import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, FilePlus2, FileX2, Pencil } from 'lucide-react'
import { getLegHistory } from '../api/legs'
import type { FlightLeg, HistoryEntry } from '../api/types'
import { Badge, Button, Card, CardBody, CardSkeleton, EmptyState, ErrorBox } from '../components/ui'

/** Geçmiş ekranında karşılaştırılan, kullanıcıyı ilgilendiren alanlar */
const trackedFields: { key: keyof FlightLeg; label: string }[] = [
  { key: 'udor', label: 'Flight date' },
  { key: 'carrier', label: 'Carrier' },
  { key: 'flightNumber', label: 'Flight number' },
  { key: 'departureAirport', label: 'Departure' },
  { key: 'arrivalAirport', label: 'Arrival' },
  { key: 'statusCode', label: 'Status' },
  { key: 'scheduledOffBlockTime', label: 'Scheduled off-block' },
  { key: 'scheduledTakeOffTime', label: 'Scheduled take-off' },
  { key: 'scheduledLandingTime', label: 'Scheduled landing' },
  { key: 'estimatedTakeOffTime', label: 'Estimated take-off' },
  { key: 'estimatedLandingTime', label: 'Estimated landing' },
  { key: 'actualTakeOffTime', label: 'Actual take-off' },
  { key: 'actualLandingTime', label: 'Actual landing' },
  { key: 'estimatedDelayDuration', label: 'Estimated delay (min)' },
  { key: 'actualDelayDuration', label: 'Actual delay (min)' },
  { key: 'departureGate', label: 'Departure gate' },
  { key: 'arrivalGate', label: 'Arrival gate' },
  { key: 'changeReason', label: 'Change reason' },
]

interface FieldChange {
  label: string
  before: string
  after: string
}

/** İki revizyon arasında hangi alanlar değişti? */
function diff(previous: FlightLeg | null, current: FlightLeg | null): FieldChange[] {
  if (!current) return []
  return trackedFields.flatMap(({ key, label }) => {
    const before = previous?.[key]
    const after = current[key]
    if (String(before ?? '') === String(after ?? '')) return []
    return [{
      label,
      before: before != null ? String(before) : '—',
      after: after != null ? String(after) : '—',
    }]
  })
}

const revisionMeta = {
  ADD: { label: 'Created', tone: 'green' as const, icon: FilePlus2 },
  MOD: { label: 'Updated', tone: 'yellow' as const, icon: Pencil },
  DEL: { label: 'Deleted', tone: 'red' as const, icon: FileX2 },
}

export default function HistoryPage() {
  const { legId = '' } = useParams()

  const { data: history, isLoading, error } = useQuery({
    queryKey: ['history', legId],
    queryFn: () => getLegHistory(legId),
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to={`/legs/${encodeURIComponent(legId)}`}>
          <Button variant="ghost" aria-label="Back to flight"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Change History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{legId} · Hibernate Envers audit records</p>
        </div>
      </div>

      {isLoading && <div className="space-y-4"><CardSkeleton lines={3} /><CardSkeleton lines={3} /></div>}
      {error && <ErrorBox message={`Failed to load history: ${(error as Error).message}`} />}
      {history && history.length === 0 && (
        <Card><EmptyState message="No audit records found for this flight." /></Card>
      )}

      {history && history.length > 0 && (
        <div className="relative space-y-4 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200 dark:before:bg-slate-700">
          {[...history].reverse().map((entry: HistoryEntry, index, all) => {
            // Listeyi ters çevirdik (en yeni üstte); bir önceki revizyon dizide bir sonraki eleman
            const previous = all[index + 1]?.data ?? null
            const changes = entry.revisionType === 'MOD' ? diff(previous, entry.data) : []
            const meta = revisionMeta[entry.revisionType]
            const Icon = meta.icon

            return (
              <div key={entry.revision} className="relative flex gap-4 pl-1">
                <div className="z-10 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm dark:border-slate-600 dark:bg-slate-800">
                  <Icon className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                </div>
                <Card className="flex-1">
                  <CardBody>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="text-xs text-slate-400 dark:text-slate-500">Revision #{entry.revision}</span>
                      </div>
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        {new Date(entry.revisionDate).toLocaleString('en-GB')}
                      </span>
                    </div>

                    {entry.revisionType === 'MOD' && (
                      changes.length > 0 ? (
                        <table className="mt-3 w-full text-sm">
                          <thead>
                            <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                              <th className="pb-1 pr-4">Field</th>
                              <th className="pb-1 pr-4">Before</th>
                              <th className="pb-1">After</th>
                            </tr>
                          </thead>
                          <tbody>
                            {changes.map((change) => (
                              <tr key={change.label} className="border-t border-slate-100 dark:border-slate-700/60">
                                <td className="py-1.5 pr-4 font-medium text-slate-700 dark:text-slate-200">{change.label}</td>
                                <td className="py-1.5 pr-4 text-red-600 dark:text-red-400 line-through decoration-red-300">{change.before}</td>
                                <td className="py-1.5 font-semibold text-emerald-700 dark:text-emerald-400">{change.after}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          No changes in tracked fields (crew, aircraft or other fields may have changed).
                        </p>
                      )
                    )}

                    {entry.revisionType === 'ADD' && entry.data && (
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                        {entry.data.carrier}{entry.data.flightNumber} · {entry.data.departureAirport} → {entry.data.arrivalAirport} · {entry.data.udor}
                      </p>
                    )}
                  </CardBody>
                </Card>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
