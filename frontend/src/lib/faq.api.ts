const API_URL = import.meta.env.VITE_API_SERVER_URL ?? 'http://localhost:3000'

export type FaqChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
}

type FaqChatResponse = {
  reply: string
  threadId: string
}

export type FaqChatResult = {
  reply: string
  threadId: string
}

export type FaqLocation = {
  lat: number
  lng: number
}

const DEFAULT_CENTER: FaqLocation = { lat: 14.5547, lng: 121.0244 }

export async function sendFaqMessage(
  message: string,
  threadId?: string,
  location?: FaqLocation,
): Promise<FaqChatResult> {
  const response = await fetch(`${API_URL}/faq/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, threadId, location }),
  })

  const data = (await response.json().catch(() => ({}))) as FaqChatResponse & { error?: string }

  if (!response.ok) {
    throw new Error(data.error ?? `FAQ chat failed (${response.status}).`)
  }

  if (!data.reply || !data.threadId) {
    throw new Error('FAQ chat returned an invalid response.')
  }

  return { reply: data.reply, threadId: data.threadId }
}

export function readUserLocation(): Promise<FaqLocation> {
  if (!navigator.geolocation) return Promise.resolve(DEFAULT_CENTER)

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
      },
      () => resolve(DEFAULT_CENTER),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    )
  })
}
