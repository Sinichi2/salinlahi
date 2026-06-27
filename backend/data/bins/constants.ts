export const MOCK_BIN_OFFSETS = [
  { id: 'bin-1', dLat: 0.0035, dLng: -0.0030 },
  { id: 'bin-2', dLat: -0.0025, dLng: -0.0055 },
  { id: 'bin-3', dLat: 0.0008, dLng: 0.0040 },
  { id: 'bin-4', dLat: 0.0050, dLng: 0.0055 },
  { id: 'bin-5', dLat: -0.0065, dLng: -0.0070 },
  { id: 'bin-6', dLat: 0.0015, dLng: -0.0015 },
  { id: 'bin-7', dLat: -0.0045, dLng: 0.0065 },
  { id: 'bin-8', dLat: 0.0040, dLng: -0.0045 },
] as const

export const MOCK_BIN_DETAILS: Record<
  string,
  { name: string; address: string; hours?: string; status?: string }
> = {
  'bin-1': { name: 'Greenway Drop Point', address: 'R. Salas St', hours: '6:00 AM – 9:00 PM', status: 'open' },
  'bin-2': { name: 'Community Recycle Bin', address: 'San Agustin St', hours: '7:00 AM – 8:00 PM', status: 'open' },
  'bin-3': { name: 'Ayala Ave Recycle Hub', address: 'Ayala Ave corner Paseo de Roxas', hours: '24 hours', status: 'open' },
  'bin-4': { name: 'Park Town Bin Station', address: 'Legazpi Village', hours: '8:00 AM – 7:00 PM', status: 'open' },
  'bin-5': { name: 'Makati Central Depot', address: 'Sen. Gil Puyat Ave', hours: '6:00 AM – 10:00 PM', status: 'full' },
  'bin-6': { name: 'Valero Street Bin', address: 'Valero St', hours: '7:00 AM – 9:00 PM', status: 'open' },
  'bin-7': { name: 'Vidyalaya Eco Point', address: 'Near Kendriya Vidyalaya', hours: '8:00 AM – 6:00 PM', status: 'maintenance' },
  'bin-8': { name: 'Roxas Blvd Collection', address: 'Roxas Blvd', hours: '24 hours', status: 'open' },
}

export function createBinsAround(center: { lat: number; lng: number }) {
  return MOCK_BIN_OFFSETS.map((offset) => ({
    id: offset.id,
    lat: center.lat + offset.dLat,
    lng: center.lng + offset.dLng,
  }))
}

function distanceMeters(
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
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m away`
  return `${(meters / 1000).toFixed(1)} km away`
}

export function findNearestBin(user: { lat: number; lng: number }) {
  const bins = createBinsAround(user)
  let nearest = bins[0]!
  let nearestDistance = distanceMeters(user, nearest)

  for (const bin of bins.slice(1)) {
    const distance = distanceMeters(user, bin)
    if (distance < nearestDistance) {
      nearest = bin
      nearestDistance = distance
    }
  }

  const details = MOCK_BIN_DETAILS[nearest.id] ?? { name: 'Salinlahi Bin', address: 'Near you' }
  return {
    id: nearest.id,
    name: details.name,
    address: details.address,
    hours: details.hours,
    status: details.status,
    lat: nearest.lat,
    lng: nearest.lng,
    distanceLabel: formatDistance(nearestDistance),
  }
}

export function formatNearestBinReply(bin: ReturnType<typeof findNearestBin>): string {
  const status =
    bin.status === 'full'
      ? ' (currently full — try another nearby bin)'
      : bin.status === 'maintenance'
        ? ' (under maintenance)'
        : ''
  return (
    `The nearest Salinlahi bin is **${bin.name}** at ${bin.address}, ${bin.distanceLabel}${status}.` +
    (bin.hours ? ` Hours: ${bin.hours}.` : '') +
    ' Open the Bin Map tab for directions.'
  ).replace(/\*\*/g, '')
}
