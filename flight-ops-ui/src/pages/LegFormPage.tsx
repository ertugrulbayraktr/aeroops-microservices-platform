import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Clock, IdCard, PlaneTakeoff, Plus, Save, Trash2, Users } from 'lucide-react'
import { createLeg, getLeg, updateLeg } from '../api/legs'
import type { CrewMember, FlightLegRequest } from '../api/types'
import { useToast } from '../components/toast'
import { Button, Card, CardBody, CardHeader, CardSkeleton, ErrorBox, Input, Label, Select } from '../components/ui'

const emptyForm: FlightLegRequest = {
  udor: '',
  carrier: '',
  legId: '',
  flightNumber: '',
  departureAirport: '',
  arrivalAirport: '',
  statusCode: 'SKD',
  crew: [],
}

const crewRoles: CrewMember['role'][] = ['CAPTAIN', 'FIRST_OFFICER', 'PURSER', 'CABIN_ATTENDANT']

type FieldErrors = Partial<Record<string, string>>

// Submit aninda calisan basit client-side kontroller; ayni kurallar
// gateway'deki Bean Validation ile de korunuyor (cifte guvence)
function validate(form: FlightLegRequest): FieldErrors {
  const errors: FieldErrors = {}
  if (!form.legId?.trim()) errors.legId = 'Leg ID is required'
  if (!form.udor) errors.udor = 'Flight date is required'
  if (!form.carrier?.trim()) errors.carrier = 'Carrier is required'
  if (!form.flightNumber?.trim()) errors.flightNumber = 'Flight number is required'
  const airport = /^[A-Za-z]{3,4}$/
  if (!form.departureAirport?.trim()) errors.departureAirport = 'Departure airport is required'
  else if (!airport.test(form.departureAirport)) errors.departureAirport = 'Use a 3–4 letter airport code'
  if (!form.arrivalAirport?.trim()) errors.arrivalAirport = 'Arrival airport is required'
  else if (!airport.test(form.arrivalAirport)) errors.arrivalAirport = 'Use a 3–4 letter airport code'
  return errors
}

/**
 * Hem yeni kayıt hem düzenleme bu sayfada: URL'de legId varsa düzenleme
 * modundayız, mevcut veri yüklenip form doldurulur.
 */
