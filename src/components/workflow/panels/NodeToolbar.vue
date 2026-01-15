<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { NodeType, AINodeData, NodeData, ConditionNodeData, LoopNodeData, AggregateNodeData, ApiNodeData } from '@/types'

  interface NodeTemplate {
    id: string
    type: NodeType
    label: string
    icon: string
    description: string
    category: string
    defaultData: Partial<NodeData>
  }

  const emit = defineEmits<{
    'add-node': [template: NodeTemplate, position: { x: number; y: number }]
  }>()

  // 节点模板定义
  const nodeTemplates: NodeTemplate[] = [
    {
      id: 'input-node',
      type: 'input',
      label: '输入节点',
      icon: 'IN',
      description: '工作流的起始点',
      category: '基础',
      defaultData: {
        label: '输入节点',
        config: {},
        status: 'idle',
      },
    },
    {
      id: 'llm-node',
      type: 'llm',
      label: 'LLM节点',
      icon: 'AI',
      description: '大语言模型处理',
      category: 'AI',
      defaultData: {
        label: 'AI处理',
        config: {},
        status: 'idle',
        prompt: '',
        model: 'gpt-4',
        temperature: 0.7,
        maxTokens: 2000,
        provider: 'openai',
      } as AINodeData,
    },
    {
      id: 'processor-node',
      type: 'processor',
      label: '数据处理',
      icon: 'PROC',
      description: '数据转换和处理',
      category: '处理',
      defaultData: {
        label: '数据处理',
        config: {},
        status: 'idle',
      },
    },
    {
      id: 'condition-node',
      type: 'condition',
      label: '条件判断',
      icon: 'IF',
      description: '基于条件的分支',
      category: '逻辑',
      defaultData: {
        label: '条件判断',
        config: {},
        status: 'idle',
        condition: '',
      } as ConditionNodeData,
    },
    {
      id: 'loop-node',
      type: 'loop',
      label: '循环节点',
      icon: 'LOOP',
      description: '重复执行流程',
      category: '逻辑',
      defaultData: {
        label: '循环节点',
        config: {},
        status: 'idle',
        iterationType: 'count',
        maxIterations: 10,
      } as LoopNodeData,
    },
    {
      id: 'aggregate-node',
      type: 'aggregate',
      label: '聚合节点',
      icon: 'AGG',
      description: '数据聚合和统计',
      category: '处理',
      defaultData: {
        label: '聚合节点',
        config: {},
        status: 'idle',
        aggregationType: 'sum',
        inputFields: [],
        outputField: 'result',
      } as AggregateNodeData,
    },
    {
      id: 'api-node',
      type: 'api',
      label: 'API调用',
      icon: 'API',
      description: 'HTTP API接口调用',
      category: '集成',
      defaultData: {
        label: 'API调用',
        config: {},
        status: 'idle',
        url: '',
        method: 'GET',
        timeout: 5000,
        retries: 0,
      } as ApiNodeData,
    },
    {
      id: 'output-node',
      type: 'output',
      label: '输出节点',
      icon: 'OUT',
      description: '工作流的终点',
      category: '基础',
      defaultData: {
        label: '输出节点',
        config: {},
        status: 'idle',
      },
    },
  ]

  // 按类别分组的节点
  const categoryOrder = ['基础', 'AI', '处理', '逻辑', '集成'] as const
  const searchQuery = ref('')

  const filteredCategories = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return categoryOrder
      .map(category => {
        const nodes = nodeTemplates.filter(node => node.category === category)
        const filtered = query
          ? nodes.filter(node => {
              return (
                node.label.toLowerCase().includes(query) ||
                node.description.toLowerCase().includes(query)
              )
            })
          : nodes
        return { name: category, nodes: filtered }
      })
      .filter(category => category.nodes.length > 0)
  })

  // 当前展开的类别
  const expandedCategories = ref<Set<string>>(new Set(['基础', 'AI', '处理', '逻辑', '集成']))

  // 拖拽状态
  const draggedNode = ref<NodeTemplate | null>(null)

  // 切换类别展开状态
  const toggleCategory = (categoryName: string) => {
    if (expandedCategories.value.has(categoryName)) {
      expandedCategories.value.delete(categoryName)
    } else {
      expandedCategories.value.add(categoryName)
    }
  }

  // 处理拖拽开始
  const handleDragStart = (event: DragEvent, template: NodeTemplate) => {
    draggedNode.value = template

    // 设置拖拽数据
    if (event.dataTransfer) {
      event.dataTransfer.setData('application/json', JSON.stringify(template))
      event.dataTransfer.effectAllowed = 'copy'
    }
  }

  // 处理拖拽结束
  const handleDragEnd = () => {
    draggedNode.value = null
  }

  // 添加节点到画布中心
  const addNodeToCenter = (template: NodeTemplate) => {
    // 默认在画布中心添加节点
    const centerPosition = { x: 400, y: 300 }
    emit('add-node', template, centerPosition)
  }
