import { StrictMode, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '../global.css'
import WelcomePageStartJourney from './pages/welcome_page/welcome_page_start_journey'
import SignIn from './pages/auth_page/auth_page.signin'
import SignUp from './pages/auth_page/auth_page.signup'
import AuthPageOnboarding from './pages/auth_page/auth_page.onboarding'
import { AuthPageLayout } from './pages/auth_page/auth_page.layout'
import UsagePolicy from './pages/legal/legal.usage_policy'
import PrivacyPolicy from './pages/legal/legal.privacy_policy'
import TermsAndConditions from './pages/legal/legal.TaC'
import MobileOnlyRestriction, {
  useIsAllowedDevice
} from './pages/restriction/mobile_only.restriction'
import MainApp from './pages/main/main.app'
import { apiVerifySession } from './lib/auth.api'
import {
  consumeOAuthHash,
  clearSession,
  getStoredSession,
  saveSession,
} from './lib/session'

type Page =

  | 'welcome'
  | 'signin'
  | 'signup'
  | 'onboarding'
  | 'privacy-policy'
  | 'usage-policy'
  | 'terms'
  | 'main'

const VISITED_KEY = 'salinlahi_visited'
const ONBOARDED_KEY = 'salinlahi_onboarded'

function MobileApp() {
  const [page, setPage] = useState<Page>(() => {
    if (!localStorage.getItem(VISITED_KEY)) return 'welcome'
    if (!localStorage.getItem(ONBOARDED_KEY)) return 'signup'
    return 'signin'
  })
  const [returnPage, setReturnPage] = useState<Page>('signin')
  const [legalFlowActive, setLegalFlowActive] = useState(false)
  const openPrivacyPolicy = () => {
    setLegalFlowActive(false)
    setReturnPage(page)
    setPage('privacy-policy')
  }
  const openUsagePolicy = () => {
    setLegalFlowActive(false)
    setReturnPage(page)
    setPage('usage-policy')
  }
  const handleStart = () => {
    localStorage.setItem(VISITED_KEY, 'true')
    setPage('signup')
  }
  const handleSignupContinue = () => {
    setLegalFlowActive(true)
    setPage('privacy-policy')
  }
  const handlePrivacyAccept = () => {
    if (legalFlowActive) {
      setPage('usage-policy')
      return
    }
    setPage(returnPage)
  }
  const handleUsageAccept = () => {
    if (legalFlowActive) {
      setPage('terms')
      return
    }
    setPage(returnPage)
  }
  const handleTermsAccept = () => {
    if (legalFlowActive) {
      setLegalFlowActive(false)
      setPage('onboarding')
      return
    }
    setPage(returnPage)
  }
  const handleOnboardingComplete = () => {
    localStorage.setItem(ONBOARDED_KEY, 'true')
    setPage('main')
  }

  const handleSignInSuccess = () => {
    if (localStorage.getItem(ONBOARDED_KEY)) {
      setPage('main')
      return
    }
    setPage('onboarding')
  }

  const navigateAfterAuth = () => {
    if (localStorage.getItem(ONBOARDED_KEY)) {
      setPage('main')
      return
    }
    setPage('onboarding')
  }

  useEffect(() => {
    async function restoreSession() {
      const oauthSession = consumeOAuthHash()
      if (oauthSession) {
        try {
          const verified = await apiVerifySession(oauthSession.access_token)
          saveSession({
            ...oauthSession,
            user: verified.user,
          })
          navigateAfterAuth()
        } catch {
          clearSession()
        }
        return
      }

      const stored = getStoredSession()
      if (!stored?.access_token) return

      try {
        await apiVerifySession(stored.access_token)
        navigateAfterAuth()
      } catch {
        clearSession()
      }
    }

    restoreSession()
  }, [])

  if (page === 'main') {
    return (
      <MainApp
        onLogout={() => {
          clearSession()
          setPage('signin')
        }}
      />
    )
  }

  let content: ReactNode
  let layoutVariant: 'auth' | 'welcome' | 'landing' = 'auth'
  if (!localStorage.getItem(VISITED_KEY) && page === 'welcome') {
    content = <WelcomePageStartJourney onStart={handleStart} />
    layoutVariant = 'landing'
  } else if (page === 'onboarding') {
    content = <AuthPageOnboarding onComplete={handleOnboardingComplete} />
    layoutVariant = 'welcome'
  } else if (page === 'privacy-policy') {
    content = <PrivacyPolicy onAccept={handlePrivacyAccept} />
    layoutVariant = 'auth'
  } else if (page === 'usage-policy') {
    content = <UsagePolicy onAccept={handleUsageAccept} />
    layoutVariant = 'auth'
  } else if (page === 'terms') {
    content = (
      <TermsAndConditions
        onAccept={handleTermsAccept}
        animateOnAccept={legalFlowActive}
      />
    )
    layoutVariant = 'auth'
  } else if (page === 'signup') {
    content = (
      <SignUp
        onSignIn={() => setPage('signin')}
        onContinue={handleSignupContinue}
        onUsagePolicy={openUsagePolicy}
        onPrivacyPolicy={openPrivacyPolicy}
      />
    )
    layoutVariant = 'auth'
  } else {
    content = (
      <SignIn
        onSignUp={() => setPage('signup')}
        onSignInSuccess={handleSignInSuccess}
        onUsagePolicy={openUsagePolicy}
        onPrivacyPolicy={openPrivacyPolicy}
      />
    )
    layoutVariant = 'auth'
  }
  return <AuthPageLayout variant={layoutVariant}>{content}</AuthPageLayout>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
function App() {
  const isAllowedDevice = useIsAllowedDevice()
  if (!isAllowedDevice) {
    return <MobileOnlyRestriction />
  }
  return <MobileApp />
}


