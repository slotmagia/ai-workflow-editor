import type { N8nLikeNodeTypeDescription } from './types'

/**
 * 这些节点描述不是 n8n 源码拷贝，而是“n8n 风格 schema”的最小实现示例：
 * - 通过 properties 驱动右侧参数面板动态渲染
 * - 用 displayOptions 处理条件显示
 * - 用 expression 标记支持表达式模式
 *
 * 你后续只需要按这个结构扩展更多节点类型即可。
 */

export const builtInN8nLikeNodeTypes: N8nLikeNodeTypeDescription[] = [
  {
    type: 'input',
    displayName: '开始',
    icon: '📥',
    group: ['core'],
    description: '工作流起点',
    defaults: { name: 'Start', color: '#10b981' },
    properties: [
      { name: 'label', displayName: '节点名称', type: 'string', default: '开始' },
      {
        name: 'payload',
        displayName: '输入数据 (JSON)',
        type: 'json',
        default: '{}',
        ui: { rows: 6, monospace: true },
      },
    ],
  },
  {
    type: 'output',
    displayName: '结束',
    icon: '📤',
    group: ['core'],
    description: '工作流终点',
    defaults: { name: 'End', color: '#f59e0b' },
    properties: [{ name: 'label', displayName: '节点名称', type: 'string', default: '结束' }],
  },
  {
    type: 'llm',
    displayName: 'LLM',
    icon: '🤖',
    group: ['ai'],
    description: '大语言模型调用',
    defaults: { name: 'LLM', color: '#3b82f6' },
    properties: [
      { name: 'label', displayName: '节点名称', type: 'string', default: 'AI处理' },
      {
        name: 'provider',
        displayName: '提供商',
        type: 'options',
        default: 'openai',
        options: [
          { name: 'OpenAI', value: 'openai' },
          { name: 'Anthropic', value: 'anthropic' },
          { name: '本地模型', value: 'local' },
        ],
      },
      { name: 'model', displayName: '模型', type: 'string', default: 'gpt-4' },
      {
        name: 'prompt',
        displayName: '提示词',
        type: 'textarea',
        default: '',
        placeholder: '输入提示词...',
        expression: true,
        ui: { rows: 5 },
      },
      { name: 'temperature', displayName: '温度', type: 'number', default: 0.7 },
      { name: 'maxTokens', displayName: '最大 Token', type: 'number', default: 2000 },
    ],
  },
  {
    type: 'condition',
    displayName: 'If',
    icon: '🔀',
    group: ['flow'],
    description: '条件分支（真/假）',
    defaults: { name: 'If', color: '#f59e0b' },
    properties: [
      { name: 'label', displayName: '节点名称', type: 'string', default: '条件判断' },
      {
        name: 'condition',
        displayName: '条件表达式',
        type: 'textarea',
        default: '',
        placeholder: '例如：$json.amount > 100',
        expression: true,
        ui: { rows: 4, monospace: true },
      },
      {
        name: 'mode',
        displayName: '模式',
        type: 'options',
        default: 'expression',
        options: [
          { name: '表达式', value: 'expression' },
          { name: '简单比较', value: 'simple' },
        ],
      },
      {
        name: 'left',
        displayName: '左值',
        type: 'string',
        default: '',
        expression: true,
        displayOptions: { show: { mode: ['simple'] } },
      },
      {
        name: 'operator',
        displayName: '比较符',
        type: 'options',
        default: 'eq',
        options: [
          { name: '=', value: 'eq' },
          { name: '!=', value: 'ne' },
          { name: '>', value: 'gt' },
          { name: '>=', value: 'gte' },
          { name: '<', value: 'lt' },
          { name: '<=', value: 'lte' },
        ],
        displayOptions: { show: { mode: ['simple'] } },
      },
      {
        name: 'right',
        displayName: '右值',
        type: 'string',
        default: '',
        expression: true,
        displayOptions: { show: { mode: ['simple'] } },
      },
    ],
  },
  {
    type: 'api',
    displayName: 'HTTP Request',
    icon: '🌐',
    group: ['integration'],
    description: 'HTTP API 调用',
    defaults: { name: 'HTTP Request', color: '#06b6d4' },
    properties: [
      { name: 'label', displayName: '节点名称', type: 'string', default: 'API调用' },
      { name: 'method', displayName: '方法', type: 'options', default: 'GET', options: [
        { name: 'GET', value: 'GET' },
        { name: 'POST', value: 'POST' },
        { name: 'PUT', value: 'PUT' },
        { name: 'DELETE', value: 'DELETE' },
        { name: 'PATCH', value: 'PATCH' },
      ] },
      { name: 'url', displayName: 'URL', type: 'string', default: '', placeholder: 'https://api.example.com', expression: true },
      {
        name: 'timeout',
        displayName: '超时(ms)',
        type: 'number',
        default: 5000,
      },
      {
        name: 'body',
        displayName: '请求体',
        type: 'json',
        default: '{}',
        ui: { rows: 6, monospace: true },
        displayOptions: { show: { method: ['POST', 'PUT', 'PATCH'] } },
      },
      {
        name: 'note',
        displayName: '提示',
        type: 'notice',
        description: '后续可扩展 Headers、Auth、分页、重试、响应映射等，保持与 n8n 的 Node Parameters 交互一致。',
      },
    ],
  },
]

