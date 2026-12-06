import { useState } from 'react'
import { cloud } from '../cloud/firebase.js'

const field = 'min-h-[44px] w-full rounded-xl border border-white/10 bg-black/30 px-3'

export default function AccountPanel({ account, syncError }) {
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const { user, error, isDemo } = account

  if (!cloud) {
    return <section className="card"><h2 className="font-bold">Account</h2><p className="mt-1 text-sm text-gray-400">Accounts aren't set up yet. Your data stays in this browser.</p></section>
  }
  if (user) {
    return (
      <section className="card" data-testid="account">
        <h2 className="font-bold">Account</h2>
        <p className="mt-1 break-all text-sm">Signed in as {user.email}</p>
        <p className="text-xs text-gray-500">{isDemo ? 'Shared demo account: everyone testing sees the same name and points.' : 'Name and points sync to your devices.'}</p>
        {syncError && <p className="mt-2 text-sm text-rose-400" role="alert">{syncError}</p>}
        <button className="btn mt-3 w-full" onClick={account.signOut}>Sign out</button>
      </section>
    )
  }
  const submit = async (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    setBusy(true)
    if (creating) await account.signUp(f.get('email'), f.get('password'), f.get('name'))
    else await account.signIn(f.get('email'), f.get('password'))
    setBusy(false)
  }
  return (
    <section className="card" data-testid="account">
      <h2 className="font-bold">{creating ? 'Create your account' : 'Sign in'}</h2>
      <form onSubmit={submit} className="mt-3 space-y-2">
        {creating && <input name="name" required maxLength={20} placeholder="Name" aria-label="Name" autoComplete="name" className={field} />}
        <input name="email" type="email" required placeholder="Email" aria-label="Email" autoComplete="email" className={field} />
        <input name="password" type="password" required minLength={6} placeholder="Password" aria-label="Password" autoComplete={creating ? 'new-password' : 'current-password'} className={field} />
        {error && <p className="text-sm text-rose-400" role="alert">{error}</p>}
        <button className="btn w-full !bg-emerald-600" disabled={busy}>{creating ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="btn mt-2 w-full !bg-transparent" onClick={() => setCreating(!creating)}>
        {creating ? 'I already have an account' : 'Create an account'}
      </button>
    </section>
  )
}
