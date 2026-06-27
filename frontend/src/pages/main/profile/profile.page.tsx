import { useState } from 'react'
import { MOCK_PROFILE_ACCOUNT, type ProfileAccount } from '../../../data/profile.mockdata'
import { getStoredSession } from '../../../lib/session'
import { ProfileHub } from './profile.hub'
import ProfileAnalyticsPage from './profile.analytics'
import ProfileAwardsPage from './profile.awards'
import ProfileFaqPage from './profile.faq'
import ProfileSettingsPage from './profile.settings'
import type { ProfilePageProps, ProfileSection } from './profile.types'

export default function ProfilePage({ onLogout }: ProfilePageProps) {
  const [section, setSection] = useState<ProfileSection>('hub')
  const [account, setAccount] = useState<ProfileAccount>(() => {
    const session = getStoredSession()
    return {
      ...MOCK_PROFILE_ACCOUNT,
      email: session?.user.email ?? MOCK_PROFILE_ACCOUNT.email,
    }
  })

  if (section === 'settings') {
    return (
      <ProfileSettingsPage
        account={account}
        onChange={setAccount}
        onBack={() => setSection('hub')}
      />
    )
  }

  if (section === 'faq') {
    return <ProfileFaqPage onBack={() => setSection('hub')} />
  }

  if (section === 'awards') {
    return <ProfileAwardsPage onBack={() => setSection('hub')} />
  }

  if (section === 'analytics') {
    return <ProfileAnalyticsPage onBack={() => setSection('hub')} />
  }

  return (
    <ProfileHub
      account={account}
      onNavigate={setSection}
      onLogout={onLogout}
    />
  )
}
