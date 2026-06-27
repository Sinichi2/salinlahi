import { useEffect, useMemo, useState } from 'react'
import coloredTrashBin from '../../assets/maps/trashbins/maps.colored_trashbin.svg'
import {
  formatDistance,
  formatPesos,
  getFeaturedQuest,
  getWeeklyQuest,
  MOCK_BIN_DETAILS,
  MOCK_DASHBOARD_QUESTS,
  MOCK_DEPOSITS_THIS_MONTH,
  MOCK_LIFETIME_POINTS,
  MOCK_POINTS_THIS_WEEK,
  MOCK_USER_POINTS,
  POINTS_PER_PESO,
  pointsToPesos,
  sortBinsByDistance,
  type DashboardQuest,
  type NearestBinInfo,
} from '../../data/dashboard.mockdata'

import { createMockBinsAround } from '../../data/trashbin.mockdata'
import { BottomSheet } from '../../components/main/bottom-sheet'
import { CashoutSheet } from '../../components/main/cashout-sheet'
import { BinStatusBadge } from './dashboard/BinStatusBadge.dashboard'
const DEFAULT_CENTER = { lat: 14.5547, lng: 121.0244 }
const NEARBY_BIN_LIMIT = 4

type DashboardPageProps = {
  onNavigateToBin?: (binId: string) => void
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[160px] rounded-[12px] bg-[#fcfcfc]/10 px-3 py-3 text-center ">
      <p className="text-[12px] uppercase tracking-wide text-[#fcfcfc]/60">{label}</p>
      <p className="mt-1 text-sm leading-snug text-[#fcfcfc]">{value}</p>
    </div>
  )
}

