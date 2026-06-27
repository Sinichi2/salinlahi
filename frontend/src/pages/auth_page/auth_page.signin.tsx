import {
  AuthHeader,
  AuthInput,
  GoogleButton,
  LegalFooter,
  OrDivider,
  OutlineButton,
} from '../../components/auth/auth-ui'
import { apiGetGoogleAuthUrl, apiSignIn } from '../../lib/auth.api'
import {
  DEMO_ACCOUNT_LABEL,
  DEMO_EMAIL,
  DEMO_PASSWORD,
} from '../../lib/demo.account'
import { saveSession } from '../../lib/session'
import { useState, type FormEvent } from 'react'

export default function SignIn({
  onSignUp,
  onSignInSuccess,
  onUsagePolicy,
  onPrivacyPolicy,
}: {
  onSignUp: () => void
  onSignInSuccess: () => void
  onUsagePolicy?: () => void
  onPrivacyPolicy?: () => void
}) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const session = await apiSignIn({ identifier, password })
      saveSession(session)
      onSignInSuccess()
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    setLoading(true)
    try {
      const url = await apiGetGoogleAuthUrl()
      window.location.href = url
    } catch (googleError) {
      setError(
        googleError instanceof Error
          ? googleError.message
          : 'Google sign-in failed.',
      )
      setLoading(false)
    }
  }

  const handleDemoSignIn = async () => {
    setError(null)
    setLoading(true)
    localStorage.setItem('salinlahi_visited', 'true')
    localStorage.setItem('salinlahi_onboarded', 'true')

    try {
      const session = await apiSignIn({
        identifier: DEMO_EMAIL,
        password: DEMO_PASSWORD,
      })
      saveSession(session)
      onSignInSuccess()
    } catch (demoError) {
      setError(
        demoError instanceof Error
          ? demoError.message
          : 'Demo sign-in failed. Run: cd backend && bun run seed:demo',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#fff3ef] px-10 py-10">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-[360px] flex-col animate-fade-in-up"
      >
        <AuthHeader />

        <h1 className="text-[#0d3b2e] font-agrandir text-[32px] text-center mt-10 mb-8 tracking-tight animate-fade-in-up animate-delay-75">
          Sign in
        </h1>

        <div className="flex flex-col gap-3 mb-3 animate-fade-in-up animate-delay-150">
          <AuthInput
            type="text"
            placeholder="Enter your Email/Mobile No."
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            autoComplete="username"
            required
          />
          <AuthInput
            type="password"
            placeholder="Enter Your Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        {error ? (
          <p className="mb-3 text-center text-sm text-red-700 animate-fade-in">{error}</p>
        ) : null}

        <OutlineButton
          type="submit"
          disabled={loading}
          className="mb-5 animate-fade-in-up animate-delay-225"
        >
          {loading ? 'Signing in...' : 'Login'}
        </OutlineButton>

        <div className="animate-fade-in-up animate-delay-300">
          <OrDivider />
        </div>

        <GoogleButton
          className="mt-5 mb-4 animate-fade-in-up animate-delay-375"
          disabled={loading}
          onClick={handleGoogleSignIn}
        />

        <button
          type="button"
          disabled={loading}
          onClick={handleDemoSignIn}
          className="mb-8 w-full text-center text-sm text-[#0d3b2e]/80 underline transition-opacity duration-200 hover:text-[#0d3b2e] hover:opacity-80 active:scale-[0.98] disabled:opacity-50 animate-fade-in-up animate-delay-375"
        >
          {loading ? 'Signing in...' : DEMO_ACCOUNT_LABEL}
        </button>

        <div className="flex flex-col items-center gap-4 animate-fade-in-up animate-delay-375">
          <p className="text-xs text-[#0d3b2e] text-center">
            Not on Salinlahi yet?{' '}
            <button
              type="button"
              onClick={onSignUp}
              className="font-bold underline transition-opacity duration-200 hover:opacity-70 active:scale-95"
            >
              Sign Up
            </button>
          </p>
          <LegalFooter onUsagePolicy={onUsagePolicy} onPrivacyPolicy={onPrivacyPolicy} />
        </div>
      </form>
    </div>
  )
}
