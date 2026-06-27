import { HumanMessage } from '@langchain/core/messages'
import { getAggregatorAgent } from './aggregator.ts'
import { threadConfig } from './memory/stm.ts'

export type ChatPayload = {
  message: string
  threadId?: string
  location?: { lat: number; lng: number }
}

export type ChatSuccess = {
  reply: string
  threadId: string
}

export type ChatFailure = {
  error: string
}

function messageText(content: unknown): string {
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) =>
        typeof part === 'string'
          ? part
          : typeof part === 'object' && part !== null && 'type' in part && part.type === 'text' && 'text' in part
            ? String(part.text ?? '')
            : '',
      )
      .join('')
  }
  return ''
}

export async function chat(payload: ChatPayload): Promise<ChatSuccess | ChatFailure> {
  const message = payload.message?.trim()
  if (!message) {
    return { error: 'Message is required.' }
  }

  const threadId = payload.threadId?.trim() || crypto.randomUUID()

  let content = message
  if (
    payload.location &&
    Number.isFinite(payload.location.lat) &&
    Number.isFinite(payload.location.lng)
  ) {
    content =
      `[Client location: latitude ${payload.location.lat}, longitude ${payload.location.lng}]\n` +
      `User: ${message}`
  }

  try {
    const result = await getAggregatorAgent().invoke(
      { messages: [new HumanMessage(content)] },
      threadConfig(threadId),
    )

    const reply = messageText(result.messages.at(-1)?.content)
    if (!reply) {
      return { error: 'Agent returned an empty response.' }
    }

    return { reply, threadId }
  } catch (error) {
    console.error('FAQ chat failed:', error)
    return {
      error: error instanceof Error ? error.message : 'FAQ chat is unavailable right now.',
    }
  }
}
