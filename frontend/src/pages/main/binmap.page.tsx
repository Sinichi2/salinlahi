import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  APIProvider,
  APILoadingStatus,
  Map,
  Marker,
  Polygon,
  Polyline,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps'
import coloredTrashBin from '../../assets/maps/trashbins/maps.colored_trashbin.svg'
import nocolorTrashBin from '../../assets/maps/trashbins/maps.nocolor_trashbin.svg'
import {
  createMockBinsAround,
  NEAREST_BIN_ID,
  SPECIFIC_BIN_ID,
  type TrashBin,
} from '../../data/trashbin.mockdata'
import MapBinDetailCard, {
  type MapBinInfo,
} from '../../components/main/map-bin-detail-card'
import {
  distanceMeters,
  MOCK_BIN_DETAILS,
} from '../../data/dashboard.mockdata'
import {
  fetchWalkingRoute,
  type MapLatLng,
} from '../../lib/map-directions'
import type { BinNavigationRequest } from './main.types'
import { MAIN_NAV_RECENTER_BOTTOM } from '../../components/main/main-layout'

type BinMapMode = 'location' | 'nearest' | 'specific'

const DEFAULT_CENTER = { lat: 14.5547, lng: 121.0244 }

const SEARCH_LABELS: Record<BinMapMode, string> = {
  location: 'Set to your location...',
  nearest: 'Nearest Bin...',
  specific: 'Specific Bin Search',
}

const MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#f0f0f0' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9e9e9e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#fefefe' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
]

function getConePath(
  center: google.maps.LatLngLiteral,
  headingDeg: number,
): google.maps.LatLngLiteral[] {
  const length = 0.0012
  const halfSpreadDeg = 28
  const bearingRad = (headingDeg * Math.PI) / 180
  const latCos = Math.cos((center.lat * Math.PI) / 180)

  const project = (distance: number, offsetDeg: number) => {
    const rad = bearingRad + (offsetDeg * Math.PI) / 180
    return {
      lat: center.lat + distance * Math.cos(rad),
      lng: center.lng + (distance * Math.sin(rad)) / latCos,
    }
  }

  return [center, project(length, -halfSpreadDeg), project(length, halfSpreadDeg)]
}

function bearingDegrees(
  from: google.maps.LatLngLiteral,
  to: google.maps.LatLngLiteral,
): number {
  const lat1 = (from.lat * Math.PI) / 180
  const lat2 = (to.lat * Math.PI) / 180
  const dLng = ((to.lng - from.lng) * Math.PI) / 180
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  return (Math.atan2(y, x) * (180 / Math.PI) + 360) % 360
}