export default function LegFormPage() {
  const { legId } = useParams()
  const isEdit = Boolean(legId)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [form, setForm] = useState<FlightLegRequest>(emptyForm)
  const [errors, setErrors] = useState<FieldErrors>({})

  const { data: existing, isLoading } = useQuery({
    queryKey: ['leg', legId],
    queryFn: () => getLeg(legId!),
    enabled: isEdit,
  })

  useEffect(() => {
    if (!existing) return
    setForm({
      udor: existing.udor ?? '',
      carrier: existing.carrier ?? '',
      legId: existing.legId,
      flightNumber: existing.flightNumber ?? '',
      departureAirport: existing.departureAirport ?? '',
      arrivalAirport: existing.arrivalAirport ?? '',
      suffix: existing.suffix,
      serviceType: existing.serviceType,
      statusCode: existing.statusCode,
      scheduledOffBlockTime: existing.scheduledOffBlockTime,
      scheduledTakeOffTime: existing.scheduledTakeOffTime,
      scheduledLandingTime: existing.scheduledLandingTime,
      estimatedTakeOffTime: existing.estimatedTakeOffTime,
      estimatedLandingTime: existing.estimatedLandingTime,
      actualTakeOffTime: existing.actualTakeOffTime,
      actualLandingTime: existing.actualLandingTime,
      estimatedDelayDuration: existing.estimatedDelayDuration,
      actualDelayDuration: existing.actualDelayDuration,
      departureGate: existing.departureGate,
      arrivalGate: existing.arrivalGate,
      depStand: existing.depStand,
      arrStand: existing.arrStand,
      changeReason: existing.changeReason,
      acRegNo: existing.aircraft?.acRegNo,
      aircraftType: existing.aircraft?.aircraftType,
      aircraftSubtype: existing.aircraft?.aircraftSubtype,
      crew: existing.crew,
    })
  }, [existing])

  const saveMutation = useMutation({
    mutationFn: (payload: FlightLegRequest) =>
      isEdit ? updateLeg(legId!, payload) : createLeg(payload),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['legs'] })
      queryClient.invalidateQueries({ queryKey: ['leg', saved.legId] })
      toast.success(isEdit ? `Flight ${saved.legId} updated.` : `Flight ${saved.legId} created.`)
      navigate(`/legs/${encodeURIComponent(saved.legId)}`)
    },
    onError: (err) => toast.error(`Save failed: ${(err as Error).message}`),
  })

  const set = (key: keyof FlightLegRequest) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value || null }))
      // alan duzeltilirken eski hata mesaji hemen kaybolsun
      setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev))
    }

  const setCrew = (index: number, key: keyof CrewMember, value: string) =>
    setForm((f) => ({
      ...f,
      crew: f.crew?.map((m, i) => (i === index ? { ...m, [key]: value || null } : m)),
    }))

  const addCrew = () =>
    setForm((f) => ({
      ...f,
      crew: [...(f.crew ?? []), { staffNumber: '', firstName: '', lastName: '', role: 'CABIN_ATTENDANT' }],
    }))

  const removeCrew = (index: number) =>
    setForm((f) => ({ ...f, crew: f.crew?.filter((_, i) => i !== index) }))

  if (isEdit && isLoading) {
    return (
      <div className="space-y-5">
        <CardSkeleton lines={4} />
        <CardSkeleton lines={4} />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link to={isEdit ? `/legs/${encodeURIComponent(legId!)}` : '/legs'}>
          <Button variant="ghost" aria-label="Back"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {isEdit ? `Edit Flight — ${legId}` : 'New Flight'}
        </h1>
      </div>

      {saveMutation.error && (
        <ErrorBox message={`Save failed: ${(saveMutation.error as Error).message}`} />
      )}

      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          const fieldErrors = validate(form)
          setErrors(fieldErrors)
          if (Object.values(fieldErrors).some(Boolean)) {
            toast.error('Please fix the highlighted fields.')
            return
          }
          saveMutation.mutate(form)
        }}
      >
        <Card>
          <CardHeader title="Identity" subtitle="Required fields (validated by Bean Validation in the gateway)" icon={IdCard} />
          <CardBody className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="legId">Leg ID *</Label>
              <Input id="legId" value={form.legId} onChange={set('legId')} disabled={isEdit} placeholder="TK1923-20260611-IST-AYT" error={errors.legId} />
            </div>
            <div>
              <Label htmlFor="udor">Flight date (UDOR) *</Label>
              <Input id="udor" type="date" value={form.udor} onChange={set('udor')} error={errors.udor} />
            </div>
            <div>
              <Label htmlFor="carrier">Carrier *</Label>
              <Input id="carrier" value={form.carrier} onChange={set('carrier')} placeholder="TK" error={errors.carrier} />
            </div>
            <div>
              <Label htmlFor="flightNumber">Flight number *</Label>
              <Input id="flightNumber" value={form.flightNumber} onChange={set('flightNumber')} placeholder="1923" error={errors.flightNumber} />
            </div>
            <div>
              <Label htmlFor="dep">Departure airport *</Label>
              <Input id="dep" value={form.departureAirport} onChange={set('departureAirport')} placeholder="IST" error={errors.departureAirport} />
            </div>
            <div>
              <Label htmlFor="arr">Arrival airport *</Label>
              <Input id="arr" value={form.arrivalAirport} onChange={set('arrivalAirport')} placeholder="AYT" error={errors.arrivalAirport} />
            </div>
            <div>
              <Label htmlFor="statusCode">Status code</Label>
              <Input id="statusCode" value={form.statusCode ?? ''} onChange={set('statusCode')} placeholder="SKD / DEP / ARR / DLY / CNL" />
            </div>
            <div>
              <Label htmlFor="changeReason">Change reason</Label>
              <Input id="changeReason" value={form.changeReason ?? ''} onChange={set('changeReason')} placeholder="Visible in the audit trail" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Times" icon={Clock} />
          <CardBody className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="sobt">Scheduled off-block</Label>
              {/* datetime-local input saniye kabul etmez; backend "T08:45:00" dondurur, 16 karaktere kirp */}
              <Input id="sobt" type="datetime-local" value={form.scheduledOffBlockTime?.slice(0, 16) ?? ''} onChange={set('scheduledOffBlockTime')} />
            </div>
            <div>
              <Label htmlFor="stot">Scheduled take-off</Label>
              <Input id="stot" type="datetime-local" value={form.scheduledTakeOffTime?.slice(0, 16) ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, scheduledTakeOffTime: e.target.value ? `${e.target.value}:00+03:00` : null }))} />
            </div>
            <div>
              <Label htmlFor="slt">Scheduled landing</Label>
              <Input id="slt" type="datetime-local" value={form.scheduledLandingTime?.slice(0, 16) ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, scheduledLandingTime: e.target.value ? `${e.target.value}:00+03:00` : null }))} />
            </div>
            <div>
              <Label htmlFor="estDelay">Estimated delay (min)</Label>
              <Input id="estDelay" type="number" value={form.estimatedDelayDuration ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, estimatedDelayDuration: e.target.value ? Number(e.target.value) : null }))} />
            </div>
            <div>
              <Label htmlFor="depGate">Departure gate</Label>
              <Input id="depGate" value={form.departureGate ?? ''} onChange={set('departureGate')} placeholder="A12" />
            </div>
            <div>
              <Label htmlFor="arrGate">Arrival gate</Label>
              <Input id="arrGate" value={form.arrivalGate ?? ''} onChange={set('arrivalGate')} placeholder="B3" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Aircraft"
            subtitle="If the registration already exists, the flight links to that aircraft (find-or-create)"
            icon={PlaneTakeoff}
          />
          <CardBody className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="acRegNo">Registration (acRegNo)</Label>
              <Input id="acRegNo" value={form.acRegNo ?? ''} onChange={set('acRegNo')} placeholder="TC-JRE" />
            </div>
            <div>
              <Label htmlFor="acType">Type</Label>
              <Input id="acType" value={form.aircraftType ?? ''} onChange={set('aircraftType')} placeholder="A321" />
            </div>
            <div>
              <Label htmlFor="acSubtype">Subtype</Label>
              <Input id="acSubtype" value={form.aircraftSubtype ?? ''} onChange={set('aircraftSubtype')} placeholder="A321-231" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Crew"
            icon={Users}
            actions={<Button type="button" variant="secondary" onClick={addCrew}><Plus className="h-4 w-4" /> Add</Button>}
          />
          <CardBody className="space-y-3">
            {(form.crew ?? []).length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400">No crew members added yet.</p>
            )}
            {form.crew?.map((member, index) => (
              <div key={index} className="grid grid-cols-2 gap-3 md:grid-cols-5">
                <Input placeholder="Staff no *" value={member.staffNumber} onChange={(e) => setCrew(index, 'staffNumber', e.target.value)} />
                <Input placeholder="First name" value={member.firstName ?? ''} onChange={(e) => setCrew(index, 'firstName', e.target.value)} />
                <Input placeholder="Last name" value={member.lastName ?? ''} onChange={(e) => setCrew(index, 'lastName', e.target.value)} />
                <Select value={member.role ?? ''} onChange={(e) => setCrew(index, 'role', e.target.value)}>
                  {crewRoles.map((role) => (
                    <option key={role} value={role!}>{role}</option>
                  ))}
                </Select>
                <Button type="button" variant="ghost" onClick={() => removeCrew(index)} aria-label="Remove crew member" className="justify-center text-red-600 dark:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardBody>
        </Card>

        <div className="flex justify-end gap-2">
          <Link to={isEdit ? `/legs/${encodeURIComponent(legId!)}` : '/legs'}>
            <Button type="button" variant="secondary">Cancel</Button>
          </Link>
          <Button type="submit" disabled={saveMutation.isPending}>
            <Save className="h-4 w-4" />
            {saveMutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  )
}
