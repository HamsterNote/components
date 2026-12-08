# Spec Delta

## Purpose

为 Web 与原生使用方提供统一的标题栏槽位和页面布局契约，使标题栏、内容、底栏在安全区域、透明覆盖、滚动与分屏尺寸变化下保持可预测的结构和交互。

## ADDED Requirements

### Requirement: 三槽位标题栏

标题栏 SHALL 暴露可选的 `left`、`center`、`right` 三个 ReactNode 插槽，并按左、中、右顺序渲染任意组件。未传入插槽的区域 SHALL 继续支持现有标题、图标、副标题、`leftActions`、`rightActions` 与 `menu` API。新插槽与对应旧 API 同时存在时，新插槽 SHALL 优先渲染，旧 API SHALL 保持类型兼容。

#### Scenario: 单一 icon 返回键和标题

- **WHEN** 使用方只在 `left` 传入一个带可访问名称的 icon 按钮，并在 `center` 传入标题
- **THEN** 浏览器和原生端均只渲染一个返回按钮，标题位于中间，按钮可被键盘或触控激活并触发回调

#### Scenario: 右侧多个组件

- **WHEN** 使用方在 `right` 传入包含多个按钮的 ReactNode
- **THEN** 所有按钮按传入顺序显示并保留各自的可访问名称、禁用状态和点击行为

#### Scenario: 旧 actions API 兼容

- **WHEN** 既有调用只传入 `leftActions` 或 `rightActions` 数组
- **THEN** 升级后的组件继续渲染对应动作，类型检查、菜单开合、Escape 回焦和外部点击关闭行为保持可用

### Requirement: Layout 三种结构

Layout SHALL 支持标题栏加内容、标题栏加内容加底栏、内容加底栏三种结构，并为标题栏、内容和底栏提供稳定的语义区域。调用方 SHALL 能传入 ReactNode 标题栏、内容和底栏。

#### Scenario: 三种结构渲染

- **WHEN** 分别创建三种 Layout 结构
- **THEN** 每种结构只出现声明的区域，内容区域占据剩余空间，缺少的标题栏或底栏不留下空白占位

#### Scenario: safe area

- **WHEN** 浏览器支持 `env(safe-area-inset-*)` 或仅提供 CSS 变量兜底值
- **THEN** 顶部、底部及横向安全区域应用到对应区域，注入 `--app-safe-area-top`、`--app-safe-area-bottom` 等变量时可由计算样式断言，内容不会被安全区域遮挡

#### Scenario: 透明滚动穿透

- **WHEN** 内容区域滚动经过透明标题栏或底栏下方
- **THEN** 标题栏和底栏保持在对应边缘，内容 DOM 位于其覆盖层下且滚动后仍可通过透明区域观察到，交互控件保持可操作

#### Scenario: 窄视口和分屏

- **WHEN** 浏览器视口切换到窄屏、横向尺寸或折叠屏媒体查询条件
- **THEN** 三个区域不发生横向溢出，标题可收缩，左右控件保持可用，分屏内容区域各自遵守布局边界

### Requirement: Demo 与可执行验收

组件 Demo SHALL 至少提供四组可见案例，覆盖三槽位混插、单一 icon 返回键、无双侧按钮、带底栏和无底栏。项目 SHALL 提供 Chromium 冒烟用例，逐条验证标题栏槽位、三种 Layout、safe area、透明滚动穿透和窄视口/分屏行为。

#### Scenario: Demo 覆盖

- **WHEN** 验收者打开组件 Demo 并查看标题栏与布局案例
- **THEN** 能看到至少四组案例，且每组能区分其标题栏和底栏结构

#### Scenario: Web 冒烟执行

- **WHEN** 在 Chromium 中执行槽位、Layout、safe area、滚动和响应式用例
- **THEN** 每条用例均给出 DOM 状态、计算样式或滚动位置的可复核断言，失败时能定位到对应区域

