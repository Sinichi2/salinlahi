import {
  formatNewsDate,
  getNewsCategoryLabel,
  type CommunityNewsItem,
} from '../../../data/community.mockdata'

type CommunityArticleLayoutProps = {
  article: CommunityNewsItem
  onBack: () => void
}

export default function CommunityArticleLayout({
  article,
  onBack,
}: CommunityArticleLayoutProps) {
  return (
    <div className="flex h-full flex-col bg-[#fff3ef] font-agrandir text-[#0d3b2e] animate-fade-in">
      <header className="shrink-0 px-5 pb-4 pt-8">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-sm text-[#0d3b2e]/70 transition-opacity duration-200 hover:text-[#0d3b2e] active:scale-[0.98]"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path
              d="M10 3L5 8L10 13"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back to Community
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#0d3b2e]/8 px-2.5 py-0.5 text-[10px] text-[#0d3b2e]">
            {getNewsCategoryLabel(article.category)}
          </span>
          <time className="text-xs text-[#0d3b2e]/50" dateTime={article.publishedAt}>
            {formatNewsDate(article.publishedAt)}
          </time>
        </div>

        <h1 className="mt-3 text-[28px] leading-tight tracking-tight">
          {article.title}
        </h1>
        <div className="mt-4 h-px w-full bg-[#0d3b2e]/20" />
      </header>

      <article className="flex-1 overflow-y-auto px-5 pb-32">
        <p className="text-sm leading-relaxed text-[#0d3b2e]/80">{article.summary}</p>

        {article.body.map((paragraph, index) => (
          <p
            key={index}
            className="mt-4 text-sm leading-relaxed text-[#0d3b2e]/75"
          >
            {paragraph}
          </p>
        ))}
      </article>
    </div>
  )
}
