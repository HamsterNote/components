# Proposal

## Why

WebBase 目前同时使用 Expo Stack 标题栏、页面内自定义 top bar 和固定底栏，标题、返回键、操作按钮、safe area 与内容覆盖关系由各页面分别处理，导致视觉和滚动行为难以统一。组件仓已经有可发布的 `TitleBar` 及 `leftActions/rightActions` API，本次在其基础上扩展可插拔三槽位并新增布局容器，再按已发布组件包驱动 WebBase 逐页替换。

## What Changes

- 扩展 Web 与 Native `TitleBar`，增加 `left`、`center`、`right` 三个可选 `ReactNode` 槽位，允许插入任意组件。
- 保留现有 `title`、`subtitle`、`leadingIcon`、`leftActions`、`rightActions` 和 `menu` 行为。传入新槽位时以对应槽位为主，未传入时沿用现有动作数组和标题内容。
- 约定右侧多按钮通过 `right` 传入包含多个按钮的组件或 `ReactNode`，旧 `rightActions` 数组继续兼容。
- 新增跨平台 `Layout` 组件，覆盖标题栏加内容、标题栏加内容加底栏、内容加底栏三种结构，统一 safe area、透明覆盖、滚动层级和窄屏/分屏布局。
- 增加至少四组 Demo，覆盖三槽位混插、单一 icon 返回键、无双侧按钮、带底栏和无底栏。
- 在 WebBase 中枚举并替换可迁移的 Expo Stack 标题栏、EditorSessionHeader、offline preview top bar、页面固定 header/footer，并保留原生系统导航能力的必要边界。
- 组件包改造与发版完成后，WebBase 才升级依赖并集成，最后执行 Web 优先回归验收。

## Capabilities

### New Capabilities

- `title-bar-layout`: 提供可插拔左中右标题栏槽位、跨平台 Layout 三种结构、safe area、透明滚动穿透、响应式分屏和 Demo/验收契约。

### Modified Capabilities

- `package-compatibility`: 新增 TitleBar/Layout 的 Web 与 Native 条件入口、类型导出和兼容升级要求。
- `cross-platform-validation`: 增加标题栏与 Layout 的 Web Chromium 冒烟用例及组件包到 WebBase 的候选版本验证要求。

## Impact

组件仓涉及 `src/components/title-bar`、新增 `src/components/layout`、`native/title-bar.tsx`、新增 Native Layout、共享类型、根入口、CSS、Demo、单测和 E2E。WebBase 涉及 Stack screen options、`components/editor/EditorSessionHeader.web.tsx`、`app/offline-preview.tsx`、`app/connection-management.tsx`、`app/add-connection.tsx`、`app/upload-file.tsx`、`app/reader-sheet/_layout.tsx` 以及实际使用这些标题栏和底栏的页面，最终依赖已发布的 `@hamster-note/components` 版本。 

