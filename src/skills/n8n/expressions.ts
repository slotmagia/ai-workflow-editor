/**
 * n8n 表达式模式核心特征：
 * - 普通值：直接是 string/number/boolean/json
 * - 表达式值：通常以 `={{ ... }}` 形式存储（UI 中用 expression editor 编辑）
 *
 * 这里实现一个最小可用的约定，方便你的项目在不引入完整表达式引擎的情况下
 * 先把“表达式/非表达式”的 UI 交互与存储格式做出来。
 */

export function isN8nExpressionValue(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  return trimmed.startsWith('={{') && trimmed.endsWith('}}')
}

export function wrapAsN8nExpression(expressionBody: string): string {
  const body = expressionBody.trim()
  if (!body) return '={{ }}'
  if (body.startsWith('={{') && body.endsWith('}}')) return body
  return `={{ ${body} }}`
}

export function unwrapN8nExpression(value: string): string {
  const trimmed = value.trim()
  if (!isN8nExpressionValue(trimmed)) return trimmed
  // remove leading "={{" and trailing "}}"
  return trimmed.replace(/^=\{\{\s?/, '').replace(/\s?\}\}$/, '')
}

