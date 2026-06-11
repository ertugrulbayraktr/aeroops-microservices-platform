import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Plane, Plus, Search } from 'lucide-react'
import { searchLegs } from '../api/legs'
import type { FlightLeg, LegFilters } from '../api/types'
import { isAdmin } from '../auth/keycloak'
import { statusMeta } from '../lib/status'
import { Badge, Button, Card, CardBody, cn, EmptyState, ErrorBox, Input, Label, TableSkeleton } from '../components/ui'

const PAGE_SIZE = 25

type SortKey = 'flight' | 'udor' | 'route' | 'sobt' | 'aircraft' | 'status'

// Her kolon icin siralama anahtari cikaran fonksiyonlar
const sortAccessors: Record<SortKey, (leg: FlightLeg) => string> = {
  flight: (l) => `${l.carrier ?? ''}${l.flightNumber ?? ''}`,
  udor: (l) => l.udor ?? '',
  route: (l) => `${l.departureAirport ?? ''}${l.arrivalAirport ?? ''}`,
  sobt: (l) => l.scheduledOffBlockTime ?? '',
  aircraft: (l) => l.aircraft?.acRegNo ?? '',
  status: (l) => l.statusCode ?? '',
}

export default function LegsListPage() {
  const navigate = useNavigate()
  // form alanlari ayri state'te tutulur; "Search" denince filters'a kopyalanir,
  // boylece her tus vurusunda API cagrisi gitmez
  const [form, setForm] = useState<LegFilters>({})
  const [filters, setFilters] = useState<LegFilters>({})
  const [sortKey, setSortKey] = useState<SortKey>('sobt')
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(0)

  const { data: legs, isLoading, error } = useQuery({
    queryKey: ['legs', filters],
    queryFn: () => searchLegs(filters),
  })

  const sorted = useMemo(() => {
    if (!legs) return []
    const acc = sortAccessors[sortKey]
    return [...legs].sort((a, b) => acc(a).localeCompare(acc(b)) * (sortAsc ? 1 : -1))
  }, [legs, sortKey, sortAsc])

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const visible = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortAsc((a) => !a)
    } else {
      setSortKey(key)
      setSortAsc(true)
    }
    setPage(0)
  }

  const set = (key: keyof LegFilters) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const SortHeader = ({ label, k }: { label: string; k: SortKey }) => (
    <th className="px-5 py-3">
      <button
        onClick={() => toggleSort(k)}
        className="inline-flex items-center gap-1 uppercase tracking-wide hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
      >
        {label}
        {sortKey === k
          ? sortAsc ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
          : <ArrowUpDown className="h-3 w-3 opacity-40" />}
      </button>
    </th>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Flights</h1>
        {isAdmin() && (
          <Link to="/legs/new">
            <Button><Plus className="h-4 w-4" /> New Flight</Button>
          </Link>
        )}
      </div>

      <Card>
        <CardBody>
          <form
            className="grid grid-cols-2 gap-4 md:grid-cols-6"
            onSubmit={(e) => {
              e.preventDefault()
              setPage(0)
              setFilters(form)
            }}
          >
            <div>
              <Label htmlFor="udor">Flight date</Label>
              <Input id="udor" type="date" value={form.udor ?? ''} onChange={set('udor')} />
            </div>
            <div>
              <Label htmlFor="carrier">Carrier</Label>
              <Input id="carrier" placeholder="TK" value={form.carrier ?? ''} onChange={set('carrier')} />
            </div>
            <div>
              <Label htmlFor="dep">Departure</Label>
              <Input id="dep" placeholder="IST" value={form.departureAirport ?? ''} onChange={set('departureAirport')} />
            </div>
            <div>
              <Label htmlFor="arr">Arrival</Label>
              <Input id="arr" placeholder="AYT" value={form.arrivalAirport ?? ''} onChange={set('arrivalAirport')} />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Input id="status" placeholder="SKD" value={form.statusCode ?? ''} onChange={set('statusCode')} />
            </div>
            <div className="flex items-end">
              <Button type="submit" variant="secondary" className="w-full justify-center">
                <Search className="h-4 w-4" /> Search
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {isLoading && <Card><TableSkeleton rows={8} cols={6} /></Card>}
      {error && <ErrorBox message={`Failed to load flights: ${(error as Error).message}`} />}

      {legs && (
        <Card>
          {legs.length === 0 ? (
            <EmptyState
              icon={Plane}
              message="No flights match the filters"
              description="Try clearing a filter, or create the first flight of the day."
              action={isAdmin() ? (
                <Link to="/legs/new">
                  <Button variant="secondary"><Plus className="h-4 w-4" /> New Flight</Button>
                </Link>
              ) : undefined}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-slate-700 dark:text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-xs text-slate-500 dark:text-slate-400">
                      <SortHeader label="Flight" k="flight" />
                      <SortHeader label="Date" k="udor" />
                      <SortHeader label="Route" k="route" />
                      <SortHeader label="Scheduled departure" k="sobt" />
                      <SortHeader label="Aircraft" k="aircraft" />
                      <SortHeader label="Status" k="status" />
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((leg) => {
                      const meta = statusMeta(leg.statusCode)
                      return (
                        <tr
                          key={leg.legId}
                          onClick={() => navigate(`/legs/${encodeURIComponent(leg.legId)}`)}
                          className="cursor-pointer border-b border-slate-100 dark:border-slate-700/60 last:border-0 hover:bg-sky-50/60 dark:hover:bg-slate-700/40 transition-colors"
                        >
                          <td className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">
                            {leg.carrier}
                            {leg.flightNumber}
                            <div className="text-xs font-normal text-slate-400 dark:text-slate-500">{leg.legId}</div>
                          </td>
                          <td className="px-5 py-3">{leg.udor ?? '—'}</td>
                          <td className="px-5 py-3 font-medium">
                            {leg.departureAirport} → {leg.arrivalAirport}
                          </td>
                          <td className="px-5 py-3">
                            {leg.scheduledOffBlockTime ? leg.scheduledOffBlockTime.replace('T', ' ') : '—'}
                          </td>
                          <td className="px-5 py-3">{leg.aircraft?.acRegNo ?? '—'}</td>
                          <td className="px-5 py-3">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-700 px-5 py-3 text-sm text-slate-500 dark:text-slate-400">
                <span>
                  {sorted.length} flight{sorted.length === 1 ? '' : 's'}
                  {pageCount > 1 && ` — page ${page + 1} of ${pageCount}`}
                </span>
                {pageCount > 1 && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={page === 0}
                      aria-label="Previous page"
                      className={cn('px-2 py-1')}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                      disabled={page >= pageCount - 1}
                      aria-label="Next page"
                      className={cn('px-2 py-1')}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </Card>
      )}
    </div>
  )
}
