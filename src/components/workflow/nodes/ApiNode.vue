<script setup lang="ts">
  import { computed } from 'vue'
  import { Handle, Position } from '@vue-flow/core'
  import type { ApiNodeData } from '@/types'

  interface Props {
    id: string
    data: ApiNodeData
    selected?: boolean
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:data': [data: ApiNodeData]
    'node-click': [nodeId: string]
  }>()

  // 节点样式
  const nodeClasses = computed(() => [
    'n8n-node',
    'n8n-node--type-api',
    props.data.status ? `n8n-node--${props.data.status}` : '',
    {
      'n8n-node--selected': props.selected,
    },
  ])

  const iconLabel = computed(() => 'API')

  // 处理节点点击
  const handleClick = () => {
    emit('node-click', props.id)
  }

  const nodeSubtitle = computed(() => {
    if (props.data.method && props.data.url) {
      return `${props.data.method} ${props.data.url}`
    }
    return props.data.method || 'API调用'
  })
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
      id="output-success"
      type="source"
      :position="Position.Right"
      :style="{ top: '60%' }"
      class="node-handle node-handle--output node-handle--success"
    />
    <Handle
      id="output-error"
      type="source"
      :position="Position.Right"
      :style="{ top: '80%' }"
      class="node-handle node-handle--output node-handle--error"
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

  .node-handle--success {
    background: var(--color--success);
  }

  .node-handle--error {
    background: var(--color--danger);
  }
</style>