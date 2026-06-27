import coloredTrashBin from '../../assets/maps/trashbins/maps.colored_trashbin.svg'
import { MAIN_NAV_OVERLAY_BOTTOM } from './main-layout'
import {
  formatDistance,
  MOCK_BIN_DETAILS,
  type BinDetail,
} from '../../data/dashboard.mockdata'

export type MapBinInfo = {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  distanceMeters: number
}

function BinStatusBadge({ status }: { status?: BinDetail['status'] }) {
  if (!status || status === 'open') {
    return (
      <span className="rounded-full bg-[#60d57c]/20 px-2.5 py-0.5 text-[10px] text-[#0d3b2e]">
        Open
      </span>
    )
  }
  if (status === 'full') {
    return (
      <span className="rounded-full bg-[#f28b3c]/25 px-2.5 py-0.5 text-[10px] text-[#0d3b2e]">
        Nearly full
      </span>
    )
  }
  return (
    <span className="rounded-full bg-[#fcfcfc]/40 px-2.5 py-0.5 text-[10px] text-[#0d3b2e]">
      Maintenance
    </span>
  )
}

export default function MapBinDetailCard({
  bin,
  onClose,
  onNavigate,
  routeLoading,
  routeError,
  isNavigating,
}: {
  bin: MapBinInfo
  onClose: () => void
  onNavigate?: () => void
  routeLoading?: boolean
  routeError?: boolean
  isNavigating?: boolean
}) {
  const details = MOCK_BIN_DETAILS[bin.id]

  return (
    <div
      className="absolute left-5 right-5 z-30 rounded-[20px] bg-white p-4 shadow-[3px_3px_16px_0px_rgba(48,31,83,0.16)] animate-fade-in-up font-agrandir"
      style={{ bottom: MAIN_NAV_OVERLAY_BOTTOM }}
      role="dialog"
      aria-modal="true"
      aria-label={`${bin.name} details`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <img src={coloredTrashBin} alt="" className="h-11 w-11 shrink-0" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base text-[#0d3b2e]">{bin.name}</h2>
              <BinStatusBadge status={details?.status} />
            </div>
            <p className="mt-0.5 text-sm text-[#0d3b2e]/70 truncate">{bin.address}</p>
            <p className="mt-1 text-sm text-[#0d3b2e]">
              {formatDistance(bin.distanceMeters)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d3b2e]/5 text-lg leading-none text-[#0d3b2e]"
        >
          ×
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-[12px] bg-[#fff3ef] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-[#0d3b2e]/50 text-center">Hours</p>
          <p className="mt-0.5 text-[#0d3b2e] text-center">{details?.hours ?? '—'}</p>
        </div>
        <div className="rounded-[12px] bg-[#fff3ef] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wide text-[#0d3b2e]/50 text-center">Accepts</p>
          <p className="mt-0.5 text-[#0d3b2e] line-clamp-2 text-center">
            {details?.accepts?.join(', ') ?? 'Mixed recyclables'}
          </p>
        </div>
      </div>

      {routeError ? (
        <p className="mt-3 text-xs text-red-700">
          Walking route unavailable. Enable the Directions API in Google Cloud.
        </p>
      ) : null}

      {isNavigating ? (
        <p className="mt-3 text-center text-xs text-[#60d57c]">
          {routeLoading ? 'Loading walking route...' : 'Route shown on map'}
        </p>
      ) : null}

      {onNavigate ? (
        <button
          type="button"
          onClick={onNavigate}
          className="mt-3 flex h-[40px] w-full items-center justify-center gap-2 rounded-[15px] bg-[#0d3b2e] text-sm text-[#fcfcfc] transition-all duration-200 hover:bg-[#0d3b2e]/90 active:scale-[0.98]"
        >
          Navigate here
        </button>
      ) : null}
    </div>
  )
}
