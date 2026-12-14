import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Option } from './api'
import { href } from './router'

/* ───────────── Icons (same style as the original design) ───────────── */
const paths = {
  sprout: <><path d="M12 21v-9M12 15C5 15 3 11 3 6c5 0 9 2 9 9ZM12 12c0-6 4-9 9-9 0 5-3 9-9 9Z"/><path d="M8 21h8"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  login: <path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M3 12h12m-5-5 5 5-5 5"/>,
  add: <><circle cx="9" cy="7" r="3.5"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 3 .9M18 13v8m-4-4h8"/></>,
  member: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/></>,
  shield: <><path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  users: <><circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2a5 5 0 0 1 4 4.8v1"/></>,
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></>,
  chart: <path d="M4 20V4m0 16h16M8 16v-5m4 5V8m4 8v-3"/>,
  download: <path d="M12 4v11m-5-5 5 5 5-5M4 20h16"/>,
  logout: <path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m5-12 5 5-5 5m5-5H9"/>,
  map: <><path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></>,
  land: <path d="M3 18 9 6l4 8 3-5 5 9H3Z"/>,
  grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>,
}
export type IconName = keyof typeof paths

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

/* ───────────── Shared style strings ───────────── */
export const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#203e2c] disabled:cursor-not-allowed disabled:opacity-60'
export const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ccd3c7] bg-[#fffefa] px-5 py-2.5 text-sm font-semibold text-pine transition-colors hover:border-[#a9bc9d] hover:bg-[#f3f5ee] disabled:opacity-60'
export const wrap = 'mx-auto w-full max-w-[1440px] px-5 sm:px-9 xl:px-16'
export const inputStyle = 'min-h-12 w-full rounded-xl border border-[#ccd3c7] bg-[#fffefa] px-3.5 py-2.5 text-[15px] text-ink placeholder:text-[#596359] focus-visible:outline-pine disabled:bg-[#f1f2ec] disabled:text-[#7a857c]'
export const card = 'rounded-2xl border border-line bg-[#fffefa]'

/* ───────────── Small building blocks ───────────── */
export function Eyebrow({ children, icon = 'sprout' }: { children: ReactNode; icon?: IconName }) {
  return <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#dce4d5] bg-[#eef2e7] px-3.5 py-1.5 text-sm font-semibold text-pine"><Icon name={icon} size={16}/>{children}</span>
}

export function ActionCard({ title, description, icon, to, accent = false }: { title: string; description: string; icon: IconName; to: string; accent?: boolean }) {
  return <a href={href(to)} className={`group flex min-h-[88px] items-center gap-3.5 rounded-2xl border p-4 transition-colors sm:gap-4 sm:px-5 ${accent ? 'border-[#d9e3d1] bg-[#eef3e8] hover:border-[#a9bc9d] hover:bg-[#e6efdf]' : 'border-line bg-[#fffefa] hover:border-[#a9bc9d] hover:bg-[#f3f5ee]'}`}>
    <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${accent ? 'bg-pine text-white' : 'bg-[#edf2e8] text-pine'}`}><Icon name={icon}/></span>
    <span className="min-w-0 flex-1"><span className="block text-lg leading-tight font-bold tracking-[-.025em]">{title}</span><span className="mt-1 block text-sm leading-normal text-muted">{description}</span></span>
    <span className="shrink-0 text-pine transition-transform group-hover:translate-x-0.5"><Icon name="arrow" size={20}/></span>
  </a>
}

export function PageTitle({ eyebrow, title, children, actions }: { eyebrow?: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className="mt-4 font-display text-[clamp(32px,3.4vw,46px)] leading-[1.05] font-medium tracking-[-.045em] text-pine">{title}</h1>
      {children && <p className="mt-2 max-w-[560px] text-base leading-relaxed text-muted">{children}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
  </div>
}

export function Alert({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-[#e4c4bd] bg-[#fbeeea] px-4 py-3 text-sm font-medium text-[#8a2f21]">{children}</div>
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return <p className="py-10 text-center text-sm text-muted" role="status">{label}</p>
}

export function Field({ label, htmlFor, children, full, hint }: { label: string; htmlFor: string; children: ReactNode; full?: boolean; hint?: string }) {
  return <div className={`min-w-0 ${full ? 'md:col-span-2' : ''}`}>
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">{label}</label>
    {children}
    {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
  </div>
}

export function SelectBox(props: React.SelectHTMLAttributes<HTMLSelectElement> & { placeholder: string; items: string[] }) {
  const { placeholder, items, ...rest } = props
  return <div className="relative">
    <select {...rest} className={`${inputStyle} appearance-none pr-10`}>
      <option value="" disabled>{placeholder}</option>
      {items.map(v => <option key={v}>{v}</option>)}
    </select>
    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-pine"><Icon name="chevron" size={18}/></span>
  </div>
}

/* ───────────── Searchable dropdown with manual entry ─────────────
   - Type to filter the list, or pick an item.
   - If nothing matches (or there is no list at all) whatever is typed is kept as a manual entry. */
export function Combobox({ id, value, onChange, options, placeholder, disabled, loading, required = true }: {
  id: string; value: string; onChange: (name: string, code?: string) => void
  options: Option[]; placeholder: string; disabled?: boolean; loading?: boolean; required?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listId = useId()
  const box = useRef<HTMLDivElement>(null)
  const needle = value.trim().toLowerCase()
  const matches = useMemo(() => options.filter(o => o.name.toLowerCase().includes(needle)).slice(0, 80), [options, needle])
  const exact = options.some(o => o.name.toLowerCase() === needle)
  const showManual = needle !== '' && !exact
  const rows: { label: string; option?: Option }[] = [...matches.map(o => ({ label: o.name, option: o })), ...(showManual ? [{ label: value.trim() }] : [])]

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  useEffect(() => { setActive(0) }, [needle])

  const pick = (row: typeof rows[number]) => { onChange(row.option ? row.option.name : row.label, row.option?.code); setOpen(false) }
  const hasList = options.length > 0

  return <div ref={box} className="relative">
    <input id={id} name={id} role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" autoComplete="off"
      className={`${inputStyle} pr-10`} value={value} required={required} disabled={disabled}
      placeholder={loading ? 'Loading…' : placeholder}
      onFocus={() => setOpen(true)}
      onChange={e => {
        const typed = e.target.value
        const hit = options.find(o => o.name.toLowerCase() === typed.trim().toLowerCase())
        onChange(typed, hit?.code); setOpen(true)
      }}
      onKeyDown={e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive(a => Math.min(a + 1, rows.length - 1)) }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
        else if (e.key === 'Enter' && open && rows[active]) { e.preventDefault(); pick(rows[active]) }
        else if (e.key === 'Escape') setOpen(false)
      }}
    />
    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-pine"><Icon name={hasList ? 'search' : 'chevron'} size={18}/></span>
    {open && !disabled && !loading && (rows.length > 0 || !hasList) && <ul id={listId} role="listbox" className="absolute z-20 mt-1.5 max-h-64 w-full overflow-auto rounded-xl border border-[#ccd3c7] bg-[#fffefa] py-1.5 shadow-[0_12px_30px_-12px_rgba(30,45,34,.35)]">
      {rows.map((row, i) => <li key={(row.option ? 'o' : 'm') + row.label} role="option" aria-selected={i === active}
        onMouseDown={e => { e.preventDefault(); pick(row) }} onMouseEnter={() => setActive(i)}
        className={`cursor-pointer px-3.5 py-2 text-[15px] ${i === active ? 'bg-[#edf2e8] text-pine' : ''} ${row.option ? '' : 'border-t border-line font-semibold text-pine'}`}>
        {row.option ? row.label : <>Use “{row.label}” <span className="font-normal text-muted">(enter manually)</span></>}
      </li>)}
      {!hasList && needle === '' && <li className="px-3.5 py-2 text-sm text-muted">No list available — type the name to enter it manually.</li>}
    </ul>}
  </div>
}
