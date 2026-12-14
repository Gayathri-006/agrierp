import { ActionCard, Eyebrow, Icon } from '../ui'

export default function Home() {
  return <section className="m-auto w-full max-w-[740px] py-2 text-center">
    <Eyebrow>Agricultural access portal</Eyebrow>
    <h1 className="mt-6 font-display text-[clamp(44px,5.1vw,76px)] leading-[1.02] font-medium tracking-[-.055em]">Farmer <span className="block text-pine">Registration System</span></h1>
    <p className="mx-auto mt-5 max-w-[460px] text-base leading-[1.7] text-muted sm:text-lg">A dedicated portal for farmers and members to register and access their accounts in one place.</p>
    <div className="mx-auto mt-8 grid max-w-[520px] gap-3 text-left">
      <ActionCard title="Login" description="Members sign in to view farmer records and reports." icon="login" to="/login"/>
      <ActionCard title="Register" description="Register as a farmer or create a member account." icon="add" to="/register" accent/>
    </div>
    <p className="mt-6 flex items-center justify-center gap-2.5 text-sm text-muted"><Icon name="shield" size={18}/> Farmer records are visible to authorised members only</p>
  </section>
}
