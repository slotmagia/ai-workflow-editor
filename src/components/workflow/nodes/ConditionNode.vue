<script setup lang="ts">
  import { computed } from 'vue'
  import { Handle, Position } from '@vue-flow/core'
  import type { ConditionNodeData } from '@/types'

  interface Props {
    id: string
    data: ConditionNodeData
    selected?: boolean
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:data': [data: ConditionNodeData]
    'node-click': [nodeId: string]
  }>()

  // 节点样式
  const nodeClasses = computed(() => [
    'n8n-node',
    'n8n-node--type-condition',
    props.data.status ? `n8n-node--${props.data.status}` : '',
    {
      'n8n-node--selected': props.selected,
    },
  ])

  const iconLabel = computed(() => 'IF')

  const nodeSubtitle = computed(() => {
    if (props.data.condition) return props.data.condition
    return '条件判断'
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
      id="output-true"
      type="source"
      :position="Position.Right"
      :style="{ top: '60%' }"
      class="node-handle node-handle--output node-handle--true"
    />
    <Handle
      id="output-false"
      type="source"
      :position="Position.Right"
      :style="{ top: '80%' }"
      class="node-handle node-handle--output node-handle--false"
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

  .node-handle--true {
    background: var(--color--success);
  }

  .node-handle--false {
    background: var(--color--danger);
  }
</style>
