<script setup lang="ts">
  import { computed } from 'vue'
  import { Handle, Position } from '@vue-flow/core'
  import type { AggregateNodeData } from '@/types'

  interface Props {
    id: string
    data: AggregateNodeData
    selected?: boolean
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:data': [data: AggregateNodeData]
    'node-click': [nodeId: string]
  }>()

  // 节点样式
  const nodeClasses = computed(() => [
    'n8n-node',
    'n8n-node--type-aggregate',
    props.data.status ? `n8n-node--${props.data.status}` : '',
    {
      'n8n-node--selected': props.selected,
    },
  ])

  const iconLabel = computed(() => 'AGG')

  const aggregationName = computed(() => {
    const names = {
      sum: '求和',
      average: '平均值',
      count: '计数',
      max: '最大值',
      min: '最小值',
      concat: '连接',
      merge: '合并',
    }
    return names[props.data.aggregationType] || '聚合'
  })

  // 处理节点点击
  const handleClick = () => {
    emit('node-click', props.id)
  }

  const nodeSubtitle = computed(() => {
    const output = props.data.outputField ? `输出:${props.data.outputField}` : '聚合'
    return `${aggregationName.value} ${output}`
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
    background: var(--color--neutral-500);
  }
</style>