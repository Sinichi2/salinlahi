import { useState } from 'react'
import type { ProfileSettingsProps } from './profile.types'
import {
  ProfilePrimaryButton,
  ProfileSubpage,
  SettingsField,
  ToggleRow,
} from './profile.ui'

export default function ProfileSettingsPage({
  account,
  onChange,
  onBack,
}: ProfileSettingsProps) {
  const [depositReminders, setDepositReminders] = useState(true)
  const [communityUpdates, setCommunityUpdates] = useState(true)
  const [saved, setSaved] = useState(false)

  const update = (field: keyof typeof account, value: string) => {
    setSaved(false)
    onChange({ ...account, [field]: value })
  }

  const handleSave = () => {
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  return (
    <ProfileSubpage
      title="Account settings"
      onBack={onBack}
      footer={
        <ProfilePrimaryButton onClick={handleSave}>
          {saved ? 'Changes saved' : 'Save changes'}
        </ProfilePrimaryButton>
      }
    >
      <div className="flex flex-col gap-4">
        <section className="rounded-[20px] bg-white px-4 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            Personal information
          </p>
          <div className="mt-3 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <SettingsField
                label="First name"
                value={account.firstName}
                onChange={(value) => update('firstName', value)}
              />
              <SettingsField
                label="Last name"
                value={account.lastName}
                onChange={(value) => update('lastName', value)}
              />
            </div>
            <SettingsField
              label="Email"
              value={account.email}
              type="email"
              onChange={(value) => update('email', value)}
            />
            <SettingsField
              label="Phone"
              value={account.phone}
              type="tel"
              onChange={(value) => update('phone', value)}
            />
            <SettingsField
              label="Gender"
              value={account.gender}
              onChange={(value) => update('gender', value)}
            />
            <SettingsField
              label="Birthdate"
              value={account.birthdate}
              type="date"
              onChange={(value) => update('birthdate', value)}
            />
            <SettingsField
              label="Barangay"
              value={account.barangay}
              onChange={(value) => update('barangay', value)}
            />
          </div>
        </section>

        <section className="rounded-[20px] bg-white px-4 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            Notifications
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <ToggleRow
              label="Deposit reminders"
              description="Get nudges to keep your recycling streak going."
              checked={depositReminders}
              onChange={(value) => {
                setSaved(false)
                setDepositReminders(value)
              }}
            />
            <ToggleRow
              label="Community updates"
              description="Barangay competition and cleanup drive alerts."
              checked={communityUpdates}
              onChange={(value) => {
                setSaved(false)
                setCommunityUpdates(value)
              }}
            />
          </div>
        </section>
      </div>
    </ProfileSubpage>
  )
}
