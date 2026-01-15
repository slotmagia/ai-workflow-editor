<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useWorkflowStore } from '@/stores/workflow'
  import type {
    AINodeData,
    ApiNodeData,
    AggregateNodeData,
    ConditionNodeData,
    LoopNodeData,
    WorkflowNode,
  } from '@/types'

  const workflowStore = useWorkflowStore()
  const activeTab = ref<'parameters' | 'settings'>('parameters')
  const headerJsonError = ref(false)
  const headersText = ref('')

  const selectedNode = computed<WorkflowNode | null>(() => {
    return workflowStore.selectedNodes[0] ?? null
  })

  const nodeTypeLabel = computed(() => {
    if (!selectedNode.value) return ''
    const labels: Record<string, string> = {
      input: '输入节点',
      output: '输出节点',
      llm: 'LLM节点',
      processor: '数据处理',
      condition: '条件判断',
      loop: '循环节点',
      aggregate: '聚合节点',
      api: 'API调用',
    }
    return labels[selectedNode.value.type] || '节点'
  })

  const updateNodeData = (updates: Record<string, unknown>) => {
    if (!selectedNode.value) return
    workflowStore.updateNodeData(selectedNode.value.id, updates)
  }

  const handleHeadersChange = (event: Event) => {
    if (!selectedNode.value || selectedNode.value.type !== 'api') return
    const target = event.target as HTMLTextAreaElement
    headersText.value = target.value
    try {
      const headers = JSON.parse(target.value || '{}')
      headerJsonError.value = false
      updateNodeData({ headers })
    } catch (error) {
      headerJsonError.value = true
    }
  }

  const handleInputFieldsChange = (event: Event) => {
    if (!selectedNode.value || selectedNode.value.type !== 'aggregate') return
    const target = event.target as HTMLTextAreaElement
    const fields = target.value.split('\n').filter(field => field.trim())
    updateNodeData({ inputFields: fields })
  }

  watch(selectedNode, () => {
    headerJsonError.value = false
    activeTab.value = 'parameters'
    if (selectedNode.value?.type === 'api') {
      const data = selectedNode.value.data as ApiNodeData
      headersText.value = JSON.stringify(data.headers || {}, null, 2)
    } else {
      headersText.value = ''
    }
  })
</script>