</script>

<template>
  <div class="node-toolbar">
    <div class="toolbar-header">
      <h3 class="toolbar-title">节点库</h3>
      <div class="toolbar-subtitle">拖拽或点击添加节点</div>
      <div class="toolbar-search">
        <input v-model="searchQuery" class="search-input" placeholder="搜索节点" />
      </div>
    </div>

    <div class="toolbar-content">
      <div v-for="category in filteredCategories" :key="category.name" class="node-category">
        <div class="category-header" @click="toggleCategory(category.name)">
          <span class="category-toggle">
            {{ expandedCategories.has(category.name) ? '▼' : '▶' }}
          </span>
          <span class="category-name">{{ category.name }}</span>
          <span class="category-count">({{ category.nodes.length }})</span>
        </div>

        <transition name="category-slide">
          <div
            v-if="expandedCategories.has(category.name) || searchQuery.length > 0"
            class="category-nodes"
          >
            <div
              v-for="template in category.nodes"
              :key="template.id"
              class="node-template"
              :class="{ 'node-template--dragging': draggedNode?.id === template.id }"
              draggable="true"
              @dragstart="handleDragStart($event, template)"
              @dragend="handleDragEnd"
              @click="addNodeToCenter(template)"
            >
              <div class="node-icon" :class="`node-icon--${template.type}`">
                {{ template.icon }}
              </div>
              <div class="node-info">
                <div class="node-label">{{ template.label }}</div>
                <div class="node-description">{{ template.description }}</div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .node-toolbar {
    width: 100%;
    height: 100%;
    background: var(--color--background--light-2);
    border-right: var(--border);
    display: flex;
    flex-direction: column;
  }

  .toolbar-header {
    padding: var(--spacing--sm) var(--spacing--sm) var(--spacing--xs);
    border-bottom: var(--border);
    background: var(--color--background--light-3);
  }

  .toolbar-title {
    margin: 0;
    font-size: var(--font-size--md);
    font-weight: var(--font-weight--bold);
    color: var(--color--text--shade-1);
  }

  .toolbar-subtitle {
    margin-top: var(--spacing--4xs);
    font-size: var(--font-size--2xs);
    color: var(--color--text--tint-1);
  }

  .toolbar-search {
    margin-top: var(--spacing--xs);
  }

  .search-input {
    width: 100%;
    padding: var(--spacing--3xs) var(--spacing--2xs);
    border: var(--border);
    border-radius: var(--radius--lg);
    background: var(--color--background--light-2);
    color: var(--color--text--shade-1);
    font-size: var(--font-size--xs);
  }

  .search-input:focus {
    outline: none;
    border-color: var(--color--primary);
    box-shadow: 0 0 0 2px rgba(255, 109, 90, 0.15);
  }

  .toolbar-content {
    flex: 1;
    overflow-y: auto;
    padding: var(--spacing--xs) var(--spacing--sm);
  }

  .node-category {
    margin-bottom: var(--spacing--sm);
  }

  .category-header {
    display: flex;
    align-items: center;
    padding: var(--spacing--3xs) var(--spacing--2xs);
    background: transparent;
    border-radius: var(--radius--lg);
    cursor: pointer;
    transition: var(--transition-fast);
    user-select: none;
  }

  .category-header:hover {
    background: var(--color--background--light-1);
  }

  .category-toggle {
    width: 16px;
    font-size: var(--font-size--2xs);
    color: var(--color--text--tint-1);
    transition: var(--transition-fast);
  }

  .category-name {
    flex: 1;
    margin-left: var(--spacing--2xs);
    font-size: var(--font-size--xs);
    font-weight: var(--font-weight--medium);
    color: var(--color--text--shade-1);
  }

  .category-count {
    font-size: var(--font-size--2xs);
    color: var(--color--text--tint-1);
  }

  .category-nodes {
    padding: var(--spacing--2xs) 0 var(--spacing--xs);
  }

  .node-template {
    display: flex;
    align-items: center;
    padding: var(--spacing--2xs) var(--spacing--xs);
    margin-bottom: var(--spacing--2xs);
    border: 1px solid var(--color--foreground);
    border-radius: var(--radius--lg);
    background: var(--color--background--light-3);
    cursor: grab;
    transition: var(--transition-fast);
    user-select: none;
  }

  .node-template:hover {
    border-color: var(--color--primary);
    box-shadow: var(--shadow--light);
    transform: translateX(2px);
  }

  .node-template:active {
    cursor: grabbing;
  }

  .node-template--dragging {
    opacity: 0.6;
    transform: rotate(2deg);
  }

  .node-icon {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--font-size--2xs);
    font-weight: var(--font-weight--bold);
    border-radius: 10px;
    background: var(--color--background--light-2);
    color: var(--color--text--shade-1);
    margin-right: var(--spacing--2xs);
  }

  .node-icon--input {
    background: var(--color--orange-100);
    color: var(--node--icon--color--orange-red);
  }

  .node-icon--output {
    background: var(--color--green-100);
    color: var(--node--icon--color--green);
  }

  .node-icon--processor,
  .node-icon--api {
    background: var(--color--blue-200);
    color: var(--node--icon--color--blue);
  }

  .node-icon--llm {
    background: var(--color--orange-100);
    color: var(--node--icon--color--orange-red);
  }

  .node-icon--condition {
    background: var(--color--gold-50);
    color: var(--color--warning);
  }

  .node-icon--loop {
    background: var(--color--purple-200);
    color: var(--node--icon--color--purple);
  }

  .node-icon--aggregate {
    background: var(--color--neutral-150);
    color: var(--color--neutral-700);
  }

  .node-info {
    flex: 1;
    min-width: 0;
  }

  .node-label {
    font-size: var(--font-size--xs);
    font-weight: var(--font-weight--medium);
    color: var(--color--text--shade-1);
    margin-bottom: 2px;
  }

  .node-description {
    font-size: var(--font-size--2xs);
    color: var(--color--text--tint-1);
    line-height: 1.3;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* 动画效果 */
  .category-slide-enter-active,
  .category-slide-leave-active {
    transition: all var(--transition-normal);
    overflow: hidden;
  }

  .category-slide-enter-from,
  .category-slide-leave-to {
    opacity: 0;
    max-height: 0;
    padding-top: 0;
    padding-bottom: 0;
  }

  .category-slide-enter-to,
  .category-slide-leave-from {
    opacity: 1;
    max-height: 500px;
  }

  /* 滚动条样式 */
  .toolbar-content::-webkit-scrollbar {
    width: 6px;
  }

  .toolbar-content::-webkit-scrollbar-track {
    background: var(--color--background--light-2);
  }

  .toolbar-content::-webkit-scrollbar-thumb {
    background: var(--color--foreground);
    border-radius: var(--radius--lg);
  }

  .toolbar-content::-webkit-scrollbar-thumb:hover {
    background: var(--color--foreground--shade-2);
  }
</style>
