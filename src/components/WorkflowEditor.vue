<script setup lang="ts">
  import { ref, onMounted, watch, computed } from 'vue'
  import { VueFlow, useVueFlow } from '@vue-flow/core'
  import { useWorkflowStore } from '@/stores/workflow'
  import { useUIStore } from '@/stores/ui'
  import NodeToolbar from './workflow/panels/NodeToolbar.vue'
  import NodeDetailsPanel from './workflow/panels/NodeDetailsPanel.vue'
  import LLMNode from './workflow/nodes/LLMNode.vue'
  import ConditionNode from './workflow/nodes/ConditionNode.vue'
  import LoopNode from './workflow/nodes/LoopNode.vue'
  import ApiNode from './workflow/nodes/ApiNode.vue'
  import AggregateNode from './workflow/nodes/AggregateNode.vue'
  import { useWorkflowExecution } from '@/composables/useWorkflowExecution'
  import type { NodeType, AINodeData, WorkflowNode, WorkflowEdge } from '@/types'

  // 初始化Vue Flow
  const { addNodes, addEdges, onConnect, screenToFlowCoordinate } = useVueFlow()
  
  // 声明store变量
  let workflowStore: ReturnType<typeof useWorkflowStore>
  let uiStore: ReturnType<typeof useUIStore>

  const execution = useWorkflowExecution()

  const canExecute = computed(() => execution.canExecute.value)
  const isExecuting = computed(() => execution.isExecuting.value)

  // 画布容器引用
  const vueFlowWrapper = ref<HTMLElement>()

  // 生成唯一ID
  const generateId = () => `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  const generateEdgeId = () => `edge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  // 示例数据
  const initialNodes = [
    {
      id: '1',
      type: 'input',
      position: { x: 250, y: 25 },
      data: {
        label: '开始节点',
        config: {},
        status: 'idle'
      }
    },
    {
      id: '2',
      type: 'llm',
      position: { x: 100, y: 125 },
      data: {
        label: 'AI处理节点',
        config: {},
        status: 'idle',
        prompt: '请分析以下内容...',
        model: 'gpt-4',
        temperature: 0.7,
        maxTokens: 2000,
        provider: 'openai'
      } as AINodeData
    }
  ]

  const initialEdges: WorkflowEdge[] = [
    {
      id: 'e1-2',
      source: '1',
      target: '2',
      type: 'default' as const
    }
  ]

  // 处理拖拽添加节点
  const handleDrop = (event: DragEvent) => {
    event.preventDefault()

    if (!event.dataTransfer) return

    try {
      const templateData = event.dataTransfer.getData('application/json')
      const template = JSON.parse(templateData)

      // 将屏幕坐标转换为流程图坐标
      const position = screenToFlowCoordinate({
        x: event.clientX,
        y: event.clientY
      })

      createNodeFromTemplate(template, position)
    } catch (error) {
      console.error('Failed to add node from drop:', error)
    }
  }

  // 从模板创建节点
  const createNodeFromTemplate = (template: any, position: { x: number; y: number }) => {
    if (!workflowStore) return

    const newNode: WorkflowNode = {
      id: generateId(),
      type: template.type as NodeType,
      position,
      data: {
        ...template.defaultData,
        label: template.label
      }
    }

    addNodes([newNode])
    workflowStore.addNode(newNode)
  }

  // 处理从工具栏添加节点
  const handleAddNode = (template: any, position: { x: number; y: number }) => {
    createNodeFromTemplate(template, position)
  }

  // 防止默认拖拽行为
  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy'
    }
  }

  // 处理节点数据更新
  const handleNodeDataUpdate = (nodeId: string, newData: any) => {
    if (!workflowStore) return
    workflowStore.updateNode(nodeId, { data: newData })
  }

  // 处理节点点击
  const handleNodeClick = (nodeId: string) => {
    if (!workflowStore) return
    workflowStore.selectNode(nodeId)
  }

  const handleExecute = async () => {
    if (!workflowStore) return
    await execution.executeWorkflow(
      workflowStore.nodes as WorkflowNode[],
      workflowStore.edges as WorkflowEdge[]
    )
  }

  const handleStop = () => {
    execution.stopExecution()
  }

  // 连接处理
  onConnect(params => {
    if (!workflowStore) return

    const edge: WorkflowEdge = {
      id: generateEdgeId(),
      source: params.source,
      target: params.target,
      type: 'default' as const,
      ...(params.sourceHandle && { sourceHandle: params.sourceHandle }),
      ...(params.targetHandle && { targetHandle: params.targetHandle })
    }
    addEdges([edge])
    workflowStore.addEdge(edge)
  })

  // 组件挂载时初始化
  onMounted(() => {
    // 初始化stores
    workflowStore = useWorkflowStore()
    uiStore = useUIStore()

    // 添加示例节点
    addNodes(initialNodes)
    addEdges(initialEdges)

    // 同步到状态管理
    workflowStore.addNodes(initialNodes as WorkflowNode[])
    workflowStore.addEdges(initialEdges)
  })

  watch(
    () => execution.currentExecutingNode.value,
    (nodeId, oldNodeId) => {
      if (!workflowStore) return
      if (oldNodeId) {
        workflowStore.updateNodeData(oldNodeId, { status: 'idle' })
      }
      if (nodeId) {
        workflowStore.updateNodeData(nodeId, { status: 'running' })
      }
    }
  )

  watch(
    () => execution.executionStatus.value,
    (status, oldStatus) => {
      if (!workflowStore) return
      if (status === 'completed' && oldStatus === 'running') {
        workflowStore.nodes.forEach(node => {
          workflowStore.updateNodeData(node.id, { status: 'success' })
        })
      } else if (status === 'failed') {
        if (execution.currentExecutingNode.value) {
          workflowStore.updateNodeData(execution.currentExecutingNode.value, {
            status: 'error',
          })
        }
      } else if (status === 'idle') {
        workflowStore.nodes.forEach(node => {
          workflowStore.updateNodeData(node.id, { status: 'idle' })
        })
      }
    }
  )
