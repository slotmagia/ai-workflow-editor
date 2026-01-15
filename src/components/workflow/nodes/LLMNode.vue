<script setup lang="ts">
  import { computed } from 'vue'
  import { Handle, Position } from '@vue-flow/core'
  import type { AINodeData } from '@/types'

  interface Props {
    id: string
    data: AINodeData
    selected?: boolean
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:data': [data: AINodeData]
    'node-click': [nodeId: string]
  }>()

  // 节点样式
  const nodeClasses = computed(() => [
    'n8n-node',
    'n8n-node--type-llm',
    props.data.status ? `n8n-node--${props.data.status}` : '',
    {
      'n8n-node--selected': props.selected,
    },
  ])

  const iconLabel = computed(() => 'AI')

  const nodeSubtitle = computed(() => {
    if (props.data.model) return props.data.model
    if (props.data.provider) return props.data.provider
    return 'LLM'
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
      id="output"
      type="source"
      :position="Position.Right"
      class="node-handle node-handle--output"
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
</style>
