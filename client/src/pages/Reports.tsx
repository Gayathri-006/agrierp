import { useEffect, useState } from 'react'
import { api, type Group } from '../api'
import { Alert, card, Icon, PageTitle, secondary, Spinner } from '../ui'
import { td, th } from './Farmers'

type Data = { total: number; byState: Group[]; byDistrict: Group[]; byCrop: Group[] }

/** Simple horizontal bar chart (top 8). */
function Bars({ rows, total }: { rows: Group[]; total: number }) {
  const top = rows.slice(0, 8)
  const max = Math.max(...top.map(r => r.count), 1)
  return <ul className="space-y-3" aria-label="Chart">
    {top.map(r => <li key={r.name + (r.state ?? '')} className="grid grid-cols-[minmax(90px,150px)_1fr_auto] items-center gap-3 text-sm">
      <span className="truncate font-medium" title={r.name}>{r.name}</span>
      <span className="h-5 rounded-md bg-[#eef2e7]"><span className="block h-full rounded-md bg-pine" style={{ width: `${Math.max((r.count / max) * 100, 2)}%` }}/></span>
      <span className="tabular w-16 text-right font-bold">{r.count}<span className="ml-1 text-xs font-medium text-muted">{Math.round(r.count / total * 100)}%</span></span>
    </li>)}
    {rows.length > top.length && <li className="text-xs text-muted">Showing top {top.length} of {rows.length}. See the table for all.</li>}
  </ul>
}

function Report({ title, label, rows, total, type, showState }: { title: string; label: string; rows: Group[]; total: number; type: string; showState?: boolean }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function exportCsv() {
    setBusy(true); setError('')
    try { await api.download(`/reports/export/${type}`, `${type}-report.csv`) } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  return <section className={`${card} p-5 sm:p-6`}>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold tracking-[-.02em]">{title}</h2>
      <button onClick={exportCsv} disabled={busy} className={`${secondary} !min-h-10 !px-4`}><Icon name="download" size={17}/>Export CSV</button>
    </div>
    {error && <div className="mb-4"><Alert>{error}</Alert></div>}
    {rows.length === 0 ? <p className="py-8 text-center text-muted">No data yet.</p> : <div className="grid items-start gap-8 xl:grid-cols-2">
      <Bars rows={rows} total={total}/>
      <div className="max-h-[340px] overflow-auto rounded-xl border border-line">
        <table className="w-full border-collapse">
          <thead className="sticky top-0"><tr><th className={th}>{label}</th>{showState && <th className={th}>State</th>}<th className={`${th} text-right`}>Farmers</th></tr></thead>
          <tbody>{rows.map(r => <tr key={r.name + (r.state ?? '')} className="border-t border-line"><td className={`${td} font-medium`}>{r.name}</td>{showState && <td className={td}>{r.state}</td>}<td className={`${td} tabular text-right font-bold`}>{r.count}</td></tr>)}</tbody>
        </table>
      </div>
    </div>}
  </section>
}

export default function Reports() {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { api.get<Data>('/reports').then(setData).catch(e => setError(e.message)) }, [])

  return <div className="space-y-6">
    <PageTitle eyebrow="Reports" title="Farmer Reports" actions={
      <button disabled={busy} className={secondary} onClick={async () => { setBusy(true); try { await api.download('/reports/export/farmers', 'farmers.csv') } catch (e) { setError((e as Error).message) } finally { setBusy(false) } }}><Icon name="download" size={18}/>Export all farmers (CSV)</button>
    }>Live figures from the database.</PageTitle>
    {error && <Alert>{error}</Alert>}
    {!data && !error ? <Spinner/> : data && <>
      <div className={`${card} flex items-center gap-4 border-[#d9e3d1] !bg-[#eef3e8] p-5`}>
        <span className="grid size-12 place-items-center rounded-xl bg-pine text-white"><Icon name="users" /></span>
        <div><p className="text-sm font-semibold text-muted">Total farmer registrations</p><p className="tabular text-[34px] leading-tight font-bold tracking-[-.03em]">{data.total.toLocaleString()}</p></div>
      </div>
      <Report title="State-wise farmer records" label="State" rows={data.byState} total={data.total} type="state"/>
      <Report title="District-wise farmer records" label="District" rows={data.byDistrict} total={data.total} type="district" showState/>
      <Report title="Crop-wise farmer records" label="Primary crop" rows={data.byCrop} total={data.total} type="crop"/>
    </>}
  </div>
}
