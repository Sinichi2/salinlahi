import { tool } from 'langchain'
import { z } from 'zod'
import { findNearestBin, formatNearestBinReply } from '../../../data/bins/constants.ts'

export const findNearestBinTool = tool(
  async ({ latitude, longitude }) => {
    const bin = findNearestBin({ lat: latitude, lng: longitude })
    return formatNearestBinReply(bin)
  },
  {
    name: 'find_nearest_bin',
    description:
      'Find the nearest Salinlahi smart bin to the user. Use when they ask where the closest/nearest bin is. Requires latitude and longitude from the client location block in the message.',
    schema: z.object({
      latitude: z.number().describe('User latitude in decimal degrees'),
      longitude: z.number().describe('User longitude in decimal degrees'),
    }),
  },
)
