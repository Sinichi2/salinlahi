import { useMemo, useState } from 'react'
import {
  formatProfileDate,
  MOCK_PROFILE_AWARDS,
  type ProfileAward,
} from '../../../data/profile.mockdata'
import { BottomSheet } from '../../../components/main/bottom-sheet'
import { ProfileSubpage } from './profile.ui'

const TIER_STYLES = {
  bronze: { ring: '#cd7f32', fill: '#cd7f32' },
  silver: { ring: '#9ca3af', fill: '#c0c0c0' },
  gold: { ring: '#60d57c', fill: '#f5c542' },
} as const

function AwardBadge({
  tier,
  earned,
  size = 48,
}: {
  tier: ProfileAward['tier']
  earned: boolean
  size?: number
}) {
  const colors = TIER_STYLES[tier]
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle
        cx="24"
        cy="24"
        r="22"
        stroke={earned ? colors.ring : '#0d3b2e'}
        strokeWidth="2"
        fill={earned ? `${colors.fill}33` : '#fff3ef'}
        opacity={earned ? 1 : 0.35}
      />
      <path
        d="M24 10 L28 18 L36 19 L30 25 L32 33 L24 29 L16 33 L18 25 L12 19 L20 18 Z"
        fill={earned ? colors.fill : 'none'}
        stroke={earned ? colors.ring : '#0d3b2e'}
        strokeWidth="1.5"
        opacity={earned ? 1 : 0.4}
      />
    </svg>
  )
}

function ProgressRing({ percent }: { percent: number }) {
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percent / 100) * circumference

  return (
    <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden>
      <circle cx="44" cy="44" r={radius} stroke="#0d3b2e20" strokeWidth="8" fill="none" />
      <circle
        cx="44"
        cy="44"
        r={radius}
        stroke="#60d57c"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 44 44)"
      />
      <text
        x="44"
        y="48"
        textAnchor="middle"
        className="fill-[#0d3b2e] text-[14px] font-medium"
      >
        {percent}%
      </text>
    </svg>
  )
}

function awardProgress(award: ProfileAward): number | null {
  if (award.earned || award.progress === undefined || !award.target) return null
  return Math.min(100, Math.round((award.progress / award.target) * 100))
}

