import type { N8nLikeNodeRegistry, N8nLikeNodeTypeDescription } from './types'
import { builtInN8nLikeNodeTypes } from './builtInNodes'

export function createN8nLikeNodeRegistry(
  extra: N8nLikeNodeTypeDescription[] = []
): N8nLikeNodeRegistry {
  const registry: N8nLikeNodeRegistry = {}
  for (const d of [...builtInN8nLikeNodeTypes, ...extra]) {
    registry[d.type] = d
  }
  return registry
}

