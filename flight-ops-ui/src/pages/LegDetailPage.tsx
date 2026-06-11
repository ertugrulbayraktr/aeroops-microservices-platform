import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Clock, History, Pencil, PlaneTakeoff, MapPin, Trash2, Users } from 'lucide-react'
import { deleteLeg, getLeg } from '../api/legs'
import { isAdmin } from '../auth/keycloak'
import { statusMeta } from '../lib/status'
import { useToast } from '../components/toast'
import { Badge, Button, Card, CardBody, CardHeader, CardSkeleton, ConfirmDialog, ErrorBox } from '../components/ui'

function formatTime(value: string | null): string {
  if (!value) return '—'
  return value.replace('T', ' ').replace(/(\.\d+)?(\+.*|Z)?$/, '')
}

/** scheduled / estimated / actual üçlüsünü tek satırda gösteren zaman bloğu */
function TimeRow({ label, scheduled, estimated, actual }: {
  label: string
  scheduled: string | null
  estimated: string | null
  actual: string | null
}) {
  return (
    <tr className="border-b border-slate-100 dark:border-slate-700/60 last:border-0">
      <td className="py-2.5 pr-4 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</td>
      <td className="py-2.5 pr-4 text-sm text-slate-500 dark:text-slate-400">{formatTime(scheduled)}</td>
      <td className="py-2.5 pr-4 text-sm text-amber-600 dark:text-amber-400">{formatTime(estimated)}</td>
      <td className="py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">{formatTime(actual)}</td>
    </tr>
  )
}

const roleLabels: Record<string, string> = {
  CAPTAIN: 'Captain',
  FIRST_OFFICER: 'First Officer',
  PURSER: 'Purser',
  CABIN_ATTENDANT: 'Cabin Attendant',
}

export default function LegDetailPage() {
  const { legId = '' } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data: leg, isLoading, error } = useQuery({
    queryKey: ['leg', legId],
    queryFn: () => getLeg(legId),
  })

  const removeMutation = useMutation({
    mutationFn: () => deleteLeg(legId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['legs'] })
      toast.success(`Flight ${legId} deleted.`)
      navigate('/legs')
    },
    onError: (err) => toast.error(`Delete failed: ${(err as Error).message}`),
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2"><CardSkeleton lines={6} /></div>
        <CardSkeleton lines={4} />
      </div>
    )
  }
  if (error) return <ErrorBox message={`Failed to load flight: ${(error as Error).message}`} />
  if (!leg) return null

  const meta = statusMeta(leg.statusCode)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/legs">
            <Button variant="ghost" aria-label="Back to flights"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {leg.carrier}{leg.flightNumber}
              <span className="ml-3 text-lg font-medium text-slate-500 dark:text-slate-400">
                {leg.departureAirport} → {leg.arrivalAirport}
              </span>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {leg.udor} · {leg.legId} {leg.statusCode && <Badge tone={meta.tone}>{meta.label}</Badge>}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/legs/${encodeURIComponent(legId)}/history`}>
            <Button variant="secondary"><History className="h-4 w-4" /> History</Button>
          </Link>
          {isAdmin() && (
            <>
              <Link to={`/legs/${encodeURIComponent(legId)}/edit`}>
                <Button variant="secondary"><Pencil className="h-4 w-4" /> Edit</Button>
              </Link>
              <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Timeline"
            subtitle="Scheduled → estimated → actual values"
            icon={Clock}
          />
          <CardBody>
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  <th className="pb-2 pr-4">Event</th>
                  <th className="pb-2 pr-4">Scheduled</th>
                  <th className="pb-2 pr-4">Estimated</th>
                  <th className="pb-2">Actual</th>
                </tr>
              </thead>
              <tbody>
                <TimeRow label="Off-block (departure from gate)" scheduled={leg.scheduledOffBlockTime} estimated={leg.estimatedOffBlockTime} actual={leg.actualOffBlockTime} />
                <TimeRow label="Take-off" scheduled={leg.scheduledTakeOffTime} estimated={leg.estimatedTakeOffTime} actual={leg.actualTakeOffTime} />
                <TimeRow label="Landing" scheduled={leg.scheduledLandingTime} estimated={leg.estimatedLandingTime} actual={leg.actualLandingTime} />
                <TimeRow label="In-block (arrival at gate)" scheduled={leg.scheduledInBlockTime} estimated={leg.estimatedInBlockTime} actual={leg.actualInBlockTime} />
              </tbody>
            </table>
            {(leg.estimatedDelayDuration != null || leg.actualDelayDuration != null) && (
              <div className="mt-4 flex gap-3">
                {leg.estimatedDelayDuration != null && (
                  <Badge tone="yellow">Estimated delay: {leg.estimatedDelayDuration} min</Badge>
                )}
                {leg.actualDelayDuration != null && (
                  <Badge tone="red">Actual delay: {leg.actualDelayDuration} min</Badge>
                )}
              </div>
            )}
          </CardBody>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Aircraft" icon={PlaneTakeoff} />
            <CardBody>
              {leg.aircraft ? (
                <dl className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Registration</dt>
                    <dd className="font-semibold">{leg.aircraft.acRegNo}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Type</dt>
                    <dd>{leg.aircraft.aircraftType ?? '—'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500 dark:text-slate-400">Subtype</dt>
                    <dd>{leg.aircraft.aircraftSubtype ?? '—'}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No aircraft assigned.</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Gate / Stand" icon={MapPin} />
            <CardBody>
              <dl className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Departure gate</dt>
                  <dd>{leg.departureGate ?? '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Arrival gate</dt>
                  <dd>{leg.arrivalGate ?? '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Departure stand</dt>
                  <dd>{leg.depStand ?? '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Arrival stand</dt>
                  <dd>{leg.arrStand ?? '—'}</dd>
                </div>
              </dl>
            </CardBody>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="Crew" subtitle={`${leg.crew.length} member(s)`} icon={Users} />
        {leg.crew.length === 0 ? (
          <CardBody><p className="text-sm text-slate-500 dark:text-slate-400">No crew assigned.</p></CardBody>
        ) : (
          <table className="w-full text-sm text-slate-700 dark:text-slate-300">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3">Staff No</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {leg.crew.map((member) => (
                <tr key={member.staffNumber} className="border-b border-slate-100 dark:border-slate-700/60 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs">{member.staffNumber}</td>
                  <td className="px-5 py-3">{member.firstName} {member.lastName}</td>
                  <td className="px-5 py-3">
                    <Badge tone={member.role === 'CAPTAIN' ? 'blue' : 'gray'}>
                      {member.role ? roleLabels[member.role] ?? member.role : '—'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this flight?"
        description={`${leg.carrier}${leg.flightNumber} (${leg.legId}) will be permanently deleted. This action is recorded in the audit table.`}
        onConfirm={() => removeMutation.mutate()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
