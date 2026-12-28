import { useState } from 'react'
import { supabase } from '../lib/supabase'

/** Top bar for every signed-in screen. */
export function AppHeader() {
  const [signingOut, setSigningOut] = useState(false)

  async function signOut() {
    setSigningOut(true)
    // 'local' signs out this browser only, and works offline too.
    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <p className="text-xl font-bold text-accent">Mizan</p>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="min-h-11 cursor-pointer font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </header>
  )
}
