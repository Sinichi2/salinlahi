export const POINTS_PER_PESO = 100

export type QuestType = 'daily' | 'weekly'

export type DashboardQuest = {
  id: string
  type: QuestType
  title: string
  description: string
  progress: number
  target: number
  rewardPoints: number
  timeLeftLabel?: string
}

export type NearestBinInfo = {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  distanceMeters: number
}

export type DashboardData = {
  points: number
  nearestBin: NearestBinInfo
  featuredQuest: DashboardQuest
}

export type BinDetail = {
  name: string
  address: string
  hours?: string
  accepts?: string[]
  status?: 'open' | 'full' | 'maintenance'
}

export const MOCK_BIN_DETAILS: Record<string, BinDetail> = {
  'bin-1': {
    name: 'Greenway Drop Point',
    address: 'R. Salas St',
    hours: '6:00 AM – 9:00 PM',
    accepts: ['Plastic', 'Paper', 'Metal'],
    status: 'open',
  },
  'bin-2': {
    name: 'Community Recycle Bin',
    address: 'San Agustin St',
    hours: '7:00 AM – 8:00 PM',
    accepts: ['Plastic', 'Glass'],
    status: 'open',
  },
  'bin-3': {
    name: 'Ayala Ave Recycle Hub',
    address: 'Ayala Ave corner Paseo de Roxas',
    hours: '24 hours',
    accepts: ['Plastic', 'Paper', 'Metal', 'Glass'],
    status: 'open',
  },
  'bin-4': {
    name: 'Park Town Bin Station',
    address: 'Legazpi Village',
    hours: '8:00 AM – 7:00 PM',
    accepts: ['Paper', 'Metal'],
    status: 'open',
  },
  'bin-5': {
    name: 'Makati Central Depot',
    address: 'Sen. Gil Puyat Ave',
    hours: '6:00 AM – 10:00 PM',
    accepts: ['Plastic', 'Paper', 'Metal', 'Glass'],
    status: 'full',
  },
  'bin-6': {
    name: 'Valero Street Bin',
    address: 'Valero St',
    hours: '7:00 AM – 9:00 PM',
    accepts: ['Plastic', 'Paper'],
    status: 'open',
  },
  'bin-7': {
    name: 'Vidyalaya Eco Point',
    address: 'Near Kendriya Vidyalaya',
    hours: '8:00 AM – 6:00 PM',
    accepts: ['Plastic', 'Glass'],
    status: 'maintenance',
  },
  'bin-8': {
    name: 'Roxas Blvd Collection',
    address: 'Roxas Blvd',
    hours: '24 hours',
    accepts: ['Plastic', 'Paper', 'Metal'],
    status: 'open',
  },
}

export const MOCK_DASHBOARD_QUESTS: DashboardQuest[] = [
  {
    id: 'quest-daily-deposits',
    type: 'daily',
    title: 'Deposit 5 items today',
    description: 'Drop recyclable waste at any Salinlahi bin.',
    progress: 4,
    target: 5,
    rewardPoints: 50,
  },
  {
    id: 'quest-weekly-kg',
    type: 'weekly',
    title: 'Recycle 20 kg this week',
    description: 'Every kilogram you recycle earns bonus points.',
    progress: 18,
    target: 20,
    rewardPoints: 200,
    timeLeftLabel: '3 days left',
  },
  {
    id: 'quest-daily-scan',
    type: 'daily',
    title: 'Scan 3 bin QR codes',
    description: 'Use the scanner when you deposit waste.',
    progress: 2,
    target: 3,
    rewardPoints: 30,
  },
]

export const MOCK_USER_POINTS = 2450
export const MOCK_POINTS_THIS_WEEK = 320
export const MOCK_DEPOSITS_THIS_MONTH = 14
export const MOCK_LIFETIME_POINTS = 8920

export function sortBinsByDistance(
  userPosition: { lat: number; lng: number },
  bins: { id: string; lat: number; lng: number }[],
): NearestBinInfo[] {
  return bins
    .map((bin) => {
      const details = MOCK_BIN_DETAILS[bin.id] ?? {
        name: 'Salinlahi Bin',
        address: 'Near you',
      }
      return {
        id: bin.id,
        name: details.name,
        address: details.address,
        lat: bin.lat,
        lng: bin.lng,
        distanceMeters: distanceMeters(userPosition, bin),
      }
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
}

export function pointsToPesos(points: number): number {
  return points / POINTS_PER_PESO
}

export function formatPesos(amount: number): string {
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function distanceMeters(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): number {
  const earthRadius = 6371000
  const toRad = (value: number) => (value * Math.PI) / 180
  const dLat = toRad(to.lat - from.lat)
  const dLng = toRad(to.lng - from.lng)
  const lat1 = toRad(from.lat)
  const lat2 = toRad(to.lat)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return earthRadius * c
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m away`
  }
  return `${(meters / 1000).toFixed(1)} km away`
}

export function findNearestBin(
  userPosition: { lat: number; lng: number },
  bins: { id: string; lat: number; lng: number }[],
): NearestBinInfo | null {
  if (bins.length === 0) return null

  let nearest = bins[0]
  let nearestDistance = distanceMeters(userPosition, nearest)

  for (const bin of bins.slice(1)) {
    const distance = distanceMeters(userPosition, bin)
    if (distance < nearestDistance) {
      nearest = bin
      nearestDistance = distance
    }
  }

  const details = MOCK_BIN_DETAILS[nearest.id] ?? {
    name: 'Salinlahi Bin',
    address: 'Near you',
  }

  return {
    id: nearest.id,
    name: details.name,
    address: details.address,
    lat: nearest.lat,
    lng: nearest.lng,
    distanceMeters: nearestDistance,
  }
}

export function getWeeklyQuest(quests: DashboardQuest[]): DashboardQuest | null {
  return quests.find((quest) => quest.type === 'weekly') ?? null
}

export function getFeaturedQuest(quests: DashboardQuest[]): DashboardQuest | null {
  const incomplete = quests.filter((quest) => quest.progress < quest.target)
  if (incomplete.length === 0) return null

  const nearComplete = incomplete.filter(
    (quest) => quest.progress / quest.target >= 0.6,
  )
  const pool = nearComplete.length > 0 ? nearComplete : incomplete

  return pool.sort(
    (a, b) => b.progress / b.target - a.progress / a.target,
  )[0]
}
