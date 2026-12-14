import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, getToken, setToken, type Member } from './api'

type Auth = {
  member: Member | null
  ready: boolean
  login: (email: string, password: string) => Promise<void>
  register: (fullName: string, email: string, password: string) => Promise<void>
  logout: () => void
}
const Ctx = createContext<Auth>(null as unknown as Auth)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(null)
  const [ready, setReady] = useState(!getToken())

  useEffect(() => {
    if (getToken()) api.get<Member>('/members/me').then(setMember).catch(() => setToken(null)).finally(() => setReady(true))
    const onLogout = () => setMember(null)
    window.addEventListener('harvest-logout', onLogout)
    return () => window.removeEventListener('harvest-logout', onLogout)
  }, [])

  const accept = (r: { token: string; member: Member }) => { setToken(r.token); setMember(r.member) }
  const value: Auth = {
    member, ready,
    login: async (email, password) => accept(await api.post('/members/login', { email, password })),
    register: async (fullName, email, password) => accept(await api.post('/members/register', { fullName, email, password })),
    logout: () => { setToken(null); setMember(null) },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
