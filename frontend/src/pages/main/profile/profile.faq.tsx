import { useEffect, useRef, useState, type FormEvent } from 'react'
import { readUserLocation, sendFaqMessage, type FaqChatMessage } from '../../../lib/faq.api'
import { ProfileSubpage } from './profile.ui'

const FAQ_SUGGESTIONS = [
  'How do I earn points?',
  'Where is the nearest bin?',
  'How do barangay competitions work?',
]

export default function ProfileFaqPage({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<FaqChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I\'m Likha. I can help with Salinlahi deposits, points, barangay competitions, and finding the nearest bin. What would you like to know?',
    },
  ])
  const [input, setInput] = useState('')
  const [threadId, setThreadId] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', content: trimmed },
    ])
    setInput('')
    setError(null)
    setLoading(true)

    try {
      const location = await readUserLocation()
      const { reply, threadId: nextThreadId } = await sendFaqMessage(trimmed, threadId, location)
      setThreadId(nextThreadId)
      setMessages((current) => [
        ...current,
        { id: `assistant-${Date.now()}`, role: 'assistant', content: reply },
      ])
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to reach the FAQ assistant.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendMessage(input)
  }

  const footer = (
    <>
      <div className="flex flex-wrap gap-2">
        {FAQ_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => void sendMessage(suggestion)}
            disabled={loading}
            className="rounded-full border border-[#0d3b2e]/15 bg-white px-3 py-1.5 text-xs text-[#0d3b2e] transition-all duration-200 hover:border-[#60d57c]/50 active:scale-[0.98] disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {error ? (
        <p className="mt-2 text-center text-xs text-red-700">{error}</p>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question..."
          aria-label="FAQ message"
          className="h-[48px] flex-1 rounded-[12px] bg-white px-3 text-[15px] text-[#0d3b2e] shadow-[2px_2px_6px_0px_rgba(48,31,83,0.05)] outline-none placeholder:text-[#0d3b2e]/45"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="h-[48px] shrink-0 rounded-[12px] bg-[#0d3b2e] px-5 text-sm text-[#fcfcfc] transition-all duration-200 hover:bg-[#0d3b2e]/90 active:scale-[0.98] disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </>
  )

  return (
    <ProfileSubpage title="FAQs" onBack={onBack} footer={footer}>
      <div className="flex min-h-[calc(100dvh-11rem)] flex-col">
        <div
          ref={scrollRef}
          className="min-h-[min(68dvh,620px)] flex-1 space-y-4 overflow-y-auto rounded-[20px] bg-white px-4 py-5 shadow-[3px_3px_8px_0px_rgba(48,31,83,0.08)]"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <p
                className={`max-w-[92%] rounded-[16px] px-4 py-3 text-[15px] leading-relaxed ${message.role === 'user'
                  ? 'bg-[#0d3b2e] text-[#fcfcfc]'
                  : 'bg-[#fff3ef] text-[#0d3b2e]'
                  }`}
              >
                {message.content}
              </p>
            </div>
          ))}
          {loading ? (
            <p className="text-sm text-[#0d3b2e]/50">Likha is typing...</p>
          ) : null}
        </div>
      </div>
    </ProfileSubpage>
  )
}
