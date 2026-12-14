import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api, ApiError, type Option } from '../api'
import { useAuth } from '../auth'
import { go, href } from '../router'
import { ActionCard, Alert, card, Combobox, Eyebrow, Field, Icon, inputStyle, primary, secondary, SelectBox } from '../ui'

const Back = ({ to, children }: { to: string; children: ReactNode }) =>
  <a href={href(to)} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-pine hover:underline"><Icon name="back" size={18}/>{children}</a>

/* ───────────── Step 1: choose Farmer or Member ───────────── */
export function RegisterChoice() {
  return <section className="m-auto w-full max-w-[520px]">
    <Back to="/">Back to home</Back>
    <div><Eyebrow>Account access</Eyebrow></div>
    <h1 className="mt-5 font-display text-[clamp(38px,4.1vw,60px)] leading-[1.05] font-medium tracking-[-.045em] text-pine">Register to Harvest Portal</h1>
    <p className="mt-3 max-w-[460px] text-base leading-relaxed text-muted">Choose whether to register as a farmer or a member.</p>
    <div className="mt-7 grid gap-3">
      <ActionCard title="Register as Farmer" description="Add a farmer's details and get a Farmer ID." icon="sprout" to="/register/farmer" accent/>
      <ActionCard title="Register as Member" description="Create a member account to view farmer records." icon="member" to="/register/member"/>
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">Already have a member account?<a className="inline-flex min-h-11 items-center rounded-md font-bold text-pine hover:underline" href={href('/login')}>Login</a></div>
  </section>
}

/* ───────────── Farmer registration form ───────────── */
type Loc = { name: string; code?: string }
const blank: Loc = { name: '' }

