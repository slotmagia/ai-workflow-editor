<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import WorkflowEditor from './components/WorkflowEditor.vue'
  import { useUIStore } from './stores/ui'

  // 使用ref来管理UI状态
  const isDarkMode = ref(false)
  let uiStore: ReturnType<typeof useUIStore>

  onMounted(() => {
    // 在组件挂载后初始化Pinia store
    uiStore = useUIStore()
    
    // 初始化主题和用户偏好
    uiStore.initialize()
    
    // 同步暗色模式状态
    isDarkMode.value = uiStore.isDarkMode
  })

  // 切换主题函数
  const toggleTheme = () => {
    if (uiStore) {
      uiStore.toggleTheme()
      isDarkMode.value = uiStore.isDarkMode
    }
  }
</script>

<template>
  <div id="app" class="app-shell">
    <header class="app-header">
      <div class="app-title">AI Workflow</div>
      <button class="theme-toggle" @click="toggleTheme">
        {{ isDarkMode ? 'Light' : 'Dark' }}
      </button>
    </header>

    <main class="app-main">
      <WorkflowEditor />
    </main>
  </div>
</template>

<style scoped>
  #app {
    font-family: var(--font-family);
  }

  .app-shell {
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--color--background);
  }

  .app-header {
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--spacing--md);
    background: var(--color--background--light-3);
    border-bottom: var(--border);
  }

  .app-title {
    font-size: var(--font-size--md);
    font-weight: var(--font-weight--bold);
    color: var(--color--text--shade-1);
    letter-spacing: 0.02em;
  }

  .theme-toggle {
    border: 1px solid var(--color--foreground);
    border-radius: var(--radius--lg);
    background: var(--color--background--light-2);
    color: var(--color--text--shade-1);
    padding: var(--spacing--4xs) var(--spacing--sm);
    font-size: var(--font-size--2xs);
    cursor: pointer;
  }

  .theme-toggle:hover {
    background: var(--color--background--light-1);
  }

  .app-main {
    flex: 1;
    overflow: hidden;
  }
</style>
