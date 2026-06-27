import { useState } from 'react'
import type { ProfileAccount } from '../../../data/profile.mockdata'
import { MOCK_USER_POINTS } from '../../../data/dashboard.mockdata'
import { CashoutSheet } from '../../../components/main/cashout-sheet'
import { MenuRow } from './profile.ui'

export function ProfileHub({
  account,
  onNavigate,
  onLogout,
}: {
  account: ProfileAccount
  onNavigate: (section: 'settings' | 'faq' | 'awards' | 'analytics') => void
  onLogout: () => void
}) {
  const [cashoutOpen, setCashoutOpen] = useState(false)
  const displayName = `${account.firstName} ${account.lastName}`.trim()

  return (
    <div className="h-full overflow-y-auto bg-[#fff3ef] px-5 pb-32 pt-8 font-agrandir text-[#0d3b2e]">
      <header className="mb-6">
        <h1 className="text-[32px] leading-tight">Profile</h1>
        <p className="mt-1 text-sm text-[#0d3b2e]/70">{account.email}</p>
      </header>

      <section className="mb-6 rounded-[20px] bg-[#0d3b2e] px-5 py-5 text-[#fcfcfc] shadow-[3px_3px_8px_0px_rgba(48,31,83,0.12)]">
        <p className="text-sm text-[#fcfcfc]/75">Signed in as</p>
        <p className="mt-1 text-2xl">{displayName || 'Salinlahi user'}</p>
        <p className="mt-1 text-sm text-[#60d57c]">{account.barangay}</p>
      </section>

      <div className="flex flex-col gap-3">
        <MenuRow
          label="Cash out"
          description="Redeem points via GCash, PayMaya, or bank transfer"
          onClick={() => setCashoutOpen(true)}
        />
        <MenuRow
          label="Account settings"
          description="Personal info, barangay, and notifications"
          onClick={() => onNavigate('settings')}
        />
        <MenuRow
          label="FAQs"
          description="Chat with the Salinlahi assistant"
          onClick={() => onNavigate('faq')}
        />
        <MenuRow
          label="Awards"
          description="Badges you've earned and what's next"
          onClick={() => onNavigate('awards')}
        />
        <MenuRow
          label="Analytics"
          description="Trash deposited, materials, and streaks"
          onClick={() => onNavigate('analytics')}
        />
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="mt-8 h-[45px] w-full rounded-[15px] border border-[#0d3b2e] text-sm text-[#0d3b2e] transition-all duration-200 hover:bg-[#0d3b2e]/5 active:scale-[0.98]"
      >
        Log out
      </button>

      {cashoutOpen ? (
        <CashoutSheet
          points={MOCK_USER_POINTS}
          onClose={() => setCashoutOpen(false)}
        />
      ) : null}
    </div>
  )
}
