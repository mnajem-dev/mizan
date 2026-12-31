import type { AuthError, Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/** undefined while the saved session is loading, null when signed out. */
export function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    // Fires once with the saved session, then on every sign-in and sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  return session
}

/** Turns Supabase error codes into a message that says what to do next. */
export function authErrorMessage(error: AuthError) {
  switch (error.code) {
    case 'invalid_credentials':
      return 'That email and password don’t match. Check both and try again.'
    case 'user_already_exists':
    case 'email_exists':
      return 'This email already has an account. Sign in instead.'
    case 'email_not_confirmed':
      return 'Confirm your email first, using the link we sent you.'
    case 'email_address_invalid':
      return 'This email address can’t be used. Try another one.'
    case 'weak_password':
      return 'This password is too easy to guess. Try a longer one.'
    case 'anonymous_provider_disabled':
      return 'The demo is switched off right now. Create a free account instead.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Wait a few minutes, then try again.'
  }
  if (error.name === 'AuthRetryableFetchError') {
    return 'Couldn’t reach Mizan. Check your connection and try again.'
  }
  return 'Something went wrong. Try again in a moment.'
}
