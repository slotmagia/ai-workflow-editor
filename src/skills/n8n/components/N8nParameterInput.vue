<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import type { N8nLikeNodeParameter } from '../types'
  import { isN8nExpressionValue, unwrapN8nExpression, wrapAsN8nExpression } from '../expressions'

  interface Props {
    parameter: N8nLikeNodeParameter
    modelValue: unknown
  }

  const props = defineProps<Props>()
  const emit = defineEmits<{
    'update:modelValue': [value: unknown]
  }>()

  const isExpressionEnabled = ref(false)
  const rawExpression = ref('')

  const isExpressionAllowed = computed(() => !!props.parameter.expression)

  watch(
    () => props.modelValue,
    v => {
      if (typeof v === 'string' && isN8nExpressionValue(v)) {
        isExpressionEnabled.value = true
        rawExpression.value = unwrapN8nExpression(v)
      } else {
        isExpressionEnabled.value = false
        rawExpression.value = typeof v === 'string' ? v : ''
      }
    },
    { immediate: true }
  )

  const placeholder = computed(
    () => props.parameter.placeholder || (isExpressionEnabled.value ? '输入表达式，例如 $json.foo' : '')
  )

  const updateValue = (value: unknown) => emit('update:modelValue', value)

  const handleToggleExpression = () => {
    if (!isExpressionAllowed.value) return

    if (isExpressionEnabled.value) {
      // 从表达式切回普通值：尽量保留可读内容
      isExpressionEnabled.value = false
      updateValue(rawExpression.value)
      return
    }

    isExpressionEnabled.value = true
    const base = typeof props.modelValue === 'string' ? props.modelValue : ''
    rawExpression.value = base
    updateValue(wrapAsN8nExpression(rawExpression.value))
  }

  const handleStringInput = (e: Event) => {
    const v = (e.target as HTMLInputElement).value
    if (isExpressionEnabled.value) {
      rawExpression.value = v
      updateValue(wrapAsN8nExpression(v))
    } else {
      updateValue(v)
    }
  }

  const handleTextAreaInput = (e: Event) => {
    const v = (e.target as HTMLTextAreaElement).value
    if (isExpressionEnabled.value) {
      rawExpression.value = v
      updateValue(wrapAsN8nExpression(v))
    } else {
      updateValue(v)
    }
  }

  const handleNumberInput = (e: Event) => {
    const v = (e.target as HTMLInputElement).value
    const n = v === '' ? undefined : Number(v)
    updateValue(Number.isFinite(n) ? n : undefined)
  }

  const handleBooleanInput = (e: Event) => {
    updateValue((e.target as HTMLInputElement).checked)
  }

  const handleOptionsChange = (e: Event) => {
    const v = (e.target as HTMLSelectElement).value
    updateValue(v)
  }

  const inputClasses = computed(() => [
    'n8n-input',
    { 'n8n-input--mono': !!props.parameter.ui?.monospace },
  ])
</script>

<template>
  <div class="n8n-field">
    <div class="n8n-field__label-row">
      <div class="n8n-field__label">
        <span>{{ parameter.displayName }}</span>
        <span v-if="parameter.required" class="n8n-field__required">*</span>
      </div>

      <button
        v-if="isExpressionAllowed"
        class="n8n-field__expr"
        type="button"
        @click="handleToggleExpression"
        :title="isExpressionEnabled ? '切换到普通输入' : '切换到表达式'"
      >
        {{ isExpressionEnabled ? 'fx' : 'ab' }}
      </button>
    </div>

    <div v-if="parameter.type === 'notice'" class="n8n-notice">
      {{ parameter.description }}
    </div>

    <input
      v-else-if="parameter.type === 'string'"
      :class="inputClasses"
      :placeholder="placeholder"
      :value="isExpressionEnabled ? rawExpression : (modelValue as any)"
      @input="handleStringInput"
    />

    <textarea
      v-else-if="parameter.type === 'textarea'"
      :class="inputClasses"
      :rows="parameter.ui?.rows || 4"
      :placeholder="placeholder"
      :value="isExpressionEnabled ? rawExpression : (modelValue as any)"
      @input="handleTextAreaInput"
    />

    <textarea
      v-else-if="parameter.type === 'json'"
      :class="inputClasses"
      :rows="parameter.ui?.rows || 6"
      placeholder="请输入 JSON（字符串形式）"
      :value="(modelValue as any) ?? ''"
      @input="handleTextAreaInput"
    />

    <input
      v-else-if="parameter.type === 'number'"
      :class="inputClasses"
      type="number"
      :value="(modelValue as any) ?? ''"
      @input="handleNumberInput"
    />

    <label v-else-if="parameter.type === 'boolean'" class="n8n-switch">
      <input type="checkbox" :checked="!!modelValue" @change="handleBooleanInput" />
      <span class="n8n-switch__slider"></span>
    </label>

    <select v-else-if="parameter.type === 'options'" :class="inputClasses" :value="(modelValue as any)" @change="handleOptionsChange">
      <option v-for="opt in parameter.options || []" :key="String(opt.value)" :value="String(opt.value)">
        {{ opt.name }}
      </option>
    </select>

    <div v-else class="n8n-notice">暂不支持的参数类型：{{ parameter.type }}</div>

    <div v-if="parameter.description && parameter.type !== 'notice'" class="n8n-field__help">
      {{ parameter.description }}
    </div>
  </div>
</template>

<style scoped>
  .n8n-field {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-md);
  }

  .n8n-field__label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-sm);
  }

  .n8n-field__label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
  }

  .n8n-field__required {
    color: var(--color-error);
    font-weight: var(--font-weight-bold);
  }

  .n8n-field__expr {
    border: 1px solid var(--color-border);
    background: var(--color-background);
    color: var(--color-text-muted);
    border-radius: var(--radius-md);
    padding: 2px 6px;
    font-size: 11px;
    cursor: pointer;
    transition: var(--transition-fast);
  }

  .n8n-field__expr:hover {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  .n8n-input {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-background);
    color: var(--color-text);
    font-size: var(--font-size-sm);
    outline: none;
    transition: var(--transition-fast);
  }

  .n8n-input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 1px var(--color-primary);
  }

  .n8n-input--mono {
    font-family: var(--font-family-mono);
  }

  .n8n-field__help {
    font-size: 11px;
    color: var(--color-text-muted);
    line-height: 1.4;
  }

  .n8n-notice {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
    background: var(--color-background);
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-md);
    padding: 10px;
    line-height: 1.5;
  }

  .n8n-switch {
    position: relative;
    width: 42px;
    height: 24px;
    display: inline-flex;
    align-items: center;
  }

  .n8n-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .n8n-switch__slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background: var(--color-border);
    border-radius: var(--radius-full);
    transition: var(--transition-fast);
  }

  .n8n-switch__slider::before {
    content: '';
    position: absolute;
    height: 18px;
    width: 18px;
    left: 3px;
    top: 3px;
    background: var(--color-background);
    border-radius: 999px;
    transition: var(--transition-fast);
    box-shadow: var(--shadow-sm);
  }

  .n8n-switch input:checked + .n8n-switch__slider {
    background: var(--color-primary);
  }

  .n8n-switch input:checked + .n8n-switch__slider::before {
    transform: translateX(18px);
  }
</style>

