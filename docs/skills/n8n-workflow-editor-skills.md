# n8n 工作流编辑器（深度拆解）+ 可复用 Skills（本项目实现）

本文目标：把 n8n 的“节点如何配置 / 配置 UI 如何设计 / 节点交互与数据传递”拆成一组可以直接在你项目中复用的 **skills**。

本仓库已落地一个可引用的最小实现：

- `src/skills/n8n/*`: n8n 风格的 **节点 schema / displayOptions / 表达式标记 / registry**
- `src/skills/n8n/components/*`: n8n 风格的 **右侧节点配置面板 + 参数输入组件**
- `src/components/workflow/panels/PropertiesPanel.vue`: 将上面的 skills 集成到你现有编辑器右侧面板

---

## 1. n8n 的节点“如何配置”：核心是 NodeTypeDescription（Schema 驱动 UI）

n8n 的 Editor UI 并不是给每个节点写一套表单，而是：

- 每个节点类型提供一个 **描述对象**（可理解为 schema）
- schema 的 `properties` 列表描述字段：名称、类型、默认值、选项、显示条件、是否支持表达式、UI 选项等
- 右侧节点配置面板根据 schema 动态渲染表单

你在本项目的对应抽象：

- `src/skills/n8n/types.ts`
  - `N8nLikeNodeTypeDescription`
  - `N8nLikeNodeParameter`
  - `N8nLikeDisplayOptions`

这就是 “schema 驱动 UI” 这项技能。

---

## 2. n8n 的节点配置 UI “长什么样”：右侧面板 + 分组/滚动 + 统一输入控件

n8n 右侧节点配置（Node Settings）有几个稳定的 UI 规律：

- **选中节点**后右侧面板切换到该节点
- 面板顶端是节点标题（icon + displayName + 节点实例名）
- 参数区滚动，字段布局高度一致（label、help、输入控件）
- 每个输入控件统一支持：
  - 基础类型：string/number/boolean/options/json/textarea
  - 表达式模式（fx 开关）
  - 校验/required（高级版会有更完整校验）

你在本项目的对应实现：

- `src/skills/n8n/components/N8nNodeSettingsPanel.vue`
- `src/skills/n8n/components/N8nParameterInput.vue`

---

## 3. n8n 的“显示条件 displayOptions”：让 UI 能“像 n8n 一样动态变化”

n8n 里最关键的体验之一，是当你改变某个字段（比如 “认证方式”）时，面板会自动显示/隐藏相关字段。

这套能力在 n8n 叫 `displayOptions`。

你在本项目的对应实现：

- `src/skills/n8n/displayOptions.ts`：`shouldDisplayByOptions(values, displayOptions)`
  - 简化规则：
    - hide 命中任一条件 => 不显示
    - show 为空 => 显示
    - show 存在 => 需要全部命中才显示

---

## 4. n8n 的“表达式模式”：UI 上是 fx，存储上是 `={{ ... }}`

n8n 的参数值通常有两类：

- 普通值：`"hello"` / `123` / `true`
- 表达式值：`={{ $json.foo }}`

Editor UI 通过 fx 切换两种编辑模式，但**存储格式是表达式字符串**。

你在本项目的对应实现：

- `src/skills/n8n/expressions.ts`
  - `isN8nExpressionValue`
  - `wrapAsN8nExpression`
  - `unwrapN8nExpression`

注意：这里先做“标记与 UI 交互”，不做完整表达式引擎（执行期再解析）。

---

## 5. 节点与节点之间“如何交互 / 数据如何传递”：画布连接（Graph）+ 执行上下文（RunData）

### 5.1 编辑期：连线就是图（Graph）

编辑器里节点“交互”的核心是两件事：

- **连接关系**：边（edge）描述 source/target，以及 sourceHandle/targetHandle（支持多输出/多输入）
- **状态共享**：选中、拖拽、更新参数，都写回同一个 store（单一事实来源）

你当前项目里：

- 画布：`@vue-flow/core`
- 连线写入：`WorkflowEditor.vue` 的 `onConnect(...)` 写入 `workflowStore.addEdge(edge)`
- 选中写入：节点组件 emit `node-click`，`WorkflowEditor.vue` 调用 `workflowStore.selectNode(nodeId)`

### 5.2 执行期：数据传递应该是“按边从上游到下游”

n8n 的执行数据（简化理解）：

- 上游节点输出：一组 items（数组）
- 下游节点输入：来自上游输出
- 分支/多输出：按 output index 或 handle 路由到不同下游

你现在的 `useWorkflowExecution.ts` 是拓扑排序线性执行，并且把结果按 nodeId 存进 `nodeResults`。要更接近 n8n，需要把 `nodeResults` 结构升级为：

- `nodeRunData[nodeId][outputIndex] = items[]`
- 执行节点时从其所有上游边汇总 inputs（或按 handle 区分）

（这部分我先把技能与结构写进 skills 文档，后续你要完全复刻 n8n 执行模型时再深化。）

---

## 6. 本项目“如何引用 skills”快速构建你自己的 n8n 风格编辑器

### 6.1 注册节点类型（像 n8n 一样用 schema 驱动）

你可以扩展/覆盖内置 registry：

- `src/skills/n8n/builtInNodes.ts` 里有示例：`llm/condition/api/input/output`
- 自己新增节点时，按 `N8nLikeNodeTypeDescription` 添加 `properties`

### 6.2 在右侧面板渲染节点配置

本项目已经集成在：

- `src/components/workflow/panels/PropertiesPanel.vue`

它会在选中节点时切换到 “节点” tab，并渲染：

- `N8nNodeSettingsPanel`（读取 schema + displayOptions + expression）
- 改动后通过 `workflowStore.updateNode(...)` 写回状态

---

## 7. 下一步建议（让你更“像 n8n”）

- **参数分组与折叠**：n8n 有“Parameters / Settings / Docs”等 tab + section
- **Expression 编辑器**：fx 切换后提供变量选择器（$json / $node / $items）
- **多输出路由**：用 `sourceHandle`/`targetHandle` 显式绑定 outputIndex
- **运行数据面板**：选中节点时展示该节点 runData（输入/输出 items 预览）

