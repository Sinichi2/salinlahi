import { MemorySaver } from '@langchain/langgraph'
import { summarizationMiddleware } from 'langchain'

const summarizeModel = process.env.STM_SUMMARIZE_MODEL ?? 'google-genai:gemini-2.5-flash'
const triggerTokens = Number(process.env.STM_TRIGGER_TOKENS ?? 4000)
const keepMessages = Number(process.env.STM_KEEP_MESSAGES ?? 20)

/** In-memory thread checkpoint — swap for PostgresSaver in production. */
export const checkpointer = new MemorySaver()

/** Pass to agent.invoke/stream as the second argument. */
export function threadConfig(threadId: string) {
  return { configurable: { thread_id: threadId } }
}

/** Summarize older messages when history exceeds the trigger threshold. */
export function createSummarizationMiddleware() {
  return summarizationMiddleware({
    model: summarizeModel,
    trigger: { tokens: triggerTokens },
    keep: { messages: keepMessages },
  })
}
