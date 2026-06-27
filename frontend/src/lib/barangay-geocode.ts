export type UserPosition = {
  lat: number
  lng: number
}

export type BarangayOption = {
  id: string
  name: string
  city: string
  lat: number
  lng: number
  placeId?: string
}

export const DEFAULT_USER_CENTER: UserPosition = {
  lat: 14.5547,
  lng: 121.0244,
}

export function barangayIdFrom(name: string, city: string): string {
  const citySlug = city.toLowerCase().replace(/\s+/g, '-')
  const nameSlug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `brgy-${nameSlug}-${citySlug}`
}

function getComponent(
  components: google.maps.GeocoderAddressComponent[],
  ...types: string[]
): string | null {
  for (const type of types) {
    const match = components.find((component) => component.types.includes(type))
    if (match) return match.long_name
  }
  return null
}

export function parseGeocoderResult(
  result: google.maps.GeocoderResult,
): BarangayOption | null {
  const components = result.address_components
  const city =
    getComponent(components, 'locality', 'administrative_area_level_2') ?? 'Unknown'
  const barangay =
    getComponent(
      components,
      'sublocality_level_1',
      'neighborhood',
      'sublocality',
      'administrative_area_level_3',
    ) ?? null

  if (!barangay) return null

  const lat = result.geometry.location.lat()
  const lng = result.geometry.location.lng()

  return {
    id: barangayIdFrom(barangay, city),
    name: barangay,
    city,
    lat,
    lng,
    placeId: result.place_id,
  }
}

function geocode(
  geocoder: google.maps.Geocoder,
  request: google.maps.GeocoderRequest,
): Promise<google.maps.GeocoderResult[]> {
  return new Promise((resolve, reject) => {
    geocoder.geocode(request, (results, status) => {
      if (status === google.maps.GeocoderStatus.OK && results?.length) {
        resolve(results)
        return
      }
      reject(new Error(status))
    })
  })
}

function getPredictions(
  autocomplete: google.maps.places.AutocompleteService,
  request: google.maps.places.AutocompletionRequest,
): Promise<google.maps.places.AutocompletePrediction[]> {
  return new Promise((resolve, reject) => {
    autocomplete.getPlacePredictions(request, (predictions, status) => {
      if (
        status === google.maps.places.PlacesServiceStatus.OK &&
        predictions?.length
      ) {
        resolve(predictions)
        return
      }
      if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
        resolve([])
        return
      }
      reject(new Error(status))
    })
  })
}

export async function reverseGeocodeLocation(
  geocoder: google.maps.Geocoder,
  position: UserPosition,
): Promise<{ barangay: BarangayOption | null; city: string | null }> {
  try {
    const results = await geocode(geocoder, { location: position })
    const primary = results[0]
    if (!primary) return { barangay: null, city: null }

    const city =
      getComponent(
        primary.address_components,
        'locality',
        'administrative_area_level_2',
      ) ?? null

    const barangay = parseGeocoderResult(primary)
    return { barangay, city: barangay?.city ?? city }
  } catch {
    return { barangay: null, city: null }
  }
}

export async function searchBarangays(
  autocomplete: google.maps.places.AutocompleteService,
  geocoder: google.maps.Geocoder,
  query: string,
  city: string | null,
): Promise<BarangayOption[]> {
  const trimmed = query.trim()
  if (!trimmed) return []

  const input = city ? `${trimmed}, ${city}, Philippines` : `${trimmed}, Philippines`

  try {
    const predictions = await getPredictions(autocomplete, {
      input,
      componentRestrictions: { country: 'ph' },
      types: ['geocode'],
    })

    const barangays: BarangayOption[] = []

    for (const prediction of predictions.slice(0, 8)) {
      try {
        const results = await geocode(geocoder, { placeId: prediction.place_id })
        const parsed = results[0] ? parseGeocoderResult(results[0]) : null
        if (parsed) barangays.push(parsed)
      } catch {
        // skip failed place lookups
      }
    }

    return barangays
  } catch {
    return []
  }
}
