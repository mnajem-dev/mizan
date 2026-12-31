import { useState, type FormEvent } from 'react'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { SampleBadge } from '../components/SampleBadge'
import { authErrorMessage } from '../lib/auth'
import { formatAmount } from '../lib/format'
import { supabase } from '../lib/supabase'

const sample = { costs: 9000, income: 5500 }
const sampleGap = sample.costs - sample.income

export default function Landing() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-[90rem] lg:grid-cols-[1.35fr_1fr]">
      <section className="m-3 flex flex-col justify-between gap-10 rounded-block bg-accent p-6 text-on-accent sm:p-10 lg:m-4 lg:p-14">
        <p className="text-xl font-bold">Mizan</p>
        <div>
          <h1 className="max-w-[22ch] text-title font-bold">
            Know you’re short before the money runs out.
          </h1>
          <p className="mt-4 max-w-[52ch] text-lg text-on-accent-muted">
            Mizan adds up what studying in Nouakchott costs you, shows your monthly gap, and finds scholarships that
            fit you.
          </p>
        </div>
        <GapExample />
      </section>

      <section className="flex items-center px-6 py-10 sm:px-10 lg:px-16">
        <AuthForm />
      </section>
    </main>
  )
}

/** Costs and income drawn to the same scale, so the missing part is visible. */
function GapExample() {
  const incomeShare = (sample.income / sample.costs) * 100

  return (
    <div>
      <SampleBadge onAccent />
      <p className="mt-4">
        <span className="block text-lg">You are short</span>
        <span className="block text-answer font-bold tracking-tight">{formatAmount(sampleGap)}</span>
        <span className="mt-2 block text-lg">MRU a month</span>
      </p>

      <dl className="mt-8 space-y-4">
        <div>
          <div className="mb-2 flex justify-between">
            <dt>Costs</dt>
            <dd className="font-semibold">{formatAmount(sample.costs)} MRU</dd>
          </div>
          <div className="h-4 rounded-full bg-white" />
        </div>
        <div>
          <div className="mb-2 flex justify-between">
            <dt>Income</dt>
            <dd className="font-semibold">{formatAmount(sample.income)} MRU</dd>
          </div>
          <div className="h-4 rounded-full border-2 border-dashed border-on-accent-muted">
            <div className="-m-0.5 h-4 rounded-full bg-white" style={{ width: `${incomeShare}%` }} />
          </div>
        </div>
      </dl>
    </div>
  )
}

type Errors = { email?: string; password?: string }
type Notice = { text: string; isError?: boolean }

function AuthForm() {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [errors, setErrors] = useState<Errors>({})
  const [notice, setNotice] = useState<Notice | null>(null)
  const [busy, setBusy] = useState<'form' | 'demo' | null>(null)
  const isSignUp = mode === 'sign-up'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))

    const found = validate(email, password, isSignUp)
    setErrors(found)
    setNotice(null)
    if (found.email || found.password) return

    setBusy('form')
    const result = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    setBusy(null)

    if (result.error) {
      setNotice({ text: authErrorMessage(result.error), isError: true })
    } else if (!result.data.session) {
      setNotice({ text: `Check your email. We sent a confirmation link to ${email}.` })
    }
    // With a session, App.tsx notices the change and opens the budget, or the profile if it isn't finished.
  }

  /** Opens a throwaway account of its own. The database fills in the sample student. */
  async function startDemo() {
    setErrors({})
    setNotice(null)
    setBusy('demo')
    const { error } = await supabase.auth.signInAnonymously()
    setBusy(null)
    if (error) setNotice({ text: authErrorMessage(error), isError: true })
  }

  function switchMode() {
    setMode(isSignUp ? 'sign-in' : 'sign-up')
    setErrors({})
    setNotice(null)
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <h2 className="text-title font-bold">{isSignUp ? 'Create your account' : 'Sign in'}</h2>

      <form noValidate onSubmit={handleSubmit} className="mt-8 space-y-5">
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          hint={isSignUp ? 'At least 8 characters' : undefined}
          error={errors.password}
        />
        <Button type="submit" disabled={busy !== null}>
          {isSignUp
            ? busy === 'form' ? 'Creating account…' : 'Create account'
            : busy === 'form' ? 'Signing in…' : 'Sign in'}
        </Button>
        <p role="status" className={`font-semibold empty:hidden ${notice?.isError ? 'text-shortfall' : ''}`}>
          {notice?.text}
        </p>
      </form>

      <p className="mt-5 text-muted">
        {isSignUp ? 'Already have an account?' : 'New to Mizan?'}{' '}
        <button
          type="button"
          onClick={switchMode}
          disabled={busy !== null}
          className="cursor-pointer py-2 font-semibold text-accent underline underline-offset-4 hover:text-accent-strong"
        >
          {isSignUp ? 'Sign in' : 'Create an account'}
        </button>
      </p>

      <div className="mt-6 border-t border-line pt-6">
        <Button variant="secondary" disabled={busy !== null} onClick={startDemo}>
          {busy === 'demo' ? 'Opening the demo…' : 'Try the demo'}
        </Button>
        <p className="mt-3 text-sm text-muted">Look around with a sample student. No account needed.</p>
      </div>
    </div>
  )
}

function validate(email: string, password: string, isSignUp: boolean): Errors {
  const errors: Errors = {}
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter an email like name@example.com.'
  if (!password) errors.password = 'Enter your password.'
  else if (isSignUp && password.length < 8) errors.password = 'Use at least 8 characters.'
  return errors
}