function PointsCard({
  points,
  pointsThisWeek,
  depositsThisMonth,
  lifetimePoints,
  onCashOut,
}: {
  points: number
  pointsThisWeek: number
  depositsThisMonth: number
  lifetimePoints: number
  onCashOut: () => void
}) {
  const pesoValue = pointsToPesos(points)
  const lifetimePesos = formatPesos(pointsToPesos(lifetimePoints))

  return (
    <section
      className="rounded-[20px] bg-[#0d3b2e] px-5 py-5 text-[#fcfcfc] shadow-[3px_3px_8px_0px_rgba(48,31,83,0.12)]"
      aria-label="Points balance"
    >
      <div className="flex items-stretch justify-between gap-4">
        {/* Your balance section */}
        <div className="flex flex-1 flex-col justify-center rounded-[12px] bg-[#fcfcfc]/10 px-4 py-4">
          <p className="text-sm text-[#fcfcfc]/80">Your balance</p>
          <p className="mt-1 text-[40px] leading-none">{points.toLocaleString()}</p>
          <p className="mt-1 text-sm text-[#60d57c]">points</p>
        </div>
        {/* This week and month stats section */}
        <div className="flex shrink-0 flex-col justify-between gap-2.5">
          <StatPill label="This week" value={`+${pointsThisWeek} pts`} />
          <StatPill label="This month" value={`${depositsThisMonth} deposits`} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-[15px] bg-[#fcfcfc]/10 p-4">
        {/* Peso equivalent section */}
        <div>
          <p className="text-xs text-[#fcfcfc]/70">Peso equivalent</p>
          <p className="mt-1 text-2xl text-[#60d57c]">{formatPesos(pesoValue)}</p>
          <p className="mt-2 text-[10px] text-[#fcfcfc]/55">
            {POINTS_PER_PESO} points = ₱1.00
          </p>
        </div>
        {/* Lifetime earnings */}
        <div className="flex flex-col justify-between border-l border-[#fcfcfc]/15 pl-4">
          <div>
            <p className="text-xs text-[#fcfcfc]/70">Lifetime earned</p>
            <p className="mt-1 text-lg text-[#fcfcfc]">
              {lifetimePoints.toLocaleString()} pts
            </p>
            <p className="text-xs text-[#60d57c]">{lifetimePesos}</p>
          </div>
        </div>
      </div>
      {/* Cash out button */}
      <button
        type="button"
        onClick={onCashOut}
        className="mt-4 h-[44px] w-full rounded-[15px] bg-[#60d57c] text-sm font-medium text-[#0d3b2e] transition-all duration-200 hover:bg-[#60d57c]/90 active:scale-[0.98]"
      >
        Cash out
      </button>
    </section>
  )
}

function BinDetailSheet({
  bin,
  onClose,
  onNavigate,
}: {
  bin: NearestBinInfo
  onClose: () => void
  onNavigate?: () => void
}) {
  const details = MOCK_BIN_DETAILS[bin.id]

  return (
    <BottomSheet ariaLabel={`${bin.name} details`} onClose={onClose}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <img src={coloredTrashBin} alt="" className="h-12 w-12 shrink-0" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg text-[#0d3b2e]">{bin.name}</h2>
              <BinStatusBadge status={details?.status} />
            </div>
            <p className="mt-1 text-sm text-[#0d3b2e]/70">{bin.address}</p>
            <p className="mt-1 text-sm text-[#60d57c]">
              {formatDistance(bin.distanceMeters)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d3b2e]/5 text-[#0d3b2e]"
        >
          ×
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-[12px] bg-[#fff3ef] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-[#0d3b2e]/50">
            Hours
          </p>
          <p className="mt-0.5 text-[#0d3b2e]">{details?.hours ?? '—'}</p>
        </div>
        <div className="rounded-[12px] bg-[#fff3ef] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-[#0d3b2e]/50">
            Accepts
          </p>
          <p className="mt-0.5 text-[#0d3b2e]">
            {details?.accepts?.join(', ') ?? 'Mixed recyclables'}
          </p>
        </div>
      </div>

      {onNavigate ? (
        <button
          type="button"
          onClick={onNavigate}
          className="mt-4 flex h-[44px] w-full items-center justify-center gap-2 rounded-[15px] bg-[#0d3b2e] text-sm text-[#fcfcfc] transition-all duration-200 hover:bg-[#0d3b2e]/90 active:scale-[0.98]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path
              d="M8 2V14M8 14L3 9M8 14L13 9"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Navigate to bin
        </button>
      ) : null}
    </BottomSheet>
  )
}

function NearbyBinsSection({
  bins,
  onSelectBin,
}: {
  bins: NearestBinInfo[]
  onSelectBin: (bin: NearestBinInfo) => void
}) {
  return (
    <section className="rounded-[20px] bg-white px-5 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
      <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
        Nearby bins
      </p>
      <p className="mt-1 text-sm text-[#0d3b2e]/70">
        Tap a bin for details and navigation.
      </p>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {bins.map((bin, index) => (
          <button
            key={bin.id}
            type="button"
            onClick={() => onSelectBin(bin)}
            className="flex min-w-[140px] shrink-0 flex-col rounded-[15px] border border-[#0d3b2e]/10 bg-[#fff3ef]/60 px-3 py-3 text-left transition-all duration-200 hover:border-[#60d57c]/50 hover:bg-[#fff3ef] active:scale-[0.98]"
          >
            <div className="flex items-center justify-between gap-2">
              <img src={coloredTrashBin} alt="" className="h-8 w-8" />
              {index === 0 ? (
                <span className="rounded-full bg-[#60d57c]/25 px-2 py-0.5 text-[9px] text-[#0d3b2e]">
                  Nearest
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-sm leading-tight text-[#0d3b2e]">{bin.name}</p>
            <p className="mt-1 text-xs text-[#60d57c]">
              {formatDistance(bin.distanceMeters)}
            </p>
          </button>
        ))}
      </div>
    </section>
  )
}

function QuestDetailSheet({
  quest,
  onClose,
  onAction,
}: {
  quest: DashboardQuest
  onClose: () => void
  onAction?: () => void
}) {
  const progressRatio = Math.min(quest.progress / quest.target, 1)
  const percent = Math.round(progressRatio * 100)
  const remaining = quest.target - quest.progress
  const typeLabel = quest.type === 'daily' ? 'Daily quest' : 'Weekly quest'

  return (
    <BottomSheet ariaLabel={quest.title} onClose={onClose}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            {typeLabel}
          </p>
          <h2 className="mt-1 text-lg text-[#0d3b2e]">{quest.title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d3b2e]/5 text-[#0d3b2e]"
        >
          ×
        </button>
      </div>

      <p className="mt-2 text-sm text-[#0d3b2e]/70">{quest.description}</p>

      <div className="mt-4 rounded-[12px] bg-[#fff3ef] px-4 py-3">
        <div className="flex items-center justify-between text-sm text-[#0d3b2e]">
          <span>{quest.progress} / {quest.target}</span>
          <span className="text-[#60d57c]">{percent}%</span>
        </div>
        <div className="mt-2 h-2.5 rounded-full bg-[#0d3b2e]/10">
          <div
            className="h-full rounded-full bg-[#60d57c] transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[#0d3b2e]/60">
          {remaining > 0
            ? `${remaining} more to earn +${quest.rewardPoints} pts`
            : 'Quest complete!'}
          {quest.timeLeftLabel ? ` · ${quest.timeLeftLabel}` : ''}
        </p>
      </div>

      {onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 h-[44px] w-full rounded-[15px] bg-[#0d3b2e] text-sm text-[#fcfcfc] transition-all duration-200 hover:bg-[#0d3b2e]/90 active:scale-[0.98]"
        >
          {quest.type === 'weekly' ? 'Continue weekly quest' : 'Continue quest'}
        </button>
      ) : null}
    </BottomSheet>
  )
}

function QuestCard({
  quest,
  onWeeklyAction,
}: {
  quest: DashboardQuest
  onWeeklyAction?: (quest: DashboardQuest) => void
}) {
  const progressRatio = Math.min(quest.progress / quest.target, 1)
  const percent = Math.round(progressRatio * 100)
  const typeLabel = quest.type === 'daily' ? 'Daily quest' : 'Weekly quest'

  return (
    <section className="rounded-[20px] bg-white px-5 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
          {typeLabel}
        </p>
        <span className="rounded-full bg-[#60d57c]/20 px-3 py-1 text-xs text-[#0d3b2e]">
          +{quest.rewardPoints} pts
        </span>
      </div>
      <h2 className="mt-2 text-lg text-[#0d3b2e]">{quest.title}</h2>
      <p className="mt-1 text-sm text-[#0d3b2e]/70">{quest.description}</p>

      <div className="mt-4">
        <div className="flex items-center justify-between text-sm text-[#0d3b2e]">
          <span>{quest.progress} / {quest.target}</span>
          <span className="text-[#60d57c]">{percent}%</span>
        </div>
        <div className="mt-2 h-2.5 rounded-full bg-[#0d3b2e]/10">
          <div
            className="h-full rounded-full bg-[#60d57c] transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[#0d3b2e]/60">
          Almost there — keep going!
          {quest.timeLeftLabel ? ` · ${quest.timeLeftLabel}` : ''}
        </p>
      </div>

      {quest.type === 'weekly' && onWeeklyAction ? (
        <button
          type="button"
          onClick={() => onWeeklyAction(quest)}
          className="mt-4 h-[40px] w-full rounded-[15px] border border-[#0d3b2e] text-sm text-[#0d3b2e] transition-all duration-200 hover:bg-[#0d3b2e]/5 active:scale-[0.98]"
        >
          View weekly progress
        </button>
      ) : null}
    </section>
  )
}

export default function DashboardPage({ onNavigateToBin }: DashboardPageProps) {
  const [userPosition, setUserPosition] = useState(DEFAULT_CENTER)
  const [selectedBin, setSelectedBin] = useState<NearestBinInfo | null>(null)
  const [weeklyQuestSheet, setWeeklyQuestSheet] = useState<DashboardQuest | null>(null)
  const [cashoutOpen, setCashoutOpen] = useState(false)

  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      () => {
        setUserPosition(DEFAULT_CENTER)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }, [])

  const nearbyBins = useMemo(() => {
    const bins = createMockBinsAround(userPosition)
    return sortBinsByDistance(userPosition, bins).slice(0, NEARBY_BIN_LIMIT)
  }, [userPosition])

  const featuredQuest = useMemo(
    () => getFeaturedQuest(MOCK_DASHBOARD_QUESTS),
    [],
  )

  const weeklyQuest = useMemo(() => getWeeklyQuest(MOCK_DASHBOARD_QUESTS), [])

  const displayQuest =
    featuredQuest?.type === 'weekly' ? featuredQuest : weeklyQuest ?? featuredQuest

  const handleNavigateToBin = (bin: NearestBinInfo) => {
    setSelectedBin(null)
    onNavigateToBin?.(bin.id)
  }

  const handleWeeklyQuestAction = (quest: DashboardQuest) => {
    setWeeklyQuestSheet(quest)
  }

  const handleWeeklyQuestContinue = () => {
    setWeeklyQuestSheet(null)
    const nearest = nearbyBins[0]
    if (nearest) {
      onNavigateToBin?.(nearest.id)
    }
  }

  return (
    <div className="h-full overflow-y-auto bg-[#fff3ef] px-5 pb-32 pt-8 font-agrandir text-[#0d3b2e]">
      <header className="mb-6">
        <h1 className="text-[32px] leading-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-[#0d3b2e]/70">
          Track your rewards, bins, and quests.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <PointsCard
          points={MOCK_USER_POINTS}
          pointsThisWeek={MOCK_POINTS_THIS_WEEK}
          depositsThisMonth={MOCK_DEPOSITS_THIS_MONTH}
          lifetimePoints={MOCK_LIFETIME_POINTS}
          onCashOut={() => setCashoutOpen(true)}
        />

        {nearbyBins.length > 0 ? (
          <NearbyBinsSection
            bins={nearbyBins}
            onSelectBin={setSelectedBin}
          />
        ) : (
          <section className="rounded-[20px] bg-white px-5 py-4 text-sm text-[#0d3b2e]/70 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
            No bins found near your location.
          </section>
        )}

        {displayQuest ? (
          <QuestCard
            quest={displayQuest}
            onWeeklyAction={handleWeeklyQuestAction}
          />
        ) : (
          <section className="rounded-[20px] bg-white px-5 py-4 text-sm text-[#0d3b2e]/70 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
            All quests completed. Great work!
          </section>
        )}
      </div>

      {selectedBin ? (
        <BinDetailSheet
          bin={selectedBin}
          onClose={() => setSelectedBin(null)}
          onNavigate={() => handleNavigateToBin(selectedBin)}
        />
      ) : null}

      {weeklyQuestSheet ? (
        <QuestDetailSheet
          quest={weeklyQuestSheet}
          onClose={() => setWeeklyQuestSheet(null)}
          onAction={handleWeeklyQuestContinue}
        />
      ) : null}

      {cashoutOpen ? (
        <CashoutSheet
          points={MOCK_USER_POINTS}
          onClose={() => setCashoutOpen(false)}
        />
      ) : null}
    </div>
  )
}