function getUserPinIcon(headingDeg: number): google.maps.Icon {
  const rotation = headingDeg - 180
  return {
    url:
      'data:image/svg+xml,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="45" height="45" viewBox="0 0 45 45" fill="none">
  <g transform="rotate(${rotation} 20.5 26)">
    <g filter="url(#filter0_d_50_844)">
      <path d="M8 20.5C8 13.5964 13.5964 8 20.5 8C27.4036 8 33 13.5964 33 20.5C33 27.4036 27.4036 33 20.5 33C13.5964 33 8 27.4036 8 20.5Z" fill="#0D3B2E"/>
    </g>
    <path d="M20.7407 42.6834L15.0188 35.4082L26.6941 35.5965L20.7407 42.6834Z" fill="#0D3B2E"/>
    <circle cx="20.5" cy="20.5" r="6.5" fill="white"/>
  </g>
  <defs>
    <filter id="filter0_d_50_844" x="0" y="0" width="45" height="45" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feFlood flood-opacity="0" result="BackgroundImageFix"/>
      <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
      <feOffset dx="2" dy="2"/>
      <feGaussianBlur stdDeviation="5"/>
      <feComposite in2="hardAlpha" operator="out"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.03 0"/>
      <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_50_844"/>
      <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_50_844" result="shape"/>
    </filter>
  </defs>
</svg>`,
      ),
    scaledSize: { width: 25, height: 35 } as google.maps.Size,
    anchor: { x: 12.5, y: 35 } as google.maps.Point,
  }
}

function useLiveUserLocation(defaultCenter: google.maps.LatLngLiteral) {
  const [position, setPosition] = useState(defaultCenter)
  const [heading, setHeading] = useState(180)
  const [hasLiveLocation, setHasLiveLocation] = useState(false)
  const lastPositionRef = useRef<google.maps.LatLngLiteral | null>(null)
  const headingRef = useRef(180)
  const deviceHeadingRef = useRef<number | null>(null)

  useEffect(() => {
    const onOrientation = (event: DeviceOrientationEvent) => {
      const iosHeading = (
        event as DeviceOrientationEvent & { webkitCompassHeading?: number }
      ).webkitCompassHeading
      let compassHeading: number | null = null
      if (typeof iosHeading === 'number') {
        compassHeading = iosHeading
      } else if (event.absolute && event.alpha != null) {
        compassHeading = (360 - event.alpha + 360) % 360
      }
      if (compassHeading == null) return

      deviceHeadingRef.current = compassHeading
      headingRef.current = compassHeading
      setHeading(compassHeading)
    }

    window.addEventListener('deviceorientation', onOrientation, true)
    return () => window.removeEventListener('deviceorientation', onOrientation, true)
  }, [])

  useEffect(() => {
    if (!navigator.geolocation) return

    const watchId = navigator.geolocation.watchPosition(
      (geoPosition) => {
        const next = {
          lat: geoPosition.coords.latitude,
          lng: geoPosition.coords.longitude,
        }
        const prev = lastPositionRef.current
        let nextHeading = geoPosition.coords.heading

        if (nextHeading == null || Number.isNaN(nextHeading) || nextHeading < 0) {
          if (prev) {
            const moved = distanceMeters(prev, next)
            if (moved > 2) {
              nextHeading = bearingDegrees(prev, next)
            }
          }
          if (nextHeading == null || Number.isNaN(nextHeading) || nextHeading < 0) {
            nextHeading = deviceHeadingRef.current ?? headingRef.current
          }
        }

        lastPositionRef.current = next
        headingRef.current = nextHeading
        setPosition(next)
        setHeading(nextHeading)
        setHasLiveLocation(true)
      },
      () => setHasLiveLocation(false),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  return { position, heading, hasLiveLocation }
}

function WasteBadges() {
  return (
    <div className="flex gap-1">
      <span
        className="flex h-5 w-5 items-center justify-center rounded-full bg-[#60d57c] text-[9px] font-bold text-white"
        aria-hidden
      >
        ♻
      </span>
      <span
        className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f5c842] text-[9px] text-[#0d3b2e]"
        aria-hidden
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 4L5 1L8 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M5 1V9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </span>
      <span
        className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f28b3c] text-[9px] text-[#0d3b2e]"
        aria-hidden
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5 2V5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="5" cy="7" r="0.6" fill="currentColor" />
        </svg>
      </span>
    </div>
  )
}

function MapAuthError() {
  const status = useApiLoadingStatus()

  if (
    status !== APILoadingStatus.AUTH_FAILURE &&
    status !== APILoadingStatus.FAILED
  ) {
    return null
  }

  const isAuthFailure = status === APILoadingStatus.AUTH_FAILURE

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#fcfcfc]/95 px-6">
      <div className="max-w-sm text-center text-[#0d3b2e]">
        <p className="text-lg font-semibold">Map could not load</p>
        <p className="mt-2 text-sm leading-relaxed text-[#0d3b2e]/80">
          {isAuthFailure
            ? 'Your Google Maps API key rejected this site (RefererNotAllowedMapError).'
            : 'The Google Maps script failed to load.'}
        </p>
        <ul className="mt-4 space-y-2 text-left text-sm text-[#0d3b2e]/80">
          <li>
            In Google Cloud Console → Credentials, open your API key and under{' '}
            <strong>Application restrictions</strong> add:
            <code className="mt-1 block rounded bg-white px-2 py-1 text-xs">
              http://localhost:5173/*
            </code>
            <code className="mt-1 block rounded bg-white px-2 py-1 text-xs">
              http://127.0.0.1:5173/*
            </code>
          </li>
          <li>Enable the <strong>Maps JavaScript API</strong> for this project.</li>
          <li>Enable the <strong>Directions API</strong> for walking routes.</li>
          <li>
            If requests show <strong>ERR_BLOCKED_BY_CLIENT</strong>, disable ad blockers
            for localhost.
          </li>
        </ul>
      </div>
    </div>
  )
}

function WasteBadgeOverlay({ position }: { position: google.maps.LatLngLiteral }) {
  const map = useMap()
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!map) return

    const update = () => {
      const projection = map.getProjection()
      const bounds = map.getBounds()
      if (!projection || !bounds) return

      const topRight = projection.fromLatLngToPoint(bounds.getNorthEast())
      const bottomLeft = projection.fromLatLngToPoint(bounds.getSouthWest())
      if (!topRight || !bottomLeft) return

      const scale = 2 ** map.getZoom()!
      const worldPoint = projection.fromLatLngToPoint(
        new google.maps.LatLng(position.lat, position.lng),
      )
      if (!worldPoint) return

      setOffset({
        x: (worldPoint.x - bottomLeft.x) * scale + 14,
        y: (worldPoint.y - topRight.y) * scale + 8,
      })
    }

    update()
    const listeners = [
      map.addListener('bounds_changed', update),
      map.addListener('zoom_changed', update),
      map.addListener('center_changed', update),
    ]

    return () => listeners.forEach((listener) => google.maps.event.removeListener(listener))
  }, [map, position])

  if (!offset) return null

  return (
    <div
      className="pointer-events-none absolute z-[5]"
      style={{ left: offset.x, top: offset.y }}
    >
      <WasteBadges />
    </div>
  )
}

function RecenterButton({
  userPosition,
}: {
  userPosition: google.maps.LatLngLiteral
}) {
  const map = useMap()

  const handleRecenter = () => {
    if (!map) return
    map.panTo(userPosition)
    map.setZoom(16)
  }

  return (
    <button
      type="button"
      onClick={handleRecenter}
      aria-label="Recenter map"
      className="absolute right-5 z-10 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white shadow-[2px_2px_10px_2px_rgba(0,0,0,0.03)]"
      style={{ bottom: MAIN_NAV_RECENTER_BOTTOM }}
    >
      <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden>
        <circle cx="17" cy="17" r="10" stroke="#0D3B2E" strokeWidth="2" />
        <path d="M17 7V3M17 31V27M7 17H3M31 17H27" stroke="#0D3B2E" strokeWidth="2" strokeLinecap="round" />
        <circle cx="17" cy="17" r="3" fill="#0D3B2E" />
      </svg>
    </button>
  )
}

function MapFitNavigationBounds({
  origin,
  destination,
  fitToken,
}: {
  origin: MapLatLng
  destination: MapLatLng
  fitToken: number
}) {
  const map = useMap()

  useEffect(() => {
    if (!map || fitToken === 0) return

    const bounds = new google.maps.LatLngBounds()
    bounds.extend(origin)
    bounds.extend(destination)
    map.fitBounds(bounds, {
      top: 90,
      bottom: 280,
      left: 48,
      right: 48,
    })
  }, [map, origin.lat, origin.lng, destination.lat, destination.lng, fitToken])

  return null
}

function WalkingRoute({
  origin,
  destination,
  refreshToken,
  onStatusChange,
}: {
  origin: MapLatLng
  destination: MapLatLng
  refreshToken: number
  onStatusChange?: (status: 'loading' | 'ready' | 'error') => void
}) {
  const [path, setPath] = useState<MapLatLng[] | null>(null)
  const onStatusChangeRef = useRef(onStatusChange)
  onStatusChangeRef.current = onStatusChange

  useEffect(() => {
    let cancelled = false
    onStatusChangeRef.current?.('loading')
    setPath(null)

    fetchWalkingRoute(origin, destination).then((routePath) => {
      if (cancelled) return
      if (routePath) {
        setPath(routePath)
        onStatusChangeRef.current?.('ready')
      } else {
        onStatusChangeRef.current?.('error')
      }
    })

    return () => {
      cancelled = true
    }
  }, [origin.lat, origin.lng, destination.lat, destination.lng, refreshToken])

  if (!path) return null

  return (
    <Polyline
      path={path}
      strokeColor="#60d57c"
      strokeOpacity={1}
      strokeWeight={6}
      zIndex={2}
    />
  )
}

function BinMarkers({
  bins,
  highlightedBinId,
  onBinClick,
}: {
  bins: TrashBin[]
  highlightedBinId: string | null
  onBinClick: (bin: TrashBin) => void
}) {
  return (
    <>
      {bins.map((bin) => {
        const isHighlighted = highlightedBinId === bin.id
        const icon = isHighlighted ? coloredTrashBin : nocolorTrashBin

        return (
          <Marker
            key={bin.id}
            position={{ lat: bin.lat, lng: bin.lng }}
            onClick={() => onBinClick(bin)}
            clickable
            icon={
              {
                url: icon,
                scaledSize: { width: 41, height: 41 },
                anchor: { x: 20.5, y: 41 },
              } as google.maps.Icon
            }
            zIndex={isHighlighted ? 3 : 1}
          />
        )
      })}
    </>
  )
}

function MapPanToUser({
  position,
  active,
}: {
  position: google.maps.LatLngLiteral
  active: boolean
}) {
  const map = useMap()
  const pannedRef = useRef(false)

  useEffect(() => {
    if (!map || !active || pannedRef.current) return
    map.panTo(position)
    map.setZoom(16)
    pannedRef.current = true
  }, [map, active, position])

  return null
}

function BinMapContent({
  mode,
  userPosition,
  userHeading,
  bins,
  routeBinId,
  routeRefreshToken,
  highlightedBinId,
  onSearchClick,
  hasLiveLocation,
  onBinClick,
  onRouteStatusChange,
}: {
  mode: BinMapMode
  userPosition: google.maps.LatLngLiteral
  userHeading: number
  bins: TrashBin[]
  routeBinId: string | null
  routeRefreshToken: number
  highlightedBinId: string | null
  onSearchClick: () => void
  hasLiveLocation: boolean
  onBinClick: (bin: TrashBin) => void
  onRouteStatusChange?: (status: 'loading' | 'ready' | 'error') => void
}) {
  const routeBin = bins.find((bin) => bin.id === routeBinId)
  const badgeBin = bins.find((bin) => bin.id === highlightedBinId) ?? routeBin
  const userPinIcon = useMemo(() => getUserPinIcon(userHeading), [userHeading])

  return (
    <>
      <MapAuthError />

      <MapPanToUser position={userPosition} active={hasLiveLocation} />

      {mode === 'location' && !routeBinId && (
        <Polygon
          paths={getConePath(userPosition, userHeading)}
          fillColor="#60d57c"
          fillOpacity={0.35}
          strokeWeight={0}
          zIndex={1}
        />
      )}

      {routeBin ? (
        <>
          <WalkingRoute
            origin={userPosition}
            destination={{ lat: routeBin.lat, lng: routeBin.lng }}
            refreshToken={routeRefreshToken}
            onStatusChange={onRouteStatusChange}
          />
          <MapFitNavigationBounds
            origin={userPosition}
            destination={{ lat: routeBin.lat, lng: routeBin.lng }}
            fitToken={routeRefreshToken}
          />
        </>
      ) : null}

      <Marker position={userPosition} zIndex={5} icon={userPinIcon} />

      <BinMarkers
        bins={bins}
        highlightedBinId={highlightedBinId ?? routeBinId}
        onBinClick={onBinClick}
      />

      {badgeBin && routeBinId ? (
        <WasteBadgeOverlay position={{ lat: badgeBin.lat, lng: badgeBin.lng }} />
      ) : null}

      <RecenterButton userPosition={userPosition} />

      <div className="absolute left-5 right-5 top-[50px] z-10">
        <button
          type="button"
          onClick={onSearchClick}
          className="flex h-[53px] w-full items-center rounded-[15px] bg-[#fcfcfc] px-5 shadow-[3px_3px_4px_0px_rgba(0,0,0,0.1)]"
        >
          <span className="flex-1 text-center text-[14px] text-[#0d3b2e]">
            {SEARCH_LABELS[mode]}
          </span>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
            <circle cx="8" cy="8" r="5.5" stroke="#0D3B2E" strokeWidth="1.5" />
            <path d="M12 12L16 16" stroke="#0D3B2E" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </>
  )
}

export default function BinMapPage({
  navigation,
}: {
  navigation?: BinNavigationRequest | null
} = {}) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const [mode, setMode] = useState<BinMapMode>('location')
  const [pinnedBinId, setPinnedBinId] = useState<string | null>(null)
  const [selectedBinId, setSelectedBinId] = useState<string | null>(null)
  const [routeRefreshToken, setRouteRefreshToken] = useState(0)
  const [routeStatus, setRouteStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    'idle',
  )
  const {
    position: userPosition,
    heading: userHeading,
    hasLiveLocation,
  } = useLiveUserLocation(DEFAULT_CENTER)

  useEffect(() => {
    if (!navigation) return
    setMode('nearest')
    setPinnedBinId(navigation.binId)
    setSelectedBinId(navigation.binId)
    setRouteRefreshToken(navigation.token)
  }, [navigation?.binId, navigation?.token])

  const bins = useMemo(
    () => createMockBinsAround(userPosition),
    [userPosition],
  )

  const handleSearchClick = useCallback(() => {
    setPinnedBinId(null)
    setSelectedBinId(null)
    setRouteStatus('idle')
    setMode((current) => {
      if (current === 'location') return 'nearest'
      if (current === 'nearest') return 'specific'
      return 'location'
    })
  }, [])

  const routeBinId = useMemo(() => {
    if (pinnedBinId) return pinnedBinId
    if (mode === 'nearest' && !selectedBinId) return NEAREST_BIN_ID
    if (mode === 'specific' && !selectedBinId) return SPECIFIC_BIN_ID
    return null
  }, [mode, pinnedBinId, selectedBinId])

  const handleBinClick = useCallback((bin: TrashBin) => {
    setSelectedBinId(bin.id)
    setPinnedBinId(null)
    setRouteStatus('idle')
    setMode('location')
  }, [])

  const selectedBinInfo = useMemo((): MapBinInfo | null => {
    if (!selectedBinId) return null
    const bin = bins.find((item) => item.id === selectedBinId)
    if (!bin) return null
    const details = MOCK_BIN_DETAILS[bin.id]
    return {
      id: bin.id,
      name: details?.name ?? 'Salinlahi Bin',
      address: details?.address ?? 'Near you',
      lat: bin.lat,
      lng: bin.lng,
      distanceMeters: distanceMeters(userPosition, bin),
    }
  }, [bins, selectedBinId, userPosition])

  const handleCloseBinCard = useCallback(() => {
    setSelectedBinId(null)
    setPinnedBinId(null)
    setRouteStatus('idle')
    setMode('location')
  }, [])

  const handleNavigateFromCard = useCallback(() => {
    if (!selectedBinInfo) return
    setPinnedBinId(selectedBinInfo.id)
    setMode('nearest')
    setRouteRefreshToken(Date.now())
  }, [selectedBinInfo])

  const isNavigatingToSelected =
    selectedBinInfo !== null && pinnedBinId === selectedBinInfo.id

  const handleRouteStatusChange = useCallback(
    (status: 'loading' | 'ready' | 'error') => {
      setRouteStatus(status)
    },
    [],
  )

  if (!apiKey) {
    return (
      <div className="flex h-full items-center justify-center bg-[#fcfcfc] px-6 font-agrandir text-center text-[#0d3b2e]">
        <p>
          Google Maps API key is missing. Add{' '}
          <code className="text-sm">VITE_GOOGLE_MAPS_API_KEY</code> to your .env file.
        </p>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e8e8e8] font-agrandir">
      <APIProvider apiKey={apiKey} libraries={['marker']}>
        <Map
          defaultCenter={userPosition}
          defaultZoom={16}
          gestureHandling="greedy"
          disableDefaultUI
          styles={MAP_STYLE}
          className="h-full w-full"
        >
          <BinMapContent
            mode={mode}
            userPosition={userPosition}
            userHeading={userHeading}
            bins={bins}
            routeBinId={routeBinId}
            routeRefreshToken={routeRefreshToken}
            highlightedBinId={selectedBinId}
            onSearchClick={handleSearchClick}
            hasLiveLocation={hasLiveLocation}
            onBinClick={handleBinClick}
            onRouteStatusChange={handleRouteStatusChange}
          />
        </Map>
      </APIProvider>

      {selectedBinInfo ? (
        <MapBinDetailCard
          bin={selectedBinInfo}
          onClose={handleCloseBinCard}
          onNavigate={isNavigatingToSelected ? undefined : handleNavigateFromCard}
          routeLoading={routeStatus === 'loading'}
          routeError={routeStatus === 'error'}
          isNavigating={isNavigatingToSelected}
        />
      ) : null}
    </div>
  )
}
