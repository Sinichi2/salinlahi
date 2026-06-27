import { SystemMessage } from '@langchain/core/messages'
import { createAgent, tool } from 'langchain'
import { z } from 'zod'
import { ensureGoogleApiKey } from '../lib/env.ts'
import { checkpointer, createSummarizationMiddleware } from './memory/stm.ts'
import { findNearestBinTool } from './tools/find-nearest-bin.ts'

const searchKnowledgeBase = tool(
  async ({ query }) => {
    const { retrieveContext } = await import('./tools/rag_pipeline/retrieval.ts')
    return retrieveContext(query)
  },
  {
    name: 'search_knowledge_base',
    description:
      'Search Salinlahi product documentation. Use for product features, points, cash-out, and waste-management questions.',
    schema: z.object({
      query: z.string().describe('Search query for the knowledge base'),
    }),
  },
)

type AggregatorAgent = ReturnType<typeof createAgent>

let agent: AggregatorAgent | null = null

/** Lazy init so Cloud Run can bind PORT before loading AI deps. */
export function getAggregatorAgent(): AggregatorAgent {
  if (!agent) {
    ensureGoogleApiKey()
    agent = createAgent({
      model: 'google-genai:gemini-2.5-flash',
      tools: [searchKnowledgeBase, findNearestBinTool],
      middleware: [createSummarizationMiddleware()],
      checkpointer,
      systemPrompt: new SystemMessage(
        'You are Likha, the Salinlahi customer service agent.' +
          'For product features, points, cash-out, or Philippines waste-management questions, call search_knowledge_base.' +
          'When the user asks for the nearest or closest bin and the message includes [Client location: latitude X, longitude Y], call find_nearest_bin with those coordinates.' +
          'If they ask for a bin but no location is provided, ask them to enable location in the browser and try again, or use the Bin Map tab.' +
          'If the knowledge base has no answer, say so politely. Keep answers short unless the user wants to chat.',
      ),
    })
  }
  return agent
}