<template>
  <div class="node-details-panel">
    <div class="panel-header">
      <div>
        <h3 class="panel-title">节点设置</h3>
        <div v-if="selectedNode" class="panel-subtitle">{{ nodeTypeLabel }}</div>
        <div v-else class="panel-subtitle">选择一个节点以编辑参数</div>
      </div>
    </div>

    <div class="panel-tabs">
      <button
        class="panel-tab"
        :class="{ active: activeTab === 'parameters' }"
        @click="activeTab = 'parameters'"
      >
        参数
      </button>
      <button
        class="panel-tab"
        :class="{ active: activeTab === 'settings' }"
        @click="activeTab = 'settings'"
      >
        设置
      </button>
    </div>

    <div class="panel-content">
      <div v-if="!selectedNode" class="panel-empty">
        请选择画布中的节点以查看配置。
      </div>

      <template v-else>
        <div v-if="activeTab === 'parameters'" class="panel-section">
          <div class="form-field">
            <label>节点名称</label>
            <input
              class="form-input"
              :value="selectedNode.data.label"
              @input="updateNodeData({ label: ($event.target as HTMLInputElement).value })"
            />
          </div>

          <template v-if="selectedNode.type === 'llm'">
            <div class="form-field">
              <label>提供商</label>
              <select
                class="form-select"
                :value="(selectedNode.data as AINodeData).provider"
                @change="updateNodeData({ provider: ($event.target as HTMLSelectElement).value })"
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="local">本地模型</option>
              </select>
            </div>
            <div class="form-field">
              <label>模型</label>
              <input
                class="form-input"
                :value="(selectedNode.data as AINodeData).model"
                @input="updateNodeData({ model: ($event.target as HTMLInputElement).value })"
              />
            </div>
            <div class="form-field">
              <label>提示词</label>
              <textarea
                class="form-textarea"
                rows="4"
                :value="(selectedNode.data as AINodeData).prompt"
                @input="updateNodeData({ prompt: ($event.target as HTMLTextAreaElement).value })"
              />
            </div>
            <div class="form-row">
              <div class="form-field">
                <label>温度</label>
                <input
                  class="form-input"
                  type="number"
                  min="0"
                  max="1"
                  step="0.1"
                  :value="(selectedNode.data as AINodeData).temperature ?? 0.7"
                  @input="
                    updateNodeData({
                      temperature: parseFloat(($event.target as HTMLInputElement).value),
                    })
                  "
                />
              </div>
              <div class="form-field">
                <label>最大Token</label>
                <input
                  class="form-input"
                  type="number"
                  min="1"
                  :value="(selectedNode.data as AINodeData).maxTokens ?? 2000"
                  @input="
                    updateNodeData({
                      maxTokens: parseInt(($event.target as HTMLInputElement).value),
                    })
                  "
                />
              </div>
            </div>
          </template>

          <template v-else-if="selectedNode.type === 'condition'">
            <div class="form-field">
              <label>条件表达式</label>
              <textarea
                class="form-textarea"
                rows="3"
                :value="(selectedNode.data as ConditionNodeData).condition"
                @input="updateNodeData({ condition: ($event.target as HTMLTextAreaElement).value })"
              />
            </div>
            <div class="form-row">
              <div class="form-field">
                <label>真分支</label>
                <input
                  class="form-input"
                  :value="(selectedNode.data as ConditionNodeData).truePath || ''"
                  @input="updateNodeData({ truePath: ($event.target as HTMLInputElement).value })"
                />
              </div>
              <div class="form-field">
                <label>假分支</label>
                <input
                  class="form-input"
                  :value="(selectedNode.data as ConditionNodeData).falsePath || ''"
                  @input="updateNodeData({ falsePath: ($event.target as HTMLInputElement).value })"
                />
              </div>
            </div>
          </template>

          <template v-else-if="selectedNode.type === 'loop'">
            <div class="form-field">
              <label>循环类型</label>
              <select
                class="form-select"
                :value="(selectedNode.data as LoopNodeData).iterationType"
                @change="updateNodeData({ iterationType: ($event.target as HTMLSelectElement).value })"
              >
                <option value="count">计数循环</option>
                <option value="condition">条件循环</option>
                <option value="array">数组循环</option>
              </select>
            </div>
            <div v-if="(selectedNode.data as LoopNodeData).iterationType === 'count'" class="form-field">
              <label>最大迭代次数</label>
              <input
                class="form-input"
                type="number"
                min="1"
                :value="(selectedNode.data as LoopNodeData).maxIterations ?? 10"
                @input="
                  updateNodeData({
                    maxIterations: parseInt(($event.target as HTMLInputElement).value),
                  })
                "
              />
            </div>
            <div
              v-else-if="(selectedNode.data as LoopNodeData).iterationType === 'condition'"
              class="form-field"
            >
              <label>循环条件</label>
              <textarea
                class="form-textarea"
                rows="3"
                :value="(selectedNode.data as LoopNodeData).condition || ''"
                @input="updateNodeData({ condition: ($event.target as HTMLTextAreaElement).value })"
              />
            </div>
            <div v-else class="form-field">
              <label>数组路径</label>
              <input
                class="form-input"
                :value="(selectedNode.data as LoopNodeData).arrayPath || ''"
                @input="updateNodeData({ arrayPath: ($event.target as HTMLInputElement).value })"
              />
            </div>
          </template>

          <template v-else-if="selectedNode.type === 'api'">
            <div class="form-row">
              <div class="form-field">
                <label>方法</label>
                <select
                  class="form-select"
                  :value="(selectedNode.data as ApiNodeData).method"
                  @change="updateNodeData({ method: ($event.target as HTMLSelectElement).value })"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                  <option value="PATCH">PATCH</option>
                </select>
              </div>
              <div class="form-field">
                <label>URL</label>
                <input
                  class="form-input"
                  :value="(selectedNode.data as ApiNodeData).url"
                  @input="updateNodeData({ url: ($event.target as HTMLInputElement).value })"
                />
              </div>
            </div>
            <div class="form-field">
              <label>请求头 (JSON)</label>
              <textarea
                class="form-textarea"
                rows="4"
              :value="headersText"
                @input="handleHeadersChange"
              />
              <div v-if="headerJsonError" class="form-hint error">JSON 格式不正确</div>
            </div>
            <div class="form-field">
              <label>请求体</label>
              <textarea
                class="form-textarea"
                rows="4"
                :value="(selectedNode.data as ApiNodeData).requestBody || ''"
                @input="updateNodeData({ requestBody: ($event.target as HTMLTextAreaElement).value })"
              />
            </div>
            <div class="form-row">
              <div class="form-field">
                <label>超时(ms)</label>
                <input
                  class="form-input"
                  type="number"
                  min="1000"
                  :value="(selectedNode.data as ApiNodeData).timeout ?? 5000"
                  @input="updateNodeData({ timeout: parseInt(($event.target as HTMLInputElement).value) })"
                />
              </div>
              <div class="form-field">
                <label>重试次数</label>
                <input
                  class="form-input"
                  type="number"
                  min="0"
                  :value="(selectedNode.data as ApiNodeData).retries ?? 0"
                  @input="updateNodeData({ retries: parseInt(($event.target as HTMLInputElement).value) })"
                />
              </div>
            </div>
          </template>

          <template v-else-if="selectedNode.type === 'aggregate'">
            <div class="form-field">
              <label>聚合类型</label>
              <select
                class="form-select"
                :value="(selectedNode.data as AggregateNodeData).aggregationType"
                @change="
                  updateNodeData({ aggregationType: ($event.target as HTMLSelectElement).value })
                "
              >
                <option value="sum">求和</option>
                <option value="average">平均值</option>
                <option value="count">计数</option>
                <option value="max">最大值</option>
                <option value="min">最小值</option>
                <option value="concat">连接</option>
                <option value="merge">合并</option>
              </select>
            </div>
            <div class="form-field">
              <label>输入字段</label>
              <textarea
                class="form-textarea"
                rows="4"
                :value="(selectedNode.data as AggregateNodeData).inputFields.join('\n')"
                @input="handleInputFieldsChange"
              />
            </div>
            <div class="form-row">
              <div class="form-field">
                <label>输出字段</label>
                <input
                  class="form-input"
                  :value="(selectedNode.data as AggregateNodeData).outputField"
                  @input="updateNodeData({ outputField: ($event.target as HTMLInputElement).value })"
                />
              </div>
              <div class="form-field">
                <label>分组字段</label>
                <input
                  class="form-input"
                  :value="(selectedNode.data as AggregateNodeData).groupBy || ''"
                  @input="updateNodeData({ groupBy: ($event.target as HTMLInputElement).value })"
                />
              </div>
            </div>
          </template>
        </div>

        <div v-else class="panel-section">
          <div class="form-field">
            <label>描述</label>
            <textarea
              class="form-textarea"
              rows="3"
              :value="selectedNode.data.description || ''"
              @input="updateNodeData({ description: ($event.target as HTMLTextAreaElement).value })"
            />
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
  .node-details-panel {
    width: 100%;
    height: 100%;
    background: var(--color--background--light-3);
    border-left: var(--border);
    display: flex;
    flex-direction: column;
  }

  .panel-header {
    padding: var(--spacing--sm) var(--spacing--md);
    border-bottom: var(--border);
  }

  .panel-title {
    margin: 0;
    font-size: var(--font-size--md);
    font-weight: var(--font-weight--bold);
    color: var(--color--text--shade-1);
  }

  .panel-subtitle {
    margin-top: var(--spacing--4xs);
    font-size: var(--font-size--2xs);
    color: var(--color--text--tint-1);
  }

  .panel-tabs {
    display: flex;
    gap: var(--spacing--2xs);
    padding: var(--spacing--xs) var(--spacing--md);
    border-bottom: var(--border);
  }

  .panel-tab {
    border: 1px solid transparent;
    padding: var(--spacing--4xs) var(--spacing--sm);
    border-radius: var(--radius--lg);
    background: transparent;
    font-size: var(--font-size--xs);
    color: var(--color--text--tint-1);
    cursor: pointer;
  }

  .panel-tab.active {
    border-color: var(--color--foreground);
    background: var(--color--background--light-2);
    color: var(--color--text--shade-1);
  }

  .panel-content {
    flex: 1;
    overflow-y: auto;
    padding: var(--spacing--sm) var(--spacing--md) var(--spacing--md);
  }

  .panel-empty {
    font-size: var(--font-size--xs);
    color: var(--color--text--tint-1);
    padding: var(--spacing--sm);
  }

  .panel-section {
    display: flex;
    flex-direction: column;
    gap: var(--spacing--sm);
  }

  .form-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing--sm);
  }

  .form-field label {
    display: block;
    font-size: var(--font-size--2xs);
    color: var(--color--text--tint-1);
    margin-bottom: var(--spacing--4xs);
  }

  .form-input,
  .form-select,
  .form-textarea {
    width: 100%;
    border: var(--border);
    border-radius: var(--radius--lg);
    background: var(--color--background--light-2);
    color: var(--color--text--shade-1);
    font-size: var(--font-size--xs);
    padding: var(--spacing--3xs) var(--spacing--2xs);
  }

  .form-textarea {
    resize: vertical;
    min-height: 80px;
    font-family: var(--font-family--monospace);
  }

  .form-input:focus,
  .form-select:focus,
  .form-textarea:focus {
    outline: none;
    border-color: var(--color--primary);
    box-shadow: 0 0 0 2px rgba(255, 109, 90, 0.15);
  }

  .form-hint {
    margin-top: var(--spacing--4xs);
    font-size: var(--font-size--3xs);
    color: var(--color--text--tint-1);
  }

  .form-hint.error {
    color: var(--color--danger);
  }
</style>
