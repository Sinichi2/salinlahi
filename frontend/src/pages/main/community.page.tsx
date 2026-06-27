import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps'
import { useEffect, useMemo, useState } from 'react'
import {
    formatKg,
    formatNewsDate,
    getLeaderboardForCity,
    getNewsCategoryLabel,
    getTopContributorsForBarangay,
    MOCK_COMMUNITY_NEWS,
    type BarangayContributor,
    type BarangayLeaderboardEntry,
    type CommunityNewsItem,
} from '../../data/community.mockdata'
import {
    DEFAULT_USER_CENTER,
    reverseGeocodeLocation,
    searchBarangays,
    type BarangayOption,
    type UserPosition,
} from '../../lib/barangay-geocode'
import CommunityArticleLayout from './community_page.article_layout/community_page.article_layout'
import { BottomSheet } from '../../components/main/bottom-sheet'

const COMMUNITY_WELCOME_KEY = 'salinlahi_community_welcome_seen'

function CommunityWelcomeModal({
    onJoin,
    onDismiss,
}: {
    onJoin: () => void
    onDismiss: () => void
}) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d3b2e]/40 px-6 backdrop-blur-sm"
            onClick={onDismiss}
            role="dialog"
            aria-modal="true"
            aria-label="Welcome to Community"
        >
            <section
                className="w-full max-w-[340px] rounded-[20px] bg-[#0d3b2e] px-5 py-5 text-[#fcfcfc] shadow-[3px_3px_16px_0px_rgba(48,31,83,0.2)] animate-fade-in-up"
                onClick={(event) => event.stopPropagation()}
                aria-label="Join your barangay"
            >
                <p className="text-xs uppercase tracking-wide text-[#60d57c]">Community</p>
                <h2 className="mt-2 text-xl leading-snug">
                    HIHINTAY KA NAMIN, KABABAYAN!
                </h2>
                <p className="mt-2 text-sm text-[#fcfcfc]/75">
                    Join your barangay to compete on the leaderboard and earn bonus points
                    with every verified deposit.
                </p>
                <button
                    type="button"
                    onClick={onJoin}
                    className="mt-4 h-[44px] w-full rounded-[15px] bg-[#60d57c] text-sm font-medium text-[#0d3b2e] transition-all duration-200 hover:bg-[#60d57c]/90 active:scale-[0.98]"
                >
                    Join your barangay now
                </button>
            </section>
        </div>
    )
}

