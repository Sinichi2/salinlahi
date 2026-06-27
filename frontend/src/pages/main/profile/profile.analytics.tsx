import { MOCK_PROFILE_ANALYTICS } from '../../../data/profile.mockdata'
import { formatKg } from '../../../data/community.mockdata'
import { ProfileSubpage } from './profile.ui'

const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const MATERIAL_COLORS: Record<string, string> = {
  Plastic: '#60d57c',
  Paper: '#0d3b2e',
  Metal: '#7cb89a',
  Glass: '#4a9e6f',
}

export default function ProfileAnalyticsPage({ onBack }: { onBack: () => void }) {
  const analytics = MOCK_PROFILE_ANALYTICS
  const categories = [
    { label: 'Plastic', kg: analytics.plasticKg },
    { label: 'Paper', kg: analytics.paperKg },
    { label: 'Metal', kg: analytics.metalKg },
    { label: 'Glass', kg: analytics.glassKg },
  ]
  const totalMaterialKg = categories.reduce((sum, item) => sum + item.kg, 0)
  const maxWeekly = Math.max(...analytics.weeklyKg, 0.1)
  const monthChange =
    analytics.kgLastMonth > 0
      ? Math.round(
          ((analytics.kgThisMonth - analytics.kgLastMonth) / analytics.kgLastMonth) *
            100,
        )
      : 0

  return (
    <ProfileSubpage title="Analytics" onBack={onBack}>
      <div className="flex flex-col gap-4">
        <section className="rounded-[20px] bg-[#0d3b2e] px-5 py-5 text-[#fcfcfc] shadow-[3px_3px_8px_0px_rgba(48,31,83,0.12)]">
          <p className="text-xs uppercase tracking-wide text-[#fcfcfc]/60">
            Lifetime impact
          </p>
          <p className="mt-2 text-[40px] leading-none text-[#60d57c]">
            {formatKg(analytics.totalKgRecycled)}
          </p>
          <p className="mt-1 text-sm text-[#fcfcfc]/75">verified waste recycled</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-[12px] bg-[#fcfcfc]/10 px-2 py-2 text-center">
              <p className="text-[10px] uppercase text-[#fcfcfc]/55">Deposits</p>
              <p className="mt-0.5 text-sm">{analytics.totalDeposits}</p>
            </div>
            <div className="rounded-[12px] bg-[#fcfcfc]/10 px-2 py-2 text-center">
              <p className="text-[10px] uppercase text-[#fcfcfc]/55">Streak</p>
              <p className="mt-0.5 text-sm">{analytics.currentStreakDays}d</p>
            </div>
            <div className="rounded-[12px] bg-[#fcfcfc]/10 px-2 py-2 text-center">
              <p className="text-[10px] uppercase text-[#fcfcfc]/55">This month</p>
              <p className="mt-0.5 text-sm">{analytics.depositsThisMonth}</p>
            </div>
          </div>
        </section>

        <section className="rounded-[20px] bg-white px-4 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
                This month
              </p>
              <p className="mt-1 text-2xl text-[#0d3b2e]">
                {formatKg(analytics.kgThisMonth)}
              </p>
            </div>
            <p
              className={`text-sm ${monthChange >= 0 ? 'text-[#60d57c]' : 'text-red-600'}`}
            >
              {monthChange >= 0 ? '+' : ''}
              {monthChange}% vs last month
            </p>
          </div>
          <p className="mt-1 text-xs text-[#0d3b2e]/60">
            Last month: {formatKg(analytics.kgLastMonth)}
          </p>
        </section>

        <section className="rounded-[20px] bg-white px-4 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            Last 7 days
          </p>
          <div className="mt-4 flex items-end justify-between gap-2 h-[120px]">
            {analytics.weeklyKg.map((kg, index) => {
              const height = Math.max(8, (kg / maxWeekly) * 100)
              return (
                <div key={WEEK_LABELS[index]} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[9px] text-[#60d57c]">{kg > 0 ? kg : ''}</span>
                  <div
                    className="w-full rounded-t-[6px] bg-[#60d57c] transition-all duration-300"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-[10px] text-[#0d3b2e]/50">
                    {WEEK_LABELS[index]}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="rounded-[20px] bg-white px-4 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            By material
          </p>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full">
            {categories.map((item) => (
              <div
                key={item.label}
                style={{
                  width: `${totalMaterialKg > 0 ? (item.kg / totalMaterialKg) * 100 : 0}%`,
                  backgroundColor: MATERIAL_COLORS[item.label],
                }}
              />
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3">
            {categories.map((item) => {
              const share =
                totalMaterialKg > 0
                  ? Math.round((item.kg / totalMaterialKg) * 100)
                  : 0
              return (
                <div key={item.label} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: MATERIAL_COLORS[item.label] }}
                    />
                    <span className="text-[#0d3b2e]">{item.label}</span>
                  </div>
                  <span className="text-[#0d3b2e]/70">
                    {formatKg(item.kg)} · {share}%
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="rounded-[20px] bg-[#fff3ef] px-4 py-4 ring-1 ring-[#0d3b2e]/10">
          <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
            Environmental note
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#0d3b2e]/80">
            Your {formatKg(analytics.totalKgRecycled)} of verified recycling keeps roughly{' '}
            {Math.round(analytics.totalKgRecycled * 2.1)} kg of CO₂ equivalent out of landfills
            — keep the streak going.
          </p>
        </section>
      </div>
    </ProfileSubpage>
  )
}
