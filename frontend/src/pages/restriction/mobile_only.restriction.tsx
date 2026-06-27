import { useEffect, useState } from 'react'
import logoImg from '../../assets/logo/salinlahi_logo_colored.png'

export const MAX_ALLOWED_VIEWPORT_WIDTH = 1024

export function useIsAllowedDevice() {
    const check = () =>
        typeof window !== 'undefined' && window.innerWidth <= MAX_ALLOWED_VIEWPORT_WIDTH

    const [allowed, setAllowed] = useState(check)

    useEffect(() => {
        const handleResize = () => setAllowed(check())
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    return allowed
}

export default function MobileOnlyRestriction() {
    return (
        <div className="min-h-dvh w-full bg-[#fff3ef] flex items-center justify-center px-8 font-agrandir animate-fade-in">
            <div className="max-w-md text-center">
                <div className="flex items-center justify-center gap-2 mb-8 animate-fade-in-up">
                    <span className="text-[#0d3b2e] text-2xl tracking-tight">Salinlahi</span>
                    <img src={logoImg} alt="" className="h-7 w-7" />
                </div>

                <div className="rounded-[20px] border border-[#0d3b2e]/20 bg-white/60 px-8 py-10 shadow-[2px_2px_12px_0px_rgba(48,31,83,0.08)] animate-fade-in-up animate-delay-150">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#0d3b2e]/30">
                        <svg
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden
                            className="text-[#0d3b2e]"
                        >
                            <rect
                                x="7"
                                y="2"
                                width="10"
                                height="20"
                                rx="2"
                                stroke="currentColor"
                                strokeWidth="1.5"
                            />
                            <circle cx="12" cy="18" r="1" fill="currentColor" />
                        </svg>
                    </div>

                    <h1 className="text-[#0d3b2e] text-[clamp(1.25rem,4vw,1.75rem)] mb-4">
                        Mobile &amp; Tablet Only
                    </h1>
                    <p className="text-[#0d3b2e]/80 text-[clamp(0.875rem,2.5vw,1rem)] leading-relaxed">
                        You can only use Salinlahi via mobile or tablet. This is to ensure the best user experience.
                    </p>
                </div>
            </div>
        </div>
    )
}