function AwardDetailSheet({
  award,
  onClose,
}: {
  award: ProfileAward
  onClose: () => void
}) {
  const progress = awardProgress(award)

  return (
    <BottomSheet ariaLabel={award.title} onClose={onClose}>
      <div className="flex items-start gap-4">
        <AwardBadge tier={award.tier} earned={award.earned} size={56} />
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            {award.earned ? 'Earned' : 'Locked'} · {award.tier}
          </p>
          <h2 className="mt-1 text-lg text-[#0d3b2e]">{award.title}</h2>
          <p className="mt-1 text-sm text-[#0d3b2e]/70">{award.summary}</p>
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

      {!award.earned && progress !== null && award.progress !== undefined && award.target ? (
        <div className="mt-4 rounded-[12px] bg-[#fff3ef] px-4 py-3">
          <div className="flex items-center justify-between text-sm text-[#0d3b2e]">
            <span>Your progress</span>
            <span className="text-[#60d57c]">
              {award.progress} / {award.target}
            </span>
          </div>
          <div className="mt-2 h-2.5 rounded-full bg-[#0d3b2e]/10">
            <div
              className="h-full rounded-full bg-[#60d57c]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      <div className="mt-4 rounded-[12px] bg-[#fff3ef] px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
          How to achieve
        </p>
        <p className="mt-2 text-sm leading-relaxed text-[#0d3b2e]/80">
          {award.howToAchieve}
        </p>
      </div>

      {award.earned && award.earnedAt ? (
        <p className="mt-3 text-xs text-[#60d57c]">
          Unlocked on {formatProfileDate(award.earnedAt)}
        </p>
      ) : null}
    </BottomSheet>
  )
}

export default function ProfileAwardsPage({ onBack }: { onBack: () => void }) {
  const [selectedAward, setSelectedAward] = useState<ProfileAward | null>(null)
  const earnedCount = MOCK_PROFILE_AWARDS.filter((award) => award.earned).length
  const total = MOCK_PROFILE_AWARDS.length
  const percent = Math.round((earnedCount / total) * 100)

  const nextAward = useMemo(
    () =>
      MOCK_PROFILE_AWARDS.find((award) => !award.earned && awardProgress(award) !== null) ??
      MOCK_PROFILE_AWARDS.find((award) => !award.earned),
    [],
  )

  return (
    <ProfileSubpage title="Awards" onBack={onBack}>
      <section className="mb-5 flex items-center gap-4 rounded-[20px] bg-[#0d3b2e] px-4 py-4 text-[#fcfcfc] shadow-[3px_3px_8px_0px_rgba(48,31,83,0.12)]">
        <ProgressRing percent={percent} />
        <div>
          <p className="text-xs uppercase tracking-wide text-[#60d57c]">Your collection</p>
          <p className="mt-1 text-2xl">
            {earnedCount} <span className="text-base text-[#fcfcfc]/70">/ {total} unlocked</span>
          </p>
          <p className="mt-1 text-sm text-[#fcfcfc]/75">
            Keep recycling to earn the rest.
          </p>
        </div>
      </section>

      {nextAward ? (
        <button
          type="button"
          onClick={() => setSelectedAward(nextAward)}
          className="mb-5 w-full rounded-[20px] border border-[#60d57c]/40 bg-gradient-to-br from-[#60d57c]/25 to-white px-4 py-4 text-left shadow-[2px_2px_8px_0px_rgba(48,31,83,0.08)] transition-all duration-200 active:scale-[0.99]"
        >
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            Up next
          </p>
          <div className="mt-2 flex items-center gap-3">
            <AwardBadge tier={nextAward.tier} earned={false} />
            <div className="min-w-0 flex-1">
              <p className="text-base text-[#0d3b2e]">{nextAward.title}</p>
              <p className="mt-0.5 text-xs text-[#0d3b2e]/70">{nextAward.summary}</p>
              {awardProgress(nextAward) !== null ? (
                <p className="mt-1 text-xs font-medium text-[#60d57c]">
                  {awardProgress(nextAward)}% complete
                </p>
              ) : null}
            </div>
          </div>
        </button>
      ) : null}

      <p className="mb-3 text-xs uppercase tracking-wide text-[#0d3b2e]/60">
        All awards
      </p>

      <div className="grid grid-cols-2 gap-3">
        {MOCK_PROFILE_AWARDS.map((award) => {
          const progress = awardProgress(award)
          return (
            <button
              key={award.id}
              type="button"
              onClick={() => setSelectedAward(award)}
              className={`flex flex-col items-center rounded-[15px] px-3 py-4 text-center transition-all duration-200 active:scale-[0.99] ${award.earned
                ? 'bg-gradient-to-b from-[#60d57c]/30 to-white ring-1 ring-[#60d57c]/50'
                : 'bg-white shadow-[2px_2px_6px_0px_rgba(48,31,83,0.05)]'
                }`}
            >
              <AwardBadge tier={award.tier} earned={award.earned} />
              <p className="mt-2 text-[10px] uppercase tracking-wide text-[#0d3b2e]/50">
                {award.earned ? 'Earned' : 'Locked'}
              </p>
              <p className="mt-1 text-sm leading-tight text-[#0d3b2e]">{award.title}</p>
              {!award.earned && progress !== null ? (
                <p className="mt-2 text-[10px] text-[#60d57c]">{progress}%</p>
              ) : null}
            </button>
          )
        })}
      </div>

      {selectedAward ? (
        <AwardDetailSheet award={selectedAward} onClose={() => setSelectedAward(null)} />
      ) : null}
    </ProfileSubpage>
  )
}
