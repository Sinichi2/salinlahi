import { useState } from 'react'
import { MainNavbar, type MainTab } from '../../components/main/main-navbar'
import QRScanner from '../qrcode/scanner'
import BinMapPage from './binmap.page'
import CommunityPage from './community.page'
import DashboardPage from './dashboard.page'
import ProfilePage from './profile/profile.page'
import type { BinNavigationRequest } from './main.types'

export type { BinNavigationRequest } from './main.types'

type MainAppProps = {
  onLogout: () => void
}

export default function MainApp({ onLogout }: MainAppProps) {
  const [activeTab, setActiveTab] = useState<MainTab>('bin-map')
  const [scannerOpen, setScannerOpen] = useState(false)
  const [binNavigation, setBinNavigation] = useState<BinNavigationRequest | null>(
    null,
  )

  const handleNavigateToBin = (binId: string) => {
    setBinNavigation({ binId, token: Date.now() })
    setActiveTab('bin-map')
  }

  if (scannerOpen) {
    return <QRScanner onClose={() => setScannerOpen(false)} />
  }

  return (
    <div className="relative mx-auto h-dvh w-full max-w-[min(100%,430px)] bg-[#fcfcfc]">
      <div className="absolute inset-0">
        {activeTab === 'bin-map' ? (
          <BinMapPage navigation={binNavigation} />
        ) : activeTab === 'dashboard' ? (
          <DashboardPage onNavigateToBin={handleNavigateToBin} />
        ) : activeTab === 'community' ? (
          <CommunityPage />
        ) : (
          <ProfilePage onLogout={onLogout} />
        )}
      </div>
      <MainNavbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onScan={() => setScannerOpen(true)}
      />
    </div>
  )
}