export function FarmerRegister() {
  const [country, setCountry] = useState<Loc>(blank)
  const [state, setState] = useState<Loc>(blank)
  const [district, setDistrict] = useState('')
  const [countries, setCountries] = useState<Option[]>([])
  const [states, setStates] = useState<Option[]>([])
  const [districts, setDistricts] = useState<Option[]>([])
  const [loading, setLoading] = useState({ states: false, districts: false })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Countries load once. States load when a country from the list is chosen; districts when a state is chosen.
  useEffect(() => { api.get<Option[]>('/locations/countries').then(setCountries).catch(() => {}) }, [])
  useEffect(() => {
    setStates([]); setDistricts([])
    if (!country.code) return
    let live = true
    setLoading(l => ({ ...l, states: true }))
    api.get<Option[]>(`/locations/states?country=${country.code}`).then(r => live && setStates(r)).catch(() => {}).finally(() => live && setLoading(l => ({ ...l, states: false })))
    return () => { live = false }
  }, [country.code])
  useEffect(() => {
    setDistricts([])
    if (!country.code || !state.code) return
    let live = true
    setLoading(l => ({ ...l, districts: true }))
    api.get<string[]>(`/locations/districts?country=${country.code}&state=${state.code}`).then(r => live && setDistricts(r.map(name => ({ name })))).catch(() => {}).finally(() => live && setLoading(l => ({ ...l, districts: false })))
    return () => { live = false }
  }, [country.code, state.code])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const text = (k: string) => String(f.get(k) ?? '')
    setBusy(true); setError('')
    try {
      const { farmerId } = await api.post<{ farmerId: string }>('/farmers', {
        fullName: text('fullName'), mobile: text('mobile'), email: text('email'), dateOfBirth: text('dateOfBirth'), gender: text('gender'),
        country: country.name, state: state.name, district, city: text('city'), taluk: text('taluk'), village: text('village'),
        address: text('address'), landHolding: text('landHolding'), primaryCrop: text('primaryCrop'),
      })
      go('/success/' + farmerId)
    } catch (err) { setError(err instanceof ApiError ? err.message : 'Something went wrong.'); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }) }
    finally { setBusy(false) }
  }

  const today = new Date().toISOString().slice(0, 10)
  const group = 'min-w-0 rounded-2xl border border-line bg-[#fffefa] p-4 sm:p-6'
  const legend = 'px-2 text-base font-bold text-pine'
  const grid = 'grid gap-x-5 gap-y-4 md:grid-cols-2'
  const text = (id: string, label: string, ph: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    <Field label={label} htmlFor={id}><input id={id} name={id} required placeholder={ph} className={inputStyle} {...extra}/></Field>

  return <section className="mx-auto w-full max-w-[920px]">
    <Back to="/register">Back to role selection</Back>
    <div><Eyebrow>Farmer access</Eyebrow></div>
    <h1 className="mt-5 font-display text-[clamp(38px,4.1vw,60px)] leading-[1.05] font-medium tracking-[-.045em] text-pine">Farmer Registration</h1>
    <p className="mt-3 max-w-[560px] text-base leading-relaxed text-muted">Enter the personal, location and farm details to complete the form. A unique Farmer ID is created when you submit.</p>

    <form onSubmit={submit} className="mt-7 space-y-4">
      <fieldset className={group}><legend className={legend}>Personal information</legend><div className={grid}>
        {text('fullName', 'Full Name', 'Enter your full name', { autoComplete: 'name' })}
        {text('mobile', 'Mobile Number', 'Enter your mobile number', { type: 'tel', autoComplete: 'tel', pattern: '\\+?[0-9][0-9\\s\\-]{6,17}', title: 'Digits only, 7 to 15 numbers. A leading + is allowed.' })}
        {text('email', 'Email', 'you@example.com', { type: 'email', autoComplete: 'email' })}
        {text('dateOfBirth', 'Date of Birth', '', { type: 'date', max: today })}
        <Field label="Gender" htmlFor="gender"><SelectBox id="gender" name="gender" required defaultValue="" placeholder="Select gender" items={['Female', 'Male', 'Other', 'Prefer not to say']}/></Field>
      </div></fieldset>

      <fieldset className={group}><legend className={legend}>Location &amp; address</legend><div className={grid}>
        <Field label="Country" htmlFor="country"><Combobox id="country" value={country.name} options={countries} placeholder="Search or type a country" onChange={(name, code) => { setCountry({ name, code }); setState(blank); setDistrict('') }}/></Field>
        <Field label="State" htmlFor="state" hint={country.name && !loading.states && states.length === 0 ? 'No state list for this country. Type the state name.' : undefined}>
          <Combobox id="state" value={state.name} options={states} loading={loading.states} disabled={!country.name} placeholder={country.name ? 'Search or type a state' : 'Select a country first'} onChange={(name, code) => { setState({ name, code }); setDistrict('') }}/></Field>
        <Field label="District" htmlFor="district" hint={state.name && !loading.districts && districts.length === 0 ? 'No district list available. Type the district name.' : undefined}>
          <Combobox id="district" value={district} options={districts} loading={loading.districts} disabled={!state.name} placeholder={state.name ? 'Search or type a district' : 'Select a state first'} onChange={name => setDistrict(name)}/></Field>
        {text('city', 'City', 'Enter your city', { autoComplete: 'address-level2' })}
        {text('taluk', 'Taluk', 'Enter your taluk')}
        {text('village', 'Village', 'Enter your village')}
        <Field label="Address" htmlFor="address" full><textarea id="address" name="address" required rows={3} placeholder="Enter your street address" autoComplete="street-address" className={`${inputStyle} resize-y`}/></Field>
      </div></fieldset>

      <fieldset className={group}><legend className={legend}>Farm details</legend><div className={grid}>
        {text('landHolding', 'Land Holding (acres)', 'e.g. 2.5', { type: 'number', min: 0, step: 'any' })}
        {text('primaryCrop', 'Primary Crop', 'e.g. Rice')}
      </div></fieldset>

      {error && <Alert>{error}</Alert>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className={primary}>{busy ? 'Submitting…' : 'Submit registration'} <Icon name="arrow" size={17}/></button>
        <a href={href('/')} className={secondary}>Cancel</a>
      </div>
    </form>
  </section>
}

/* ───────────── Success page ───────────── */
export function FarmerSuccess({ id }: { id: string }) {
  return <section className="m-auto w-full max-w-[600px] text-center">
    <span className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-pine text-white"><Icon name="check" size={32}/></span>
    <h1 className="font-display text-[clamp(34px,3.6vw,50px)] leading-[1.05] font-medium tracking-[-.045em] text-pine">Registration successful</h1>
    <p className="mx-auto mt-3 max-w-[440px] text-base leading-relaxed text-muted">The farmer has been registered. Please note down the Farmer ID below.</p>
    <div className="mt-7 rounded-2xl border border-[#d9e3d1] bg-[#eef3e8] px-6 py-7">
      <p className="text-sm font-semibold text-muted">Your Farmer ID</p>
      <p className="tabular mt-2 text-[clamp(36px,4vw,52px)] leading-none font-bold tracking-[.04em] text-pine" aria-label={`Farmer ID ${id}`}>{id}</p>
    </div>
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <a href={href('/register/farmer')} className={primary}>Register another farmer <Icon name="arrow" size={17}/></a>
      <a href={href('/')} className={secondary}>Back to home</a>
    </div>
  </section>
}

/* ───────────── Member registration ───────────── */
export function MemberRegister() {
  const { register } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (f.get('password') !== f.get('confirm')) { setError('Passwords do not match.'); return }
    setBusy(true); setError('')
    try { await register(String(f.get('fullName')), String(f.get('email')), String(f.get('password'))); go('/dashboard') }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  return <section className="m-auto w-full max-w-[520px]">
    <Back to="/register">Back to role selection</Back>
    <div><Eyebrow icon="member">Member access</Eyebrow></div>
    <h1 className="mt-5 font-display text-[clamp(38px,4.1vw,60px)] leading-[1.05] font-medium tracking-[-.045em] text-pine">Member Registration</h1>
    <p className="mt-3 max-w-[460px] text-base leading-relaxed text-muted">Enter your details and choose a password.</p>
    <form onSubmit={submit} className="mt-7">
      <div className={`${card} grid gap-4 p-4 sm:p-5`}>
        <Field label="Full Name" htmlFor="fullName"><input id="fullName" name="fullName" required autoComplete="name" placeholder="Enter your full name" className={inputStyle}/></Field>
        <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputStyle}/></Field>
        <Field label="Password" htmlFor="password" hint="Use at least 8 characters."><input id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" placeholder="Enter your password" className={inputStyle}/></Field>
        <Field label="Confirm Password" htmlFor="confirm"><input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" placeholder="Re-enter your password" className={inputStyle}/></Field>
        {error && <Alert>{error}</Alert>}
      </div>
      <button type="submit" disabled={busy} className={`${primary} mt-5`}>{busy ? 'Creating account…' : 'Create member account'} <Icon name="arrow" size={17}/></button>
    </form>
    <div className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">Already have an account?<a className="inline-flex min-h-11 items-center rounded-md font-bold text-pine hover:underline" href={href('/login')}>Login</a></div>
  </section>
}
