export type ProfileAward = {
  id: string
  title: string
  summary: string
  howToAchieve: string
  earned: boolean
  earnedAt?: string
  progress?: number
  target?: number
  tier: 'bronze' | 'silver' | 'gold'
}

export type ProfileAnalytics = {
  totalKgRecycled: number
  totalDeposits: number
  depositsThisMonth: number
  kgThisMonth: number
  kgLastMonth: number
  plasticKg: number
  paperKg: number
  metalKg: number
  glassKg: number
  currentStreakDays: number
  weeklyKg: number[]
}

export type ProfileAccount = {
  firstName: string
  lastName: string
  email: string
  phone: string
  gender: string
  birthdate: string
  barangay: string
}

export const MOCK_PROFILE_ACCOUNT: ProfileAccount = {
  firstName: 'Maria',
  lastName: 'Santos',
  email: 'maria.santos@example.com',
  phone: '+639171234567',
  gender: 'Female',
  birthdate: '1998-04-12',
  barangay: 'Bel-Air, Makati',
}

export const MOCK_PROFILE_AWARDS: ProfileAward[] = [
  {
    id: 'first-deposit',
    title: 'First Drop',
    summary: 'Log your first verified deposit at a Salinlahi bin.',
    howToAchieve:
      'Scan the QR code at any Salinlahi smart bin after dropping recyclables. Your first verified deposit unlocks this award.',
    earned: true,
    earnedAt: '2026-05-10',
    tier: 'bronze',
  },
  {
    id: 'week-streak',
    title: '7-Day Streak',
    summary: 'Deposit on seven consecutive days.',
    howToAchieve:
      'Visit a Salinlahi bin and scan at least once per day for seven days in a row. Missing a day resets the streak.',
    earned: true,
    earnedAt: '2026-05-20',
    tier: 'silver',
  },
  {
    id: 'community-champion',
    title: 'Community Champion',
    summary: 'Join your barangay and contribute to the leaderboard.',
    howToAchieve:
      'Affiliate with your barangay in the Community tab, then log verified deposits that count toward your barangay total.',
    earned: false,
    progress: 0,
    target: 1,
    tier: 'gold',
  },
  {
    id: 'recycle-50kg',
    title: '50 kg Club',
    summary: 'Recycle 50 kg of verified waste.',
    howToAchieve:
      'Keep depositing sorted recyclables at Salinlahi bins. Every scanned drop adds to your lifetime kilogram total.',
    earned: false,
    progress: 38.4,
    target: 50,
    tier: 'gold',
  },
  {
    id: 'sort-master',
    title: 'Sort Master',
    summary: 'Complete 20 deposits with clean, sorted materials.',
    howToAchieve:
      'Separate plastic, paper, and metal before each drop. Deposits flagged as properly sorted count toward this award.',
    earned: false,
    progress: 14,
    target: 20,
    tier: 'silver',
  },
  {
    id: 'monthly-top-10',
    title: 'Top 10 Contributor',
    summary: 'Rank in the top 10 depositors in your barangay this month.',
    howToAchieve:
      'Deposit consistently throughout the month. Rankings reset on the first day of each month.',
    earned: false,
    progress: 6,
    target: 10,
    tier: 'gold',
  },
]

export const MOCK_PROFILE_ANALYTICS: ProfileAnalytics = {
  totalKgRecycled: 38.4,
  totalDeposits: 47,
  depositsThisMonth: 12,
  kgThisMonth: 9.8,
  kgLastMonth: 7.2,
  plasticKg: 18.2,
  paperKg: 10.5,
  metalKg: 6.1,
  glassKg: 3.6,
  currentStreakDays: 4,
  weeklyKg: [1.2, 2.4, 0.8, 3.1, 1.5, 0.6, 0.2],
}

export function formatProfileDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
