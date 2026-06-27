import type { BinDetail } from "../../../data/dashboard.mockdata"

export function BinStatusBadge({ status }: { status?: BinDetail['status'] }) {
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