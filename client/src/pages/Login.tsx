import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../auth'
import { go, href } from '../router'
import { Alert, Eyebrow, Field, Icon, inputStyle, primary, card } from '../ui'

export default function Login() {
  const { member, login } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (member) go('/dashboard') }, [member])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true); setError('')
    try { await login(String(f.get('email')), String(f.get('password'))); go('/dashboard') }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  return <section className="m-auto w-full max-w-[520px]">
    <a href={href('/')} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-pine hover:underline"><Icon name="back" size={18}/>Back to home</a>
    <div><Eyebrow icon="member">Member access</Eyebrow></div>
    <h1 className="mt-5 font-display text-[clamp(38px,4.1vw,60px)] leading-[1.05] font-medium tracking-[-.045em] text-pine">Member Login</h1>
    <p className="mt-3 max-w-[460px] text-base leading-relaxed text-muted">Enter your member credentials to view farmer records.</p>
    <form onSubmit={submit} className="mt-7">
      <div className={`${card} grid gap-4 p-4 sm:p-5`}>
        <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputStyle}/></Field>
        <Field label="Password" htmlFor="password"><input id="password" name="password" type="password" required autoComplete="current-password" placeholder="Enter your password" className={inputStyle}/></Field>
        {error && <Alert>{error}</Alert>}
      </div>
      <button type="submit" disabled={busy} className={`${primary} mt-5`}>{busy ? 'Signing in…' : 'Login'} <Icon name="arrow" size={17}/></button>
    </form>
    <div className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">Need a member account?<a className="inline-flex min-h-11 items-center rounded-md font-bold text-pine hover:underline" href={href('/register/member')}>Register as Member</a></div>
  </section>
}
