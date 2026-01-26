import type { N8nLikeDisplayOptions } from './types'

type Values = Record<string, unknown>

const includes = (arr: Array<string | number | boolean>, v: unknown) =>
  arr.some(x => x === v)

/**
 * 解析简化版 n8n displayOptions。
 *
 * 规则（与 n8n 的直觉保持一致）：
 * - **hide** 命中任意条件 => 不显示
 * - **show** 为空 => 显示
 * - **show** 存在 => 需要全部字段都命中对应可见值才显示
 */
export function shouldDisplayByOptions(values: Values, displayOptions?: N8nLikeDisplayOptions) {
  if (!displayOptions) return true

  if (displayOptions.hide) {
    for (const [dep, allowed] of Object.entries(displayOptions.hide)) {
      if (includes(allowed, values[dep])) return false
    }
  }

  if (!displayOptions.show) return true

  for (const [dep, allowed] of Object.entries(displayOptions.show)) {
    if (!includes(allowed, values[dep])) return false
  }
  return true
}

