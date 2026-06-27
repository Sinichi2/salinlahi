import type { ProfileAccount } from '../../../data/profile.mockdata'

export type ProfileSection = 'hub' | 'settings' | 'faq' | 'awards' | 'analytics'

export type ProfilePageProps = {
  onLogout: () => void
}

export type ProfileSettingsProps = {
  account: ProfileAccount
  onChange: (account: ProfileAccount) => void
  onBack: () => void
}

export type ProfileSubpageProps = {
  title: string
  onBack: () => void
  children: React.ReactNode
  footer?: React.ReactNode
}