</script>

<template>
  <div class="workflow-editor">
    <!-- 侧边栏 -->
      <div
        v-if="!uiStore || !uiStore.sidebarCollapsed"
        class="sidebar"
        :style="{ width: `${uiStore?.layoutConfig.sidebarWidth || 360}px` }"
      >
        <NodeToolbar @add-node="handleAddNode" />
      </div>

    <!-- 主编辑区域 -->
    <div class="editor-main">
      <!-- 顶部工具栏 -->
      <div class="editor-toolbar">
        <div class="toolbar-left">
          <button
            v-if="uiStore"
            @click="uiStore.toggleSidebar()"
            class="toolbar-button"
            :title="uiStore.sidebarCollapsed ? '显示侧边栏' : '隐藏侧边栏'"
          >
            {{ uiStore.sidebarCollapsed ? '☰' : '✕' }}
          </button>
          <button
            v-else
            class="toolbar-button"
            disabled
            title="加载中..."
          >
            ☰
          </button>

          <div class="toolbar-separator"></div>

          <button
            class="toolbar-button"
            :disabled="!workflowStore?.canUndo"
            @click="workflowStore?.undo()"
            title="撤销"
          >
            Undo
          </button>
          <button
            class="toolbar-button"
            :disabled="!workflowStore?.canRedo"
            @click="workflowStore?.redo()"
            title="重做"
          >
            Redo
          </button>

          <div class="toolbar-separator"></div>

          <button
            class="toolbar-button primary"
            :disabled="!canExecute"
            @click="handleExecute"
            title="运行工作流"
          >
            {{ isExecuting ? '运行中' : '运行' }}
          </button>
          <button class="toolbar-button" :disabled="!isExecuting" @click="handleStop" title="停止">
            停止
          </button>
        </div>

        <div class="toolbar-center">
          <div class="workflow-info">
            <span class="workflow-stats">
              节点: {{ workflowStore?.workflowStats.nodeCount || 0 }} | 连线:
              {{ workflowStore?.workflowStats.edgeCount || 0 }}
            </span>
          </div>
        </div>

        <div class="toolbar-right">
          <button class="toolbar-button" title="适应视图">适应</button>
          <button class="toolbar-button" title="缩放重置">重置</button>
          <button
            v-if="uiStore"
            @click="uiStore.togglePropertiesPanel()"
            class="toolbar-button"
            :title="uiStore.propertiesPanelCollapsed ? '显示属性面板' : '隐藏属性面板'"
          >
            {{ uiStore.propertiesPanelCollapsed ? '📋' : '✕' }}
          </button>
          <button
            v-if="uiStore"
            @click="uiStore.toggleFullscreen()"
            class="toolbar-button"
            title="全屏"
          >
            ⛶
          </button>
        </div>
      </div>

      <!-- Vue Flow 画布 -->
      <div
        ref="vueFlowWrapper"
        class="vue-flow-wrapper"
        @drop="handleDrop"
        @dragover="handleDragOver"
      >
        <VueFlow 
          fit-view-on-init 
          class="vue-flow-container"
        >
          <!-- 自定义节点模板 -->
          <template #node-input="props">
            <div
              :class="[
                'n8n-node',
                'n8n-node--type-input',
                'n8n-node--trigger',
                props.selected ? 'n8n-node--selected' : '',
                props.data.status ? `n8n-node--${props.data.status}` : '',
              ]"
            >
              <div class="n8n-node__icon">
                <span>IN</span>
              </div>
              <div class="n8n-node__label">
                <div class="n8n-node__title">{{ props.data.label }}</div>
                <div class="n8n-node__subtitle">触发器</div>
              </div>
            </div>
          </template>

          <template #node-llm="props">
            <LLMNode
              :id="props.id"
              :data="props.data"
              :selected="props.selected"
              @update:data="handleNodeDataUpdate(props.id, $event)"
              @node-click="handleNodeClick"
            />
          </template>

          <template #node-condition="props">
            <ConditionNode
              :id="props.id"
              :data="props.data"
              :selected="props.selected"
              @update:data="handleNodeDataUpdate(props.id, $event)"
              @node-click="handleNodeClick"
            />
          </template>

          <template #node-loop="props">
            <LoopNode
              :id="props.id"
              :data="props.data"
              :selected="props.selected"
              @update:data="handleNodeDataUpdate(props.id, $event)"
              @node-click="handleNodeClick"
            />
          </template>

          <template #node-api="props">
            <ApiNode
              :id="props.id"
              :data="props.data"
              :selected="props.selected"
              @update:data="handleNodeDataUpdate(props.id, $event)"
              @node-click="handleNodeClick"
            />
          </template>

          <template #node-aggregate="props">
            <AggregateNode
              :id="props.id"
              :data="props.data"
              :selected="props.selected"
              @update:data="handleNodeDataUpdate(props.id, $event)"
              @node-click="handleNodeClick"
            />
          </template>

          <template #node-processor="props">
            <div
              :class="[
                'n8n-node',
                'n8n-node--type-processor',
                props.selected ? 'n8n-node--selected' : '',
                props.data.status ? `n8n-node--${props.data.status}` : '',
              ]"
            >
              <div class="n8n-node__icon">
                <span>PROC</span>
              </div>
              <div class="n8n-node__label">
                <div class="n8n-node__title">{{ props.data.label }}</div>
                <div class="n8n-node__subtitle">处理节点</div>
              </div>
            </div>
          </template>

          <template #node-default="props">
            <div
              :class="[
                'n8n-node',
                'n8n-node--type-processor',
                props.selected ? 'n8n-node--selected' : '',
                props.data.status ? `n8n-node--${props.data.status}` : '',
              ]"
            >
              <div class="n8n-node__icon">
                <span>PROC</span>
              </div>
              <div class="n8n-node__label">
                <div class="n8n-node__title">{{ props.data.label }}</div>
                <div class="n8n-node__subtitle">处理节点</div>
              </div>
            </div>
          </template>

          <template #node-output="props">
            <div
              :class="[
                'n8n-node',
                'n8n-node--type-output',
                props.selected ? 'n8n-node--selected' : '',
                props.data.status ? `n8n-node--${props.data.status}` : '',
              ]"
            >
              <div class="n8n-node__icon">
                <span>OUT</span>
              </div>
              <div class="n8n-node__label">
                <div class="n8n-node__title">{{ props.data.label }}</div>
                <div class="n8n-node__subtitle">输出</div>
              </div>
            </div>
          </template>
        </VueFlow>
      </div>
    </div>

    <!-- 右侧属性面板 -->
    <div
      v-if="!uiStore || !uiStore.propertiesPanelCollapsed"
      class="properties-panel"
      :style="{ width: `${uiStore?.layoutConfig.propertiesPanelWidth || 360}px` }"
    >
      <NodeDetailsPanel />
    </div>
  </div>
