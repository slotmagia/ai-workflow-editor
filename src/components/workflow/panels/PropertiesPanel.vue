<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useWorkflowStore } from '@/stores/workflow'
  import ExecutionPanel from './ExecutionPanel.vue'
  import { createN8nLikeNodeRegistry } from '@/skills/n8n'
  import N8nNodeSettingsPanel from '@/skills/n8n/components/N8nNodeSettingsPanel.vue'

  const workflowStore = useWorkflowStore()

  const registry = createN8nLikeNodeRegistry()

  type TabKey = 'node' | 'execution'
  const activeTab = ref<TabKey>('execution')

  const selectedNode = computed(() => workflowStore.selectedNodes[0] || null)

  watch(
    () => selectedNode.value?.id,
    id => {
      if (id) activeTab.value = 'node'
    }
  )

  const handlePatchNode = (patch: any) => {
    if (!selectedNode.value) return
    workflowStore.updateNode(selectedNode.value.id, patch)
  }
</script>

<template>
  <div class="properties-panel">
    <div class="panel-tabs">
      <button
        class="tab"
        :class="{ 'tab--active': activeTab === 'node' }"
        :disabled="!selectedNode"
        @click="activeTab = 'node'"
        title="节点配置"
      >
        节点
      </button>
      <button
        class="tab"
        :class="{ 'tab--active': activeTab === 'execution' }"
        @click="activeTab = 'execution'"
        title="执行"
      >
        执行
      </button>
    </div>

    <div class="panel-body">
      <div v-if="activeTab === 'node'">
        <div v-if="!selectedNode" class="empty">
          请选择一个节点以查看配置
        </div>
        <N8nNodeSettingsPanel
          v-else
          :node="selectedNode"
          :registry="registry"
          @update:node="handlePatchNode"
        />
      </div>

      <div v-else class="execution-wrapper">
        <ExecutionPanel />
      </div>
    </div>
  </div>
</template>

<style scoped>
  .properties-panel {
    width: 100%;
    height: 100%;
    background: var(--color-surface);
    border-left: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
  }

  .panel-tabs {
    display: flex;
    gap: var(--spacing-xs);
    padding: var(--spacing-sm);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-background);
  }

  .tab {
    flex: 1;
    height: 32px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: var(--font-size-sm);
    cursor: pointer;
    transition: var(--transition-fast);
  }

  .tab:hover {
    border-color: var(--color-primary);
  }

  .tab:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .tab--active {
    border-color: var(--color-primary);
    background: var(--color-background);
    box-shadow: 0 0 0 1px var(--color-primary);
  }

  .panel-body {
    flex: 1;
    overflow: hidden;
  }

  .empty {
    padding: var(--spacing-md);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .execution-wrapper {
    height: 100%;
  }
</style>

