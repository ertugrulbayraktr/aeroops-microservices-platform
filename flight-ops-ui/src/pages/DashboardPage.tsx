import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Bar, BarChart, XAxis, YAxis } from 'recharts'
import { Plane, PlaneTakeoff, Clock3, Ban, ChartPie, Route } from 'lucide-react'
import { searchLegs } from '../api/legs'
import type { FlightLeg } from '../api/types'
import { statusMeta } from '../lib/status'
import { Card, CardBody, CardHeader, CardSkeleton, ErrorBox, Input, Label, Skeleton } from '../components/ui'

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function StatCard({ icon: Icon, label, value, accent }: {
  icon: typeof Plane
  label: string
  value: number
  accent: string
}) {
  return (
    <Card>
      <CardBody className="flex items-center gap-4">
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg shadow-sm ${accent}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        </div>
      </CardBody>
    </Card>
  )
}

export default function DashboardPage() {
  const [date, setDate] = useState(today())

  const { data: legs, isLoading, error } = useQuery({
    queryKey: ['legs', { udor: date }],
    queryFn: () => searchLegs({ udor: date }),
  })

  const stats = legs
    ? {
        total: legs.length,
        departed: legs.filter((l) => l.statusCode === 'DEP' || l.statusCode === 'ARR').length,
        delayed: legs.filter((l) => l.statusCode === 'DLY' || (l.actualDelayDuration ?? 0) > 0).length,
        cancelled: legs.filter((l) => l.statusCode === 'CNL').length,
      }
    : null

  const statusData = legs
    ? Object.entries(
        legs.reduce<Record<string, number>>((acc, leg) => {
          const key = leg.statusCode ?? 'N/A'
          acc[key] = (acc[key] ?? 0) + 1
          return acc
        }, {}),
      ).map(([code, value]) => ({ code, name: statusMeta(code).label, value }))
    : []

  const routeData = legs
    ? Object.entries(
        legs.reduce<Record<string, number>>((acc, leg: FlightLeg) => {
          const route = `${leg.departureAirport}→${leg.arrivalAirport}`
          acc[route] = (acc[route] ?? 0) + 1
          return acc
        }, {}),
      )
        .map(([route, count]) => ({ route, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
    : []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Daily operations overview</p>
        </div>
        <div className="w-44">
          <Label htmlFor="dash-date">Date</Label>
          <Input id="dash-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      {isLoading && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardBody className="flex items-center gap-4">
                  <Skeleton className="h-11 w-11 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-6 w-12" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <CardSkeleton lines={6} />
            <CardSkeleton lines={6} />
          </div>
        </>
      )}
      {error && <ErrorBox message={`Failed to load data: ${(error as Error).message}`} />}

      {stats && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard icon={Plane} label="Total flights" value={stats.total} accent="bg-slate-700" />
            <StatCard icon={PlaneTakeoff} label="Departed / completed" value={stats.departed} accent="bg-sky-600" />
            <StatCard icon={Clock3} label="Delayed" value={stats.delayed} accent="bg-amber-500" />
            <StatCard icon={Ban} label="Cancelled" value={stats.cancelled} accent="bg-red-600" />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader title="Status Distribution" icon={ChartPie} />
              <CardBody className="h-72">
                {statusData.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">No flights on this date.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} label>
                        {statusData.map((entry) => (
                          <Cell key={entry.code} fill={statusMeta(entry.code).chartColor} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Busiest Routes" icon={Route} />
              <CardBody className="h-72">
                {routeData.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">No flights on this date.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={routeData} layout="vertical" margin={{ left: 30 }}>
                      <XAxis type="number" allowDecimals={false} stroke="#94a3b8" />
                      <YAxis type="category" dataKey="route" width={90} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0284c7" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardBody>
            </Card>
          </div>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            See the <Link to="/legs" className="font-medium text-sky-600 dark:text-sky-400 hover:underline">flight list</Link> for details.
          </p>
        </>
      )}
    </div>
  )
}