</template>

<style scoped>
  .workflow-editor {
    width: 100%;
    height: 100%;
    display: flex;
    background: var(--color--background);
  }

  .sidebar {
    height: 100%;
    background: var(--color--background--light-2);
    border-right: var(--border);
    overflow: hidden;
    transition: width var(--transition-normal);
  }

  .editor-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .editor-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--spacing--3xs) var(--spacing--sm);
    background: var(--color--background--light-3);
    border-bottom: var(--border);
    height: 48px;
  }

  .toolbar-left,
  .toolbar-center,
  .toolbar-right {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
  }

  .toolbar-center {
    flex: 1;
    justify-content: center;
  }

  .toolbar-button {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 64px;
    height: 32px;
    border: 1px solid var(--color--foreground);
    border-radius: var(--radius--lg);
    background: var(--color--background--light-2);
    color: var(--color--text--shade-1);
    cursor: pointer;
    transition: var(--transition-fast);
    font-size: var(--font-size--2xs);
  }

  .toolbar-button:hover {
    background: var(--color--background--light-1);
    color: var(--color--text--shade-1);
  }

  .toolbar-button.primary {
    background: var(--button--color--background--primary);
    border-color: var(--button--border-color--primary);
    color: var(--button--color--text--primary);
  }

  .toolbar-button.primary:hover {
    background: var(--color--orange-400);
  }

  .toolbar-separator {
    width: 1px;
    height: 20px;
    background: var(--color--foreground);
    margin: 0 var(--spacing--2xs);
  }

  .workflow-info {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
  }

  .workflow-stats {
    font-size: var(--font-size--2xs);
    color: var(--color--text--tint-1);
  }

  .vue-flow-wrapper {
    flex: 1;
    position: relative;
  }

  .vue-flow-container {
    width: 100%;
    height: 100%;
    background: var(--vf-background);
  }

  .properties-panel {
    height: 100%;
    background: var(--color--background--light-3);
    border-left: var(--border);
    overflow: hidden;
    transition: width var(--transition-normal);
  }

  /* 拖拽时的样式 */
  .vue-flow-wrapper[data-dragging='true'] {
    cursor: copy;
  }

  .vue-flow-wrapper[data-dragging='true'] .vue-flow-container {
    pointer-events: none;
  }
</style>
