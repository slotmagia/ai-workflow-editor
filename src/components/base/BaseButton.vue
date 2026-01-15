<script setup lang="ts">
  import { computed } from 'vue'

  interface Props {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    loading?: boolean
    type?: 'button' | 'submit' | 'reset'
  }

  interface Emits {
    click: [event: MouseEvent]
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    type: 'button',
  })

  const emit = defineEmits<Emits>()

  const isDisabled = computed(() => Boolean(props.disabled || props.loading))
  const buttonType = computed(() => props.type || 'button')

  const buttonClasses = computed(() => [
    'base-button',
    `base-button--${props.variant}`,
    `base-button--${props.size}`,
    {
      'base-button--disabled': props.disabled,
      'base-button--loading': props.loading,
    },
  ])

  const handleClick = (event: MouseEvent) => {
    if (!isDisabled.value) {
      emit('click', event)
    }
  }
</script>

<template>
  <button :type="buttonType" :disabled="isDisabled" :class="buttonClasses" @click="handleClick">
    <span v-if="loading" class="loading-spinner" />
    <slot />
  </button>
</template>

<style scoped>
  .base-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    border-radius: var(--radius--lg);
    font-weight: var(--font-weight--medium);
    transition: var(--transition-fast);
    cursor: pointer;
    border: 1px solid transparent;
    outline: none;
  }

  .base-button:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  .base-button--sm {
    padding: var(--spacing--4xs) var(--spacing--xs);
    font-size: var(--font-size--xs);
  }

  .base-button--md {
    padding: var(--spacing--3xs) var(--spacing--sm);
    font-size: var(--font-size--sm);
  }

  .base-button--lg {
    padding: var(--spacing--2xs) var(--spacing--md);
    font-size: var(--font-size--md);
  }

  .base-button--primary {
    background-color: var(--button--color--background--primary);
    color: var(--button--color--text--primary);
    border-color: var(--button--border-color--primary);
  }

  .base-button--primary:hover:not(:disabled) {
    background-color: var(--color--orange-400);
  }

  .base-button--primary:active:not(:disabled) {
    background-color: var(--color--orange-500);
  }

  .base-button--secondary {
    background-color: var(--button--color--background--secondary);
    color: var(--button--color--text--secondary);
    border-color: var(--button--border-color--secondary);
  }

  .base-button--secondary:hover:not(:disabled) {
    background-color: var(--button--color--background--secondary--hover);
  }

  .base-button--outline {
    border: 1px solid var(--color--foreground);
    background-color: var(--color--background--light-3);
    color: var(--color--text--shade-1);
  }

  .base-button--outline:hover:not(:disabled) {
    background-color: var(--color--background--light-1);
  }

  .base-button--ghost {
    background-color: transparent;
    color: var(--color--text--shade-1);
  }

  .base-button--ghost:hover:not(:disabled) {
    background-color: var(--color--background--light-1);
  }

  .base-button--danger {
    background-color: var(--color--danger);
    color: var(--color--text--tint-3);
  }

  .base-button--danger:hover:not(:disabled) {
    opacity: 0.9;
  }

  .base-button--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .base-button--loading {
    cursor: wait;
  }

  .loading-spinner {
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
