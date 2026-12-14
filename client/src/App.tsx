import { useEffect, useRef, type ReactNode } from 'react'
import { AuthProvider, useAuth } from './auth'
import { go, href, useRoute } from './router'
import { Icon, primary, wrap, Spinner } from './ui'
import Home from './pages/Home'
import { RegisterChoice, FarmerRegister, FarmerSuccess, MemberRegister } from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import { Farmers, FarmerDetail } from './pages/Farmers'
import Reports from './pages/Reports'

function Header({ path }: { path: string }) {
  const { member, logout } = useAuth()
  const link = (to: string, label: string) => {
    const current = to === '/' ? path === '/' : path === to || path.startsWith(to + '/')
    return <a key={to} href={href(to)} aria-current={current ? 'page' : undefined}
      className={`inline-flex min-h-11 items-center rounded-lg px-2.5 text-sm font-semibold transition-colors hover:bg-[#eef1e7] sm:px-4 ${current ? 'bg-[#edf1e6] text-pine' : 'text-muted'}`}>{label}</a>
  }
  return <header className="border-b border-line bg-[#fffefa]">
    <div className={`${wrap} flex min-h-[80px] flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5`}>
      <a href={href(member ? '/dashboard' : '/')} className="inline-flex min-h-11 items-center gap-3 rounded-lg" aria-label="Harvest Portal home">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-pine text-white"><Icon name="sprout" size={25}/></span>
        <span className="text-[20px] leading-tight font-bold tracking-[-.055em]">Harvest <span className="font-medium text-muted">Portal</span></span>
      </a>
      <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-3">
        {member ? <>
          {link('/dashboard', 'Dashboard')}{link('/farmers', 'Farmers')}{link('/reports', 'Reports')}
          <span className="mx-2 hidden h-6 w-px bg-line sm:block"/>
          <span className="hidden items-center gap-2 text-sm font-semibold text-ink md:inline-flex"><span className="grid size-8 place-items-center rounded-full bg-[#edf2e8] text-pine"><Icon name="member" size={17}/></span>{member.fullName}</span>
          <button onClick={() => { logout(); go('/') }} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted transition-colors hover:bg-[#eef1e7]"><Icon name="logout" size={17}/>Logout</button>
        </> : <>
          {link('/', 'Home')}{link('/login', 'Login')}
          <a href={href('/register')} className={primary}>Register<span className="hidden sm:inline-flex"><Icon name="arrow" size={16}/></span></a>
        </>}
      </nav>
    </div>
  </header>
}

/** Pages that only logged-in members may open. */
function Protected({ children }: { children: ReactNode }) {
  const { member, ready } = useAuth()
  useEffect(() => { if (ready && !member) go('/login') }, [ready, member])
  if (!ready) return <Spinner/>
  return member ? <>{children}</> : null
}

function Shell() {
  const route = useRoute()
  const { path } = route
  const main = useRef<HTMLElement>(null)
  useEffect(() => { window.scrollTo(0, 0) }, [path])

  let page: ReactNode
  let wide = false
  if (path === '/') page = <Home/>
  else if (path === '/login') page = <Login/>
  else if (path === '/register') page = <RegisterChoice/>
  else if (path === '/register/farmer') page = <FarmerRegister/>
  else if (path === '/register/member') page = <MemberRegister/>
  else if (path.startsWith('/success/')) page = <FarmerSuccess id={decodeURIComponent(path.slice(9))}/>
  else if (path === '/dashboard') { wide = true; page = <Protected><Dashboard/></Protected> }
  else if (path === '/farmers') { wide = true; page = <Protected><Farmers query={route.query}/></Protected> }
  else if (path.startsWith('/farmers/')) { wide = true; page = <Protected><FarmerDetail id={decodeURIComponent(path.slice(9))}/></Protected> }
  else if (path === '/reports') { wide = true; page = <Protected><Reports/></Protected> }
  else page = <Home/>

  return <div className="flex min-h-screen flex-col">
    <Header path={path}/>
    <main ref={main} className={`${wrap} flex flex-1 ${wide ? 'flex-col py-9 sm:py-10' : 'justify-center py-9 sm:py-11'}`}>{page}</main>
    <footer className="border-t border-line">
      <div className={`${wrap} flex min-h-[66px] flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 text-sm text-muted`}>
        <span>© {new Date().getFullYear()} Harvest Portal</span>
        <span className="inline-flex items-center gap-2"><Icon name="sprout" size={16}/> Farmer Registration System</span>
      </div>
    </footer>
  </div>
}

export default function App() {
  return <AuthProvider><Shell/></AuthProvider>
}
