# Design

## Context

当前组件仓的 Web `TitleBar` 与 Native `TitleBar` 已通过 `TitleBarProps` 共享标题、动作数组和菜单模型，Web CSS 已使用三列网格。仓库尚无 Layout 组件。WebBase 同时存在 Expo Stack header、`EditorSessionHeader.web.tsx`、`offline-preview.tsx` 的页面 top bar，以及 `add-connection.tsx` 和 `upload-file.tsx` 的固定底栏。现有组件兼容性和跨平台验收规格继续生效。

## Goals / Non-Goals

**Goals:**

- 将 `left`、`center`、`right` 定为三个可选、可插入任意 ReactNode 的公开 props，并让 Web 与 Native 语义一致。
- 通过一个 Layout API 统一三种区域结构、safe area 变量、透明覆盖层、滚动容器和响应式分屏。
- 让组件包先独立构建和发布，再让 WebBase 以精确版本集成。
- 用可执行的 Chromium 用例覆盖 DOM、样式、滚动和响应式结果。

**Non-Goals:**

- 不改变既有菜单模型、动作回调语义、主题 token 或其他基础组件。
- 不把 WebBase 中无法由组件包表达的原生系统 header、状态栏和 Tab Bar 强行替换。
- 不在本 change 中实现真实设备的 VoiceOver、TalkBack、系统导航栈或物理 safe area 自动化。

## Decisions

### 公开 API 和兼容优先级

共享类型增加：

```ts
left?: ReactNode;
center?: ReactNode;
right?: ReactNode;
```

三个 props 均可选。Web 端保留 `title` 为必填以兼容当前调用，Native 端沿用同一 props。渲染优先级按区域处理。存在 `left` 时渲染 `left`，否则渲染 `leftActions`。存在 `center` 时渲染 `center`，否则渲染现有 leadingIcon、title 和 subtitle。存在 `right` 时渲染 `right`，否则组合 `rightActions` 和 `menu`。这样旧调用无需迁移，新的右侧多按钮可直接通过一个 ReactNode 组合。

### Layout 的区域模型

Layout 提供 `header?`、`content`、`footer?`，并以 `header` 和 `footer` 是否存在决定三种结构。内容包在唯一滚动语义区域中，标题栏和底栏处于覆盖层并通过 CSS 变量暴露尺寸和 safe area。布局使用 CSS Grid/Flex 的最小可用尺寸约束，区域内容允许收缩，避免分屏窄宽度下横向溢出。

### safe area 和透明层

Web 优先读取宿主注入的 `--app-safe-area-*`，再回落到 `env(safe-area-inset-*)`。存在栏位时，滚动区使用栏位的实测高度，其中已经包含该边的安全区。缺少栏位时，滚动区直接使用该边的安全区。`contentInset={false}` 关闭栏高补偿，滚动区仍使用上下安全区。透明覆盖层通过独立 stacking context 和 z-index 固定在滚动区边缘。

Native 使用单个 `ScrollView`，标题栏和底栏在滚动区上方绝对定位。覆盖层默认透明，并使用 `pointerEvents="box-none"` 让栏内控件继续接收触摸。栏位通过 `onLayout` 更新 `contentContainerStyle` 的 padding，首尾内容可以完整滚入可见区。Expo 宿主可将 `react-native-safe-area-context` 的 `useSafeAreaInsets()` 返回值传给 `insets`，有栏位的边计入栏高，无栏位的边直接计入滚动区 padding。没有 `insets` 时使用 RN 核心 `SafeAreaView`。它在 iOS 上处理系统安全区，在 Android 上等同普通 `View`，需要宿主传入真实 inset。物理安全区和系统手势区域的行为需设备验证。

### WebBase 替换边界

先按替换清单处理组件包可直接表达的 Web UI。清单包含 `app/offline-preview.tsx` 的 `topBar`、`components/editor/EditorSessionHeader.web.tsx`、`app/add-connection.tsx` 的页面 header/footer、`app/upload-file.tsx` 的 fixed header/footer、`app/reader-sheet/_layout.tsx` 的 header options，以及 `app/_layout.tsx` 中可迁移的 Web Stack header 配置。保留依赖 Expo 原生导航 API 的原生 header、Tab Bar 和系统状态栏，并在验收记录中标注原因。每个替换页面使用同一个已发布包版本。

### 发布与回滚

组件仓完成类型检查、单测、E2E、构建及双端包产物检查后，按现有发布规范发布 beta 版本。WebBase 只升级到 registry 中可取得的精确版本。若 WebBase 回归失败，回退依赖版本和页面替换提交，组件仓版本保持不可覆盖并等待下一候选。

## Risks / Trade-offs

- [Risk] 新槽位与旧动作数组同时提供时可能出现重复控件 → 按区域新槽位优先，并为每个优先级写单测。
- [Risk] 透明布局的尺寸测量与浏览器 safe-area 支持差异会造成内容遮挡 → 用 CSS 变量、计算样式和滚动位置做 Chromium 断言，并保留 Native 补充验收项。
- [Risk] WebBase 的 Expo Stack header 与组件包布局职责重叠 → 替换清单逐页记录 owner，只迁移组件包能够完整承担的 Web header/footer。
- [Risk] 组件包发版与 WebBase 升级顺序错误 → 任务阶段严格按组件包改造与发版、WebBase 替换、回归验收排序。

