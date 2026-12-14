import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api, type Farmer } from '../api'
import { go, href } from '../router'
import { Alert, card, Icon, inputStyle, PageTitle, primary, secondary, Spinner } from '../ui'

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

export const th = 'whitespace-nowrap bg-[#eef2e7] px-4 py-3 text-left text-xs font-bold tracking-wide text-pine uppercase'
export const td = 'px-4 py-3 text-sm'

/** Reusable farmer table. Clicking a row opens the farmer's detail page. */
export function FarmersTable({ rows, compact }: { rows: Farmer[]; compact?: boolean }) {
  if (rows.length === 0) return <div className={`${card} px-6 py-14 text-center text-muted`}>No farmers found.</div>
  return <div className={`${card} overflow-x-auto`}>
    <table className="w-full min-w-[860px] border-collapse">
      <thead><tr>
        <th className={th}>Farmer ID</th><th className={th}>Name</th><th className={th}>Mobile</th><th className={th}>Village</th>
        <th className={th}>District</th><th className={th}>State</th><th className={th}>Primary Crop</th>
        <th className={`${th} text-right`}>Land (acres)</th>{!compact && <th className={th}>Registered</th>}<th className={th}><span className="sr-only">Actions</span></th>
      </tr></thead>
      <tbody>{rows.map(f => <tr key={f.farmerId} onClick={() => go('/farmers/' + f.farmerId)} className="cursor-pointer border-t border-line transition-colors hover:bg-[#f6f8f1]">
        <td className={`${td} tabular font-bold text-pine`}>{f.farmerId}</td>
        <td className={`${td} font-semibold`}>{f.fullName}</td>
        <td className={`${td} tabular`}>{f.mobile}</td>
        <td className={td}>{f.village}</td><td className={td}>{f.district}</td><td className={td}>{f.state}</td><td className={td}>{f.primaryCrop}</td>
        <td className={`${td} tabular text-right`}>{f.landHolding}</td>
        {!compact && <td className={`${td} whitespace-nowrap text-muted`}>{fmtDate(f.registeredAt)}</td>}
        <td className={td}><a href={href('/farmers/' + f.farmerId)} onClick={e => e.stopPropagation()} className="font-bold whitespace-nowrap text-pine hover:underline">View</a></td>
      </tr>)}</tbody>
    </table>
  </div>
}

/* ───────────── View all + search ───────────── */
export function Farmers({ query }: { query: URLSearchParams }) {
  const q = query.get('q') || ''
  const page = Math.max(parseInt(query.get('page') || '1') || 1, 1)
  const [data, setData] = useState<{ rows: Farmer[]; total: number; pages: number } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [input, setInput] = useState(q)
  useEffect(() => setInput(q), [q])

  useEffect(() => {
    let live = true
    setData(null); setError('')
    api.get<NonNullable<typeof data>>(`/farmers?page=${page}&limit=10${q ? `&q=${encodeURIComponent(q)}` : ''}`)
      .then(r => live && setData(r)).catch(e => live && setError(e.message))
    return () => { live = false }
  }, [q, page])

  const to = (p: number, search = q) => '/farmers?' + new URLSearchParams({ ...(search ? { q: search } : {}), ...(p > 1 ? { page: String(p) } : {}) }).toString()
  const onSearch = (e: FormEvent) => { e.preventDefault(); go(to(1, input.trim())) }
  async function exportAll() {
    setBusy(true)
    try { await api.download('/reports/export/farmers', 'farmers.csv') } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }

  return <div className="space-y-6">
    <PageTitle eyebrow="Farmer records" title="All Farmers" actions={<button onClick={exportAll} disabled={busy} className={secondary}><Icon name="download" size={18}/>Export CSV</button>}>
      {data ? `${data.total.toLocaleString()} ${data.total === 1 ? 'farmer' : 'farmers'}${q ? ` matching “${q}”` : ' registered'}.` : 'Search and open any registered farmer.'}
    </PageTitle>

    <form onSubmit={onSearch} className="flex max-w-[640px] gap-3" role="search">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-pine"><Icon name="search" size={18}/></span>
        <input value={input} onChange={e => setInput(e.target.value)} aria-label="Search farmers" placeholder="Search by name, Farmer ID, mobile, village, district, crop…" className={`${inputStyle} pl-11`}/>
      </div>
      <button className={primary}>Search</button>
      {q && <a href={href('/farmers')} className={secondary}>Clear</a>}
    </form>

    {error && <Alert>{error}</Alert>}
    {!data && !error ? <Spinner/> : data && <>
      <FarmersTable rows={data.rows}/>
      {data.pages > 1 && <nav className="flex items-center justify-between text-sm" aria-label="Pagination">
        <span className="text-muted">Page {page} of {data.pages}</span>
        <div className="flex gap-3">
          {page > 1 ? <a href={href(to(page - 1))} className={secondary}>Previous</a> : <span className={`${secondary} opacity-50`}>Previous</span>}
          {page < data.pages ? <a href={href(to(page + 1))} className={secondary}>Next</a> : <span className={`${secondary} opacity-50`}>Next</span>}
        </div>
      </nav>}
    </>}
  </div>
}