function JoinBarangaySheet({
    onClose,
    onSelect,
    suggestedBarangay,
    city,
    locating,
    mapsReady,
}: {
    onClose: () => void
    onSelect: (barangay: BarangayOption) => void
    suggestedBarangay: BarangayOption | null
    city: string | null
    locating: boolean
    mapsReady: boolean
}) {
    const geocoding = useMapsLibrary('geocoding')
    const places = useMapsLibrary('places')
    const [query, setQuery] = useState('')
    const [searchResults, setSearchResults] = useState<BarangayOption[]>([])
    const [searching, setSearching] = useState(false)

    useEffect(() => {
        if (!query.trim() || !geocoding || !places) {
            setSearchResults([])
            setSearching(false)
            return
        }

        setSearching(true)
        const geocoder = new geocoding.Geocoder()
        const autocomplete = new places.AutocompleteService()
        const timeout = window.setTimeout(() => {
            searchBarangays(autocomplete, geocoder, query, city)
                .then(setSearchResults)
                .catch(() => setSearchResults([]))
                .finally(() => setSearching(false))
        }, 350)

        return () => window.clearTimeout(timeout)
    }, [query, city, geocoding, places])

    const listItems = query.trim()
        ? searchResults
        : suggestedBarangay
            ? [suggestedBarangay]
            : []

    const isLoading = locating || !mapsReady || (searching && query.trim().length > 0)

    return (
        <BottomSheet
            ariaLabel="Choose your barangay"
            onClose={onClose}
            panelClassName="max-h-[min(70dvh,calc(100dvh-12rem))] w-full max-w-[390px] overflow-hidden rounded-[20px] bg-white shadow-[3px_3px_16px_0px_rgba(48,31,83,0.16)] animate-fade-in-up"
        >
                <div className="border-b border-[#0d3b2e]/10 px-5 py-4">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
                                Barangay affiliation
                            </p>
                            <h2 className="mt-1 text-lg text-[#0d3b2e]">Piliin ang iyong barangay</h2>
                            {locating ? (
                                <p className="mt-1 text-xs text-[#0d3b2e]/60">
                                    Detecting your location...
                                </p>
                            ) : city ? (
                                <p className="mt-1 text-xs text-[#0d3b2e]/60">
                                    Powered by Google Maps · {city}
                                </p>
                            ) : (
                                <p className="mt-1 text-xs text-[#0d3b2e]/60">
                                    Search your barangay using Google Maps
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d3b2e]/5 text-[#0d3b2e]"
                        >
                            ×
                        </button>
                    </div>

                    <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search barangay..."
                        aria-label="Search barangay"
                        disabled={!mapsReady}
                        className="mt-3 h-[40px] w-full rounded-[12px] bg-[#fff3ef] px-3 text-sm text-[#0d3b2e] outline-none placeholder:text-[#0d3b2e]/45 disabled:opacity-50"
                    />
                </div>

                <ul className="max-h-[50dvh] overflow-y-auto px-3 py-2">
                    {isLoading ? (
                        <li className="px-3 py-6 text-center text-sm text-[#0d3b2e]/60">
                            {locating ? 'Finding your location...' : 'Searching Google Maps...'}
                        </li>
                    ) : listItems.length > 0 ? (
                        <>
                            {!query.trim() && suggestedBarangay ? (
                                <li className="px-3 pb-1 pt-2 text-[10px] uppercase tracking-wide text-[#0d3b2e]/50">
                                    Suggested from your location
                                </li>
                            ) : null}
                            {listItems.map((barangay) => (
                                <li key={barangay.placeId ?? barangay.id}>
                                    <button
                                        type="button"
                                        onClick={() => onSelect(barangay)}
                                        className="flex w-full items-center justify-between rounded-[12px] px-3 py-3 text-left transition-all duration-200 hover:bg-[#fff3ef] active:scale-[0.99]"
                                    >
                                        <div>
                                            <p className="text-sm text-[#0d3b2e]">{barangay.name}</p>
                                            <p className="text-xs text-[#0d3b2e]/60">{barangay.city}</p>
                                        </div>
                                        <span className="text-xs text-[#60d57c]">Select</span>
                                    </button>
                                </li>
                            ))}
                        </>
                    ) : query.trim() ? (
                        <li className="px-3 py-6 text-center text-sm text-[#0d3b2e]/60">
                            No barangays match &ldquo;{query}&rdquo;. Try a different spelling.
                        </li>
                    ) : (
                        <li className="px-3 py-6 text-center text-sm text-[#0d3b2e]/60">
                            Search for your barangay above, or enable location for a suggestion.
                        </li>
                    )}
                </ul>
        </BottomSheet>
    )
}

function RankBadge({ rank }: { rank: number }) {
    const isTopThree = rank <= 3

    return (
        <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm shadow-sm ${isTopThree
                    ? 'bg-[#60d57c] font-medium text-[#0d3b2e]'
                    : 'bg-white text-[#0d3b2e]'
                }`}
        >
            {rank}
        </div>
    )
}

function LeaderboardRow({
    entry,
    isUserBarangay,
    onSelect,
}: {
    entry: BarangayLeaderboardEntry
    isUserBarangay: boolean
    onSelect: (entry: BarangayLeaderboardEntry) => void
}) {
    return (
        <li>
            <button
                type="button"
                onClick={() => onSelect(entry)}
                className={`flex w-full items-center gap-3 rounded-[15px] px-3 py-3 text-left transition-all duration-200 hover:border-[#60d57c]/30 active:scale-[0.99] ${isUserBarangay ? 'bg-[#60d57c]/15 ring-1 ring-[#60d57c]/40' : 'bg-[#fff3ef]/60'
                    }`}
            >
                <RankBadge rank={entry.rank} />
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <p className="truncate text-sm text-[#0d3b2e]">{entry.name}</p>
                        {isUserBarangay ? (
                            <span className="shrink-0 rounded-full bg-[#60d57c]/25 px-2 py-0.5 text-[9px] text-[#0d3b2e]">
                                Your barangay
                            </span>
                        ) : null}
                    </div>
                    <p className="text-xs text-[#0d3b2e]/60">
                        {entry.memberCount} members · {entry.depositCount} deposits
                    </p>
                </div>
                <div className="shrink-0 text-right">
                    <p className="text-sm text-[#60d57c]">{formatKg(entry.totalKg)}</p>
                    <p className="text-[10px] text-[#0d3b2e]/50">recycled</p>
                </div>
            </button>
        </li>
    )
}

function ContributorRow({ contributor }: { contributor: BarangayContributor }) {
    return (
        <li
            className={`flex items-center gap-3 rounded-[12px] px-3 py-2.5 ${contributor.isCurrentUser ? 'bg-[#60d57c]/15 ring-1 ring-[#60d57c]/30' : 'bg-[#fff3ef]/60'
                }`}
        >
            <RankBadge rank={contributor.rank} />
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <p className="truncate text-sm text-[#0d3b2e]">{contributor.name}</p>
                    {contributor.isCurrentUser ? (
                        <span className="shrink-0 rounded-full bg-[#60d57c]/25 px-2 py-0.5 text-[9px] text-[#0d3b2e]">
                            You
                        </span>
                    ) : null}
                </div>
                <p className="text-xs text-[#0d3b2e]/60">
                    {contributor.depositCount} deposits
                </p>
            </div>
            <p className="shrink-0 text-sm text-[#60d57c]">{formatKg(contributor.totalKg)}</p>
        </li>
    )
}

function BarangayContributorsSheet({
    barangay,
    isUserBarangay,
    onClose,
}: {
    barangay: BarangayLeaderboardEntry
    isUserBarangay: boolean
    onClose: () => void
}) {
    const contributors = useMemo(
        () =>
            getTopContributorsForBarangay(barangay.id, {
                includeCurrentUser: isUserBarangay,
            }),
        [barangay.id, isUserBarangay],
    )

    return (
        <BottomSheet
            ariaLabel={`Top contributors in ${barangay.name}`}
            onClose={onClose}
            panelClassName="max-h-[min(70dvh,calc(100dvh-12rem))] w-full max-w-[390px] overflow-hidden rounded-[20px] bg-white shadow-[3px_3px_16px_0px_rgba(48,31,83,0.16)] animate-fade-in-up"
        >
            <div className="border-b border-[#0d3b2e]/10 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
                            Top contributors
                        </p>
                        <h2 className="mt-1 text-lg text-[#0d3b2e]">{barangay.name}</h2>
                        <p className="mt-1 text-xs text-[#0d3b2e]/60">
                            {barangay.city} · #{barangay.rank} this month
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d3b2e]/5 text-[#0d3b2e]"
                    >
                        ×
                    </button>
                </div>
            </div>

            <ul className="max-h-[50dvh] overflow-y-auto px-3 py-3">
                {contributors.map((contributor) => (
                    <ContributorRow key={`${contributor.rank}-${contributor.name}`} contributor={contributor} />
                ))}
            </ul>
        </BottomSheet>
    )
}

function BarangayCompetitionSection({
    joinedBarangayId,
    leaderboard,
    city,
    onSelectBarangay,
}: {
    joinedBarangayId: string | null
    leaderboard: BarangayLeaderboardEntry[]
    city: string
    onSelectBarangay: (entry: BarangayLeaderboardEntry) => void
}) {
    return (
        <section className="rounded-[20px] bg-white px-5 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
            <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
                Barangay competition
            </p>
            <h2 className="mt-1 text-lg text-[#0d3b2e]">Top recyclers in {city}</h2>
            <p className="mt-1 text-sm text-[#0d3b2e]/70">
                Rankings are based on total verified waste deposited by users in each
                barangay near you. Tap a barangay to see top contributors.
            </p>

            <ol className="mt-4 flex flex-col gap-2">
                {leaderboard.length > 0 ? (
                    leaderboard.map((entry) => (
                        <LeaderboardRow
                            key={entry.id}
                            entry={entry}
                            isUserBarangay={joinedBarangayId === entry.id}
                            onSelect={onSelectBarangay}
                        />
                    ))
                ) : (
                    <li className="rounded-[15px] bg-[#fff3ef]/60 px-3 py-4 text-sm text-[#0d3b2e]/60">
                        No competition data for your area yet.
                    </li>
                )}
            </ol>
        </section>
    )
}

function NewsCard({
    item,
    onOpen,
}: {
    item: CommunityNewsItem
    onOpen: (item: CommunityNewsItem) => void
}) {
    return (
        <button
            type="button"
            onClick={() => onOpen(item)}
            className="w-full rounded-[15px] border border-[#0d3b2e]/10 bg-[#fff3ef]/60 px-4 py-3 text-left transition-all duration-200 hover:border-[#60d57c]/40 hover:bg-[#fff3ef] active:scale-[0.99]"
        >
            <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#0d3b2e]/8 px-2.5 py-0.5 text-[10px] text-[#0d3b2e]">
                    {getNewsCategoryLabel(item.category)}
                </span>
                <time className="text-[10px] text-[#0d3b2e]/50" dateTime={item.publishedAt}>
                    {formatNewsDate(item.publishedAt)}
                </time>
            </div>
            <h3 className="mt-2 text-sm text-[#0d3b2e]">{item.title}</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#0d3b2e]/70">
                {item.summary}
            </p>
            <span className="mt-2 inline-block text-xs text-[#60d57c]">Read article</span>
        </button>
    )
}

function CommunityNewsSection({
    onOpenArticle,
}: {
    onOpenArticle: (item: CommunityNewsItem) => void
}) {
    return (
        <section className="rounded-[20px] bg-white px-5 py-4 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]">
            <p className="text-xs uppercase tracking-wide text-[#0d3b2e]/60">
                Community news
            </p>
            <h2 className="mt-1 text-lg text-[#0d3b2e]">Cleanliness & updates</h2>
            <p className="mt-1 text-sm text-[#0d3b2e]/70">
                Tips, drives, and announcements for a cleaner community.
            </p>

            <div className="mt-4 flex flex-col gap-3">
                {MOCK_COMMUNITY_NEWS.map((item) => (
                    <NewsCard key={item.id} item={item} onOpen={onOpenArticle} />
                ))}
            </div>
        </section>
    )
}

function CommunityPageContent() {
    const geocoding = useMapsLibrary('geocoding')
    const [joinedBarangay, setJoinedBarangay] = useState<BarangayOption | null>(null)
    const [welcomeOpen, setWelcomeOpen] = useState(false)
    const [joinSheetOpen, setJoinSheetOpen] = useState(false)
    const [selectedArticle, setSelectedArticle] = useState<CommunityNewsItem | null>(null)
    const [selectedBarangay, setSelectedBarangay] = useState<BarangayLeaderboardEntry | null>(null)
    const [userPosition, setUserPosition] = useState<UserPosition>(DEFAULT_USER_CENTER)
    const [locating, setLocating] = useState(true)
    const [userCity, setUserCity] = useState<string>('Makati')
    const [suggestedBarangay, setSuggestedBarangay] = useState<BarangayOption | null>(null)
    const [geocodingLocation, setGeocodingLocation] = useState(false)

    useEffect(() => {
        if (!localStorage.getItem(COMMUNITY_WELCOME_KEY)) {
            setWelcomeOpen(true)
        }
    }, [])

    useEffect(() => {
        if (!navigator.geolocation) {
            setLocating(false)
            return
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setUserPosition({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                })
                setLocating(false)
            },
            () => {
                setUserPosition(DEFAULT_USER_CENTER)
                setLocating(false)
            },
            { enableHighAccuracy: true, timeout: 8000 },
        )
    }, [])

    useEffect(() => {
        if (!geocoding || locating) return

        const geocoder = new geocoding.Geocoder()
        setGeocodingLocation(true)
        reverseGeocodeLocation(geocoder, userPosition)
            .then(({ barangay, city }) => {
                if (city) setUserCity(city)
                setSuggestedBarangay(barangay)
            })
            .finally(() => setGeocodingLocation(false))
    }, [geocoding, locating, userPosition])

    const cityLeaderboard = useMemo(
        () => getLeaderboardForCity(userCity),
        [userCity],
    )

    const markWelcomeSeen = () => {
        localStorage.setItem(COMMUNITY_WELCOME_KEY, 'true')
        setWelcomeOpen(false)
    }

    const handleJoinBarangay = (barangay: BarangayOption) => {
        setJoinedBarangay(barangay)
        setJoinSheetOpen(false)
        markWelcomeSeen()
    }

    const handleWelcomeJoin = () => {
        setJoinSheetOpen(true)
    }

    if (selectedArticle) {
        return (
            <CommunityArticleLayout
                article={selectedArticle}
                onBack={() => setSelectedArticle(null)}
            />
        )
    }

    return (
        <div className="relative h-full overflow-y-auto bg-[#fff3ef] px-5 pb-32 pt-8 font-agrandir text-[#0d3b2e]">
            <header className="mb-6">
                <h1 className="text-[32px] leading-tight">Community</h1>
                <p className="mt-1 text-sm text-[#0d3b2e]/70">
                    Compete with your barangay and stay updated on cleanliness drives.
                </p>
                {joinedBarangay ? (
                    <p className="mt-3 inline-flex rounded-full bg-[#60d57c]/20 px-3 py-1 text-xs text-[#0d3b2e]">
                        Representing {joinedBarangay.name}, {joinedBarangay.city}
                    </p>
                ) : null}
            </header>

            <div className="flex flex-col gap-4">
                <BarangayCompetitionSection
                    joinedBarangayId={joinedBarangay?.id ?? null}
                    leaderboard={cityLeaderboard}
                    city={userCity}
                    onSelectBarangay={setSelectedBarangay}
                />
                <CommunityNewsSection onOpenArticle={setSelectedArticle} />
            </div>

            {welcomeOpen ? (
                <CommunityWelcomeModal
                    onJoin={handleWelcomeJoin}
                    onDismiss={markWelcomeSeen}
                />
            ) : null}

            {joinSheetOpen ? (
                <JoinBarangaySheet
                    onClose={() => setJoinSheetOpen(false)}
                    onSelect={handleJoinBarangay}
                    suggestedBarangay={suggestedBarangay}
                    city={userCity}
                    locating={locating || geocodingLocation}
                    mapsReady={Boolean(geocoding)}
                />
            ) : null}

            {selectedBarangay ? (
                <BarangayContributorsSheet
                    barangay={selectedBarangay}
                    isUserBarangay={joinedBarangay?.id === selectedBarangay.id}
                    onClose={() => setSelectedBarangay(null)}
                />
            ) : null}
        </div>
    )
}

export default function CommunityPage() {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

    if (!apiKey) {
        return (
            <div className="flex h-full items-center justify-center bg-[#fff3ef] px-8 text-center font-agrandir text-sm text-[#0d3b2e]/70">
                Google Maps API key is missing. Add{' '}
                <code className="text-[#0d3b2e]">VITE_GOOGLE_MAPS_API_KEY</code> to load
                barangays from your location.
            </div>
        )
    }

    return (
        <APIProvider apiKey={apiKey} libraries={['places']}>
            <CommunityPageContent />
        </APIProvider>
    )
}
