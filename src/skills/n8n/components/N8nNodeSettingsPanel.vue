<script setup lang="ts">
  import { computed } from 'vue'
  import type { WorkflowNode } from '@/types'
  import type { N8nLikeNodeRegistry } from '../types'
  import { shouldDisplayByOptions } from '../displayOptions'
  import N8nParameterInput from './N8nParameterInput.vue'

  interface Props {
    node: WorkflowNode
    registry: N8nLikeNodeRegistry
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    /**
     * 返回 patch，让外层决定写回 store 的策略
     */
    'update:node': [patch: Partial<WorkflowNode>]
  }>()

  const nodeType = computed(() => props.registry[props.node.type])

  const values = computed<Record<string, unknown>>(() => {
    // UI 渲染时同时可读 node.data 与 node.data.config（兼容你当前节点把字段放在顶层的方式）
    const config = (props.node.data as any)?.config || {}
    return { ...(props.node.data as any), ...config }
  })

  const visibleProperties = computed(() => {
    if (!nodeType.value) return []
    return nodeType.value.properties.filter(p => shouldDisplayByOptions(values.value, p.displayOptions))
  })

  const title = computed(() => nodeType.value?.displayName || props.node.type)
  const icon = computed(() => nodeType.value?.icon || '⚙️')

  const updateParam = (name: string, value: unknown) => {
    const nextData: any = { ...(props.node.data as any) }
    nextData.config = { ...(nextData.config || {}), [name]: value }

    // 兼容：如果节点顶层也存在同名字段（比如 prompt/model），同步更新
    if (Object.prototype.hasOwnProperty.call(nextData, name)) {
      nextData[name] = value
    }
    if (name === 'label') {
      nextData.label = String(value ?? '')
    }

    emit('update:node', { data: nextData })
  }
</script>

<template>
  <div class="n8n-settings">
    <div class="n8n-settings__header">
      <div class="n8n-settings__title">
        <span class="n8n-settings__icon">{{ icon }}</span>
        <div class="n8n-settings__text">
          <div class="n8n-settings__name">{{ title }}</div>
          <div class="n8n-settings__sub">{{ node.data.label }}</div>
        </div>
      </div>
    </div>

    <div v-if="!nodeType" class="n8n-empty">
      未找到节点类型定义：{{ node.type }}（请在 `skills/n8n` 的 registry 注册）
    </div>

    <div v-else class="n8n-settings__body">
      <N8nParameterInput
        v-for="p in visibleProperties"
        :key="p.name"
        :parameter="p"
        :model-value="values[p.name] ?? p.default"
        @update:model-value="updateParam(p.name, $event)"
      />
    </div>
  </div>
</template>

<style scoped>
  .n8n-settings {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--color-surface);
  }

  .n8n-settings__header {
    padding: var(--spacing-md);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-background);
  }

  .n8n-settings__title {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
  }

  .n8n-settings__icon {
    width: 32px;
    height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    font-size: 16px;
  }

  .n8n-settings__text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .n8n-settings__name {
    font-weight: var(--font-weight-semibold);
    font-size: var(--font-size-sm);
    color: var(--color-text);
  }

  .n8n-settings__sub {
    font-size: 11px;
    color: var(--color-text-muted);
  }

  .n8n-settings__body {
    padding: var(--spacing-md);
    overflow: auto;
  }

  .n8n-empty {
    padding: var(--spacing-md);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }
</style>

