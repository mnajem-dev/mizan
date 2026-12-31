import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { supabase } from '../lib/supabase'

const LINKS = [
  { to: '/profile', label: 'Profile' },
  { to: '/budget', label: 'Budget' },
  { to: '/gap', label: 'Gap' },
  { to: '/scholarships', label: 'Scholarships' },
  { to: '/plan', label: 'Plan' },
]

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
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-6 py-3">
        <p className="text-xl font-bold text-accent">Mizan</p>
        {/* On phones the links get their own row. */}
        <nav className="order-last flex w-full flex-wrap justify-between gap-x-2 sm:order-none sm:w-auto sm:flex-1 sm:justify-start sm:gap-x-5">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className="flex min-h-11 items-center font-semibold text-muted underline-offset-8 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2"
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="min-h-11 cursor-pointer whitespace-nowrap font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </header>
  )
}