/* ───────────── Individual farmer ───────────── */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return <section className={`${card} p-5 sm:p-6`}>
    <h2 className="mb-4 text-base font-bold text-pine">{title}</h2>
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{children}</dl>
  </section>
}
const Item = ({ label, value, full }: { label: string; value: ReactNode; full?: boolean }) =>
  <div className={full ? 'sm:col-span-2' : ''}><dt className="text-xs font-bold tracking-wide text-muted uppercase">{label}</dt><dd className="mt-1 text-[15px] font-medium break-words">{value || '—'}</dd></div>

export function FarmerDetail({ id }: { id: string }) {
  const [f, setF] = useState<Farmer | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get<Farmer>('/farmers/' + encodeURIComponent(id)).then(setF).catch(e => setError(e.message)) }, [id])

  return <div className="mx-auto w-full max-w-[1000px] space-y-6">
    <a href={href('/farmers')} className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-pine hover:underline"><Icon name="back" size={18}/>Back to all farmers</a>
    {error && <Alert>{error}</Alert>}
    {!f && !error && <Spinner/>}
    {f && <>
      <div className={`${card} flex flex-wrap items-center gap-5 border-[#d9e3d1] !bg-[#eef3e8] p-6`}>
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-pine text-white"><Icon name="sprout" size={32}/></span>
        <div className="min-w-0 flex-1">
          <p className="tabular text-sm font-bold tracking-wider text-pine">{f.farmerId}</p>
          <h1 className="font-display text-[clamp(30px,3vw,42px)] leading-tight font-medium tracking-[-.04em]">{f.fullName}</h1>
          <p className="text-sm text-muted">Registered on {fmtDate(f.registeredAt)}</p>
        </div>
        <div className="text-right"><p className="text-xs font-bold tracking-wide text-muted uppercase">Primary crop</p><p className="text-lg font-bold text-pine">{f.primaryCrop}</p></div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Group title="Personal information">
          <Item label="Full name" value={f.fullName}/><Item label="Gender" value={f.gender}/>
          <Item label="Mobile number" value={f.mobile}/><Item label="Date of birth" value={fmtDate(f.dateOfBirth + 'T00:00:00')}/>
          <Item label="Email" value={f.email} full/>
        </Group>
        <Group title="Farm details">
          <Item label="Land holding" value={`${f.landHolding} acres`}/><Item label="Primary crop" value={f.primaryCrop}/>
        </Group>
      </div>
      <Group title="Location & address">
        <Item label="Country" value={f.country}/><Item label="State" value={f.state}/>
        <Item label="District" value={f.district}/><Item label="City" value={f.city}/>
        <Item label="Taluk" value={f.taluk}/><Item label="Village" value={f.village}/>
        <Item label="Address" value={f.address} full/>
      </Group>
    </>}
  </div>
}
