export type N8nLikeNodeParameterType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'options'
  | 'json'
  | 'textarea'
  | 'notice'

export interface N8nLikeNodeParameterOption {
  name: string
  value: string | number | boolean
  description?: string
}

export interface N8nLikeDisplayOptions {
  /**
   * 简化版 n8n displayOptions：
   * - show/hide：按“其他字段的值”决定是否显示
   */
  show?: Record<string, Array<string | number | boolean>>
  hide?: Record<string, Array<string | number | boolean>>
}

export interface N8nLikeNodeParameter {
  /**
   * 参数唯一键（将用于 node.data.config[parameter.name]）
   * 参考 n8n: INodeProperties.name
   */
  name: string
  displayName: string
  type: N8nLikeNodeParameterType
  description?: string
  placeholder?: string
  required?: boolean
  default?: unknown
  /**
   * n8n 的 options 参数
   */
  options?: N8nLikeNodeParameterOption[]
  /**
   * 简化版显示条件（n8n 的 displayOptions）
   */
  displayOptions?: N8nLikeDisplayOptions
  /**
   * 允许表达式模式（n8n 里大量字段都支持）
   */
  expression?: boolean
  /**
   * UI 配置（简化版）
   */
  ui?: {
    rows?: number
    monospace?: boolean
  }
}

export interface N8nLikeNodeTypeDescription {
  type: string
  displayName: string
  icon?: string
  group?: string[]
  description?: string
  defaults?: {
    name?: string
    color?: string
  }
  properties: N8nLikeNodeParameter[]
}

export type N8nLikeNodeRegistry = Record<string, N8nLikeNodeTypeDescription>

