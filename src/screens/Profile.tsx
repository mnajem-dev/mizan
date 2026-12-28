import { useState } from 'react'
import { Button } from '../components/Button'
import { supabase } from '../lib/supabase'

/** Placeholder: the multi-step profile form (screen 2) replaces this. */
export default function Profile({ email }: { email: string }) {
  const [signingOut, setSigningOut] = useState(false)

  async function signOut() {
    setSigningOut(true)
    // 'local' signs out this browser only, and works offline too.
    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-10 sm:py-16">
      <p className="text-xl font-bold text-accent">Mizan</p>
      <h1 className="mt-10 text-title font-bold">You’re signed in</h1>
      <p className="mt-4 text-lg break-words text-muted">
        Your account is {email}. Setting up your profile comes next.
      </p>
      <div className="mt-8 max-w-xs">
        <Button variant="secondary" onClick={signOut} disabled={signingOut}>
          {signingOut ? 'Signing out…' : 'Sign out'}
        </Button>
      </div>
    </main>
  )
}
