<script setup lang="ts">
  import { computed } from 'vue'
  import { Handle, Position } from '@vue-flow/core'
  import type { LoopNodeData } from '@/types'

  interface Props {
    id: string
    data: LoopNodeData
    selected?: boolean
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:data': [data: LoopNodeData]
    'node-click': [nodeId: string]
  }>()

  // 节点样式
  const nodeClasses = computed(() => [
    'n8n-node',
    'n8n-node--type-loop',
    props.data.status ? `n8n-node--${props.data.status}` : '',
    {
      'n8n-node--selected': props.selected,
    },
  ])

  const iconLabel = computed(() => 'LOOP')

  const nodeSubtitle = computed(() => {
    switch (props.data.iterationType) {
      case 'count':
        return `计数${props.data.maxIterations ? `(${props.data.maxIterations})` : ''}`
      case 'condition':
        return props.data.condition || '条件循环'
      case 'array':
        return props.data.arrayPath || '数组循环'
      default:
        return '循环节点'
    }
  })

  // 处理节点点击
  const handleClick = () => {
    emit('node-click', props.id)
  }
</script>

<template>
  <div :class="nodeClasses" @click="handleClick">
    <!-- 输入句柄 -->
    <Handle
      id="input"
      type="target"
      :position="Position.Left"
      class="node-handle node-handle--input"
    />

    <div class="n8n-node__icon">
      <span>{{ iconLabel }}</span>
    </div>

    <div class="n8n-node__label">
      <div class="n8n-node__title">{{ data.label }}</div>
      <div class="n8n-node__subtitle">{{ nodeSubtitle }}</div>
    </div>

    <!-- 输出句柄 -->
    <Handle
      id="output-loop"
      type="source"
      :position="Position.Right"
      :style="{ top: '60%' }"
      class="node-handle node-handle--output node-handle--loop"
    />
    <Handle
      id="output-end"
      type="source"
      :position="Position.Right"
      :style="{ top: '80%' }"
      class="node-handle node-handle--output node-handle--end"
    />
  </div>
</template>

<style scoped>
  .node-handle {
    width: 12px;
    height: 12px;
    background: var(--vf-handle);
    border: 2px solid var(--vf-node-bg);
    border-radius: 50%;
  }

  .node-handle--input {
    left: -6px;
  }

  .node-handle--output {
    right: -6px;
  }

  .node-handle--loop {
    background: var(--color--secondary);
  }

  .node-handle--end {
    background: var(--color--success);
  }
</style>