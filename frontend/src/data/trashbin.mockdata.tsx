export type TrashBin = {
  id: string
  lat: number
  lng: number
}

/** Relative offsets (~300–800 m) from the user's position — not fixed world coordinates. */
export const MOCK_BIN_OFFSETS: { id: string; dLat: number; dLng: number }[] = [
  { id: 'bin-1', dLat: 0.0035, dLng: -0.0030 },
  { id: 'bin-2', dLat: -0.0025, dLng: -0.0055 },
  { id: 'bin-3', dLat: 0.0008, dLng: 0.0040 },
  { id: 'bin-4', dLat: 0.0050, dLng: 0.0055 },
  { id: 'bin-5', dLat: -0.0065, dLng: -0.0070 },
  { id: 'bin-6', dLat: 0.0015, dLng: -0.0015 },
  { id: 'bin-7', dLat: -0.0045, dLng: 0.0065 },
  { id: 'bin-8', dLat: 0.0040, dLng: -0.0045 },
]

export const NEAREST_BIN_ID = 'bin-3'
export const SPECIFIC_BIN_ID = 'bin-5'

export function createMockBinsAround(center: { lat: number; lng: number }): TrashBin[] {
  return MOCK_BIN_OFFSETS.map((offset) => ({
    id: offset.id,
    lat: center.lat + offset.dLat,
    lng: center.lng + offset.dLng,
  }))
}

export function buildRouteToBin(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  bend = 0.00025,
): { lat: number; lng: number }[] {
  const mid = {
    lat: (from.lat + to.lat) / 2 + bend,
    lng: (from.lng + to.lng) / 2 - bend,
  }
  return [
    from,
    {
      lat: from.lat + (mid.lat - from.lat) * 0.5,
      lng: from.lng + (mid.lng - from.lng) * 0.5,
    },
    mid,
    {
      lat: mid.lat + (to.lat - mid.lat) * 0.5,
      lng: mid.lng + (to.lng - mid.lng) * 0.5,
    },
    to,
  ]
}
