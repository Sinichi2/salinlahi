export type MapLatLng = { lat: number; lng: number }

export function fetchWalkingRoute(
  origin: MapLatLng,
  destination: MapLatLng,
): Promise<MapLatLng[] | null> {
  return new Promise((resolve) => {
    if (!window.google?.maps?.DirectionsService) {
      resolve(null)
      return
    }

    const service = new google.maps.DirectionsService()
    service.route(
      {
        origin,
        destination,
        travelMode: google.maps.TravelMode.WALKING,
      },
      (result, status) => {
        if (status !== google.maps.DirectionsStatus.OK || !result?.routes[0]) {
          resolve(null)
          return
        }

        const path: MapLatLng[] = []
        for (const leg of result.routes[0].legs) {
          for (const step of leg.steps) {
            for (const point of step.path) {
              path.push({ lat: point.lat(), lng: point.lng() })
            }
          }
        }

        resolve(path.length > 0 ? path : null)
      },
    )
  })
}
