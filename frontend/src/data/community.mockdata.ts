import { barangayIdFrom } from '../lib/barangay-geocode'

export type BarangayLeaderboardEntry = {
  id: string
  name: string
  city: string
  rank: number
  totalKg: number
  depositCount: number
  memberCount: number
}

export type BarangayContributor = {
  rank: number
  name: string
  totalKg: number
  depositCount: number
  isCurrentUser?: boolean
}

export type CommunityNewsItem = {
  id: string
  title: string
  summary: string
  body: string[]
  category: 'cleanliness' | 'competition' | 'announcement'
  publishedAt: string
}

export const MOCK_BARANGAY_LEADERBOARD: BarangayLeaderboardEntry[] = [
  {
    id: barangayIdFrom('Bel-Air', 'Makati'),
    name: 'Bel-Air',
    city: 'Makati',
    rank: 1,
    totalKg: 842.5,
    depositCount: 312,
    memberCount: 48,
  },
  {
    id: barangayIdFrom('Poblacion', 'Makati'),
    name: 'Poblacion',
    city: 'Makati',
    rank: 2,
    totalKg: 791.2,
    depositCount: 287,
    memberCount: 52,
  },
  {
    id: barangayIdFrom('San Lorenzo', 'Makati'),
    name: 'San Lorenzo',
    city: 'Makati',
    rank: 3,
    totalKg: 654.0,
    depositCount: 241,
    memberCount: 39,
  },
  {
    id: barangayIdFrom('Magallanes', 'Makati'),
    name: 'Magallanes',
    city: 'Makati',
    rank: 4,
    totalKg: 512.8,
    depositCount: 198,
    memberCount: 31,
  },
  {
    id: barangayIdFrom('Valenzuela', 'Makati'),
    name: 'Valenzuela',
    city: 'Makati',
    rank: 5,
    totalKg: 468.3,
    depositCount: 176,
    memberCount: 27,
  },
]

export const MOCK_COMMUNITY_NEWS: CommunityNewsItem[] = [
  {
    id: 'news-1',
    title: 'June barangay challenge is live',
    summary:
      'This month’s leaderboard tracks verified deposits from every kababayan in your barangay. Top three win bonus points.',
    body: [
      'Salinlahi’s June barangay challenge is now open. Every verified deposit made by users affiliated with your barangay counts toward the monthly total.',
      'The top three barangays on the leaderboard at the end of the month receive bonus points distributed among participating members. Keep scanning QR codes at Salinlahi bins after each drop to make sure your contribution is logged.',
      'Check the Community tab anytime to see where your barangay stands and encourage your neighbors to join.',
    ],
    category: 'competition',
    publishedAt: '2026-06-01',
  },
  {
    id: 'news-2',
    title: 'Sort before you drop',
    summary:
      'Separate plastic, paper, and metal at the bin to keep collections clean and help your barangay score faster.',
    body: [
      'Proper sorting at the bin keeps recyclable streams clean and reduces contamination. When materials are mixed, entire batches can be rejected and your barangay loses credit for those deposits.',
      'Before you scan, separate plastic bottles, paper, and metal into the correct compartments where the bin supports it. Rinse containers when possible and flatten boxes to save space.',
      'Clean, sorted deposits help your barangay climb the leaderboard faster and support local recycling partners.',
    ],
    category: 'cleanliness',
    publishedAt: '2026-05-28',
  },
  {
    id: 'news-3',
    title: 'New bins along Ayala corridor',
    summary:
      'Three Salinlahi smart bins are now active near Ayala Ave. Scan the QR code after every deposit to log your waste.',
    body: [
      'Three new Salinlahi smart bins are live along the Ayala corridor, expanding drop-off options for Makati residents and workers.',
      'Each bin supports QR verification. Open the Salinlahi scanner after your deposit so the weight and category are recorded to your account and your barangay total.',
      'Bin locations and hours are available on the Bin Map tab. Report full or offline bins through the in-app support channel so collections stay on schedule.',
    ],
    category: 'announcement',
    publishedAt: '2026-05-22',
  },
  {
    id: 'news-4',
    title: 'Weekly cleanup drive reminder',
    summary:
      'Join your barangay’s weekend cleanup. Deposits logged during the drive count toward this week’s competition.',
    body: [
      'Many partner barangays run weekend cleanup drives along streets, parks, and waterways. Salinlahi deposits made during official drive windows count toward weekly competition totals.',
      'Bring sorted recyclables to designated Salinlahi bins at the drive site and scan each deposit on the spot. Coordinators may announce temporary bonus multipliers for drive participants.',
      'Ask your barangay coordinator for this week’s schedule and meeting point, or watch the Community tab for drive announcements in your area.',
    ],
    category: 'cleanliness',
    publishedAt: '2026-05-18',
  },
]

export function formatKg(kg: number): string {
  return `${kg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`
}

export function formatNewsDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getNewsCategoryLabel(
  category: CommunityNewsItem['category'],
): string {
  if (category === 'competition') return 'Competition'
  if (category === 'cleanliness') return 'Cleanliness'
  return 'Announcement'
}

function normalizeCity(city: string): string {
  return city.replace(/\s*City$/i, '').trim()
}

export function getLeaderboardForCity(city: string): BarangayLeaderboardEntry[] {
  const normalized = normalizeCity(city)
  return MOCK_BARANGAY_LEADERBOARD.filter(
    (entry) => normalizeCity(entry.city) === normalized,
  ).map((entry, index) => ({ ...entry, rank: index + 1 }))
}

const CONTRIBUTOR_NAMES = [
  'Maria Santos',
  'Juan Dela Cruz',
  'Ana Reyes',
  'Carlo Mendoza',
  'Liza Villanueva',
  'Mark Tolentino',
  'Grace Lim',
  'Rafael Garcia',
  'Patricia Cruz',
  'Daniel Ramos',
]

function hashSeed(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash
}

/** ponytail: deterministic mock from barangay id until Supabase contributor view exists */
export function getTopContributorsForBarangay(
  barangayId: string,
  options?: { includeCurrentUser?: boolean },
): BarangayContributor[] {
  const seed = hashSeed(barangayId)
  const count = 8
  const contributors: BarangayContributor[] = Array.from({ length: count }, (_, index) => {
    const mix = (seed + index * 7919) >>> 0
    const nameIndex = mix % CONTRIBUTOR_NAMES.length
    const totalKg = Math.round((120 - index * 11 + (mix % 17)) * 10) / 10
    const depositCount = Math.max(8, 52 - index * 5 + (mix % 9))

    return {
      rank: index + 1,
      name: CONTRIBUTOR_NAMES[nameIndex]!,
      totalKg: Math.max(12, totalKg),
      depositCount,
    }
  })

  if (options?.includeCurrentUser) {
    const youRank = 3 + (seed % 3)
    const you: BarangayContributor = {
      rank: youRank,
      name: 'You',
      totalKg: Math.round((contributors[youRank - 2]?.totalKg ?? 80) * 0.92 * 10) / 10,
      depositCount: (contributors[youRank - 2]?.depositCount ?? 30) - 2,
      isCurrentUser: true,
    }
    contributors.splice(youRank - 1, 0, you)
    return contributors
      .slice(0, count)
      .sort((a, b) => b.totalKg - a.totalKg)
      .map((entry, index) => ({ ...entry, rank: index + 1 }))
  }

  return contributors
}
