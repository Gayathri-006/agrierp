import { useEffect, useState, type FormEvent } from 'react'
import { api, type Farmer } from '../api'
import { useAuth } from '../auth'
import { go, href } from '../router'
import { ActionCard, Alert, card, Icon, inputStyle, PageTitle, primary, Spinner, type IconName } from '../ui'
import { FarmersTable } from './Farmers'

type Data = { total: number; states: number; crops: number; totalLand: number; thisMonth: number; recent: Farmer[] }

function Stat({ icon, label, value, note }: { icon: IconName; label: string; value: string; note?: string }) {
  return <div className={`${card} flex items-center gap-4 p-5`}>
    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#edf2e8] text-pine"><Icon name={icon}/></span>
    <div className="min-w-0"><p className="text-sm font-semibold text-muted">{label}</p><p className="tabular text-[30px] leading-tight font-bold tracking-[-.03em]">{value}</p>{note && <p className="text-xs text-muted">{note}</p>}</div>
  </div>
}

export default function Dashboard() {
  const { member } = useAuth()
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get<Data>('/dashboard').then(setData).catch(e => setError(e.message)) }, [])

  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = String(new FormData(e.currentTarget).get('q') || '').trim()
    go('/farmers' + (q ? `?q=${encodeURIComponent(q)}` : ''))
  }

  return <div className="space-y-8">
    <PageTitle eyebrow="Member dashboard" title={`Welcome, ${member?.fullName.split(' ')[0]}`}>An overview of the farmers registered in the portal.</PageTitle>
    {error && <Alert>{error}</Alert>}
    {!data && !error ? <Spinner/> : data && <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon="users" label="Total Farmers Registered" value={data.total.toLocaleString()} note={`${data.thisMonth} registered this month`}/>
        <Stat icon="map" label="States Covered" value={String(data.states)}/>
        <Stat icon="sprout" label="Crop Types" value={String(data.crops)}/>
        <Stat icon="land" label="Total Land Holding" value={data.totalLand.toLocaleString(undefined, { maximumFractionDigits: 1 })} note="acres"/>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ActionCard title="View All Farmers" description="Browse every registered farmer." icon="users" to="/farmers" accent/>
        <form onSubmit={search} className={`${card} flex flex-col justify-center gap-2.5 p-4 sm:px-5`}>
          <label htmlFor="q" className="text-lg leading-tight font-bold tracking-[-.025em]">Search Farmers</label>
          <div className="flex gap-2">
            <input id="q" name="q" placeholder="Name, ID, mobile, village…" className={`${inputStyle} !min-h-11`}/>
            <button className={`${primary} shrink-0`} aria-label="Search"><Icon name="search" size={18}/></button>
          </div>
        </form>
        <ActionCard title="Reports" description="State, district and crop-wise records." icon="chart" to="/reports"/>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold tracking-[-.02em]">Recent registrations</h2><a href={href('/farmers')} className="text-sm font-bold text-pine hover:underline">View all</a></div>
        <FarmersTable rows={data.recent} compact/>
      </section>
    </>}
  </div>
}
