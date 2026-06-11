import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, ChevronRight, MailWarning, RefreshCw } from 'lucide-react'
import { listRawMessages, type RawMessage, type RawMessageStatus } from '../api/messages'
import { Badge, Button, Card, EmptyState, ErrorBox, TableSkeleton, cn } from '../components/ui'

const statusTones = {
  RECEIVED: 'blue',
  PROCESSED: 'green',
  FAILED: 'red',
} as const

const statusLabels: Record<RawMessageStatus, string> = {
  RECEIVED: 'Received',
  PROCESSED: 'Processed',
  FAILED: 'Failed',
}

const filterTabs: { value: RawMessageStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'RECEIVED', label: 'Received' },
  { value: 'PROCESSED', label: 'Processed' },
  { value: 'FAILED', label: 'Failed' },
]

function prettyJson(payload: string): string {
  try {
    return JSON.stringify(JSON.parse(payload), null, 2)
  } catch {
    return payload
  }
}

function MessageRow({ message }: { message: RawMessage }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <tr
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer border-b border-slate-100 dark:border-slate-700/60 last:border-0 hover:bg-sky-50/60 dark:hover:bg-slate-700/40"
      >
        <td className="px-5 py-3 text-slate-400">
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </td>
        <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">{message.legId ?? '—'}</td>
        <td className="px-5 py-3">
          <Badge tone={statusTones[message.status] ?? 'gray'}>
            {statusLabels[message.status] ?? message.status}
          </Badge>
        </td>
        <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
          {new Date(message.receivedAt).toLocaleString('en-GB')}
        </td>
        <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
          {message.processedAt ? new Date(message.processedAt).toLocaleString('en-GB') : '—'}
        </td>
        <td className="px-5 py-3 max-w-xs truncate text-red-600 dark:text-red-400">{message.error ?? ''}</td>
      </tr>
      {open && (
        <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-700/60 dark:bg-slate-900/40">
          <td colSpan={6} className="px-5 py-3">
            <pre className="max-h-72 overflow-auto rounded-lg bg-slate-900 p-4 text-xs leading-relaxed text-emerald-300">
              {prettyJson(message.payload)}
            </pre>
          </td>
        </tr>
      )}
    </>
  )
}

/**
 * Staging katmaninin penceresi: Kafka'dan gelen her ham mesaj ve isleme
 * durumu (RECEIVED/PROCESSED/FAILED) burada gorunur.
 */
export default function MessagesPage() {
  const [statusFilter, setStatusFilter] = useState<RawMessageStatus | ''>('')

  const { data: messages, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['raw-messages', statusFilter],
    queryFn: () => listRawMessages(statusFilter),
    refetchInterval: 10_000, // canli akis hissi: 10 sn'de bir yenile
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Kafka Messages</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Raw messages in the MongoDB staging layer — auto-refreshes every 10 seconds
          </p>
        </div>
        <Button variant="secondary" onClick={() => refetch()}>
          <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} /> Refresh
        </Button>
      </div>

      <div className="flex gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1 w-fit">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              'rounded-md px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer',
              statusFilter === tab.value
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-600 dark:text-slate-100'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading && <Card><TableSkeleton rows={6} cols={6} /></Card>}
      {error && (
        <ErrorBox
          message={`Failed to load messages: ${(error as Error).message}. Make sure the Camel module (8082) is running.`}
        />
      )}

      {messages && (
        <Card>
          {messages.length === 0 ? (
            <EmptyState
              icon={MailWarning}
              message="No messages match this filter"
              description="Messages will appear here once produced to the Kafka flight-legs topic."
            />
          ) : (
            <table className="w-full text-sm text-slate-700 dark:text-slate-300">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <th className="w-10 px-5 py-3"></th>
                  <th className="px-5 py-3">Leg ID</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Received</th>
                  <th className="px-5 py-3">Processed</th>
                  <th className="px-5 py-3">Error</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((message) => (
                  <MessageRow key={message.id} message={message} />
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}
    </div>
  )
}
