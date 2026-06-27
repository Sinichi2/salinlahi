import dashboardChosen from '../../assets/navbar/dashboard_chosen.navbar.svg'
import dashboardNotChosen from '../../assets/navbar/dashboard_notchosen.navbar.svg'
import binMapChosen from '../../assets/navbar/bin_map_chosen.navbar.svg'
import binMapNotChosen from '../../assets/navbar/bin_map_notchosen.navbar.svg'
import communityChosen from '../../assets/navbar/community_chosen.navbar.svg'
import communityNotChosen from '../../assets/navbar/community_notchosen.navbar.svg'
import profileChosen from '../../assets/navbar/profile_chosen.navbar.svg'
import profileNotChosen from '../../assets/navbar/profile_notchosen.navbar.svg'

export type MainTab = 'dashboard' | 'bin-map' | 'community' | 'profile'

type MainNavbarProps = {
  activeTab: MainTab
  onTabChange: (tab: MainTab) => void
  onScan: () => void
}

const NAV_ITEMS: { id: MainTab; label: string; chosen: string; notChosen: string }[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    chosen: dashboardChosen,
    notChosen: dashboardNotChosen,
  },
  {
    id: 'bin-map',
    label: 'Bin Map',
    chosen: binMapChosen,
    notChosen: binMapNotChosen,
  },
  {
    id: 'community',
    label: 'Community',
    chosen: communityChosen,
    notChosen: communityNotChosen,
  },
  {
    id: 'profile',
    label: 'Profile',
    chosen: profileChosen,
    notChosen: profileNotChosen,
  },
]

export function MainNavbar({ activeTab, onTabChange, onScan }: MainNavbarProps) {
  return (
    <nav
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 font-agrandir"
      aria-label="Main navigation"
    >
      <div
        className="pointer-events-auto relative mx-auto w-full rounded-tl-[20px] rounded-tr-[20px] bg-white pb-6 pt-3 shadow-[4px_4px_7px_8px_rgba(0,0,0,0.06)]"
      >
        <button
          type="button"
          onClick={onScan}
          aria-label="Scan QR code"
          className="absolute left-1/2 top-0 z-30 flex h-[70px] w-[70px] -translate-x-1/2 -translate-y-[38px] items-center justify-center rounded-full border-2 border-[#60d57c] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="43" height="43" viewBox="0 0 43 43" fill="none">
            <path d="M37.625 17.9166L37.625 16.125C37.625 14.4588 37.625 13.6257 37.4419 12.9422C36.9448 11.0873 35.496 9.63847 33.6412 9.14146C32.9576 8.95831 32.1245 8.95831 30.4583 8.95831" stroke="#0D3B2E" stroke-linejoin="round" />
            <path d="M5.375 17.9166L5.375 16.125C5.375 14.4588 5.375 13.6257 5.55815 12.9422C6.05516 11.0873 7.50398 9.63847 9.35885 9.14146C10.0424 8.95831 10.8755 8.95831 12.5417 8.95831" stroke="#0D3B2E" stroke-linejoin="round" />
            <path d="M37.625 25.0833L37.625 26.875C37.625 28.5412 37.625 29.3743 37.4419 30.0578C36.9448 31.9127 35.496 33.3615 33.6412 33.8585C32.9576 34.0416 32.1245 34.0416 30.4583 34.0416" stroke="#0D3B2E" stroke-linejoin="round" />
            <path d="M5.375 25.0833L5.375 26.875C5.375 28.5412 5.375 29.3743 5.55815 30.0578C6.05516 31.9127 7.50398 33.3615 9.35885 33.8585C10.0424 34.0416 10.8755 34.0416 12.5417 34.0416" stroke="#0D3B2E" stroke-linejoin="round" />
            <path d="M21.5 26.875L21.5 16.125" stroke="#0D3B2E" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M14.3333 25.0834L14.3333 17.9167" stroke="#0D3B2E" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M28.6667 25.0834L28.6667 17.9167" stroke="#0D3B2E" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div className="flex items-end justify-between px-6 pt-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className="flex w-[72px] flex-col items-center gap-1"
              >
                <img
                  src={isActive ? item.chosen : item.notChosen}
                  alt=""
                  className={
                    item.id === 'dashboard'
                      ? 'h-[37px] w-[38px] object-contain'
                      : item.id === 'profile'
                        ? 'h-[29px] w-[29px] object-contain'
                        : 'h-[27px] w-[27px] object-contain'
                  }
                />
                <span
                  className={`text-[12px] leading-tight ${isActive ? 'text-[#60d57c]' : 'text-[#0d3b2e]'
                    }`}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
