# Tasks

## 1. 组件包 API 与实现

- [x] 1.1 扩展共享 TitleBar 类型并实现 `left`、`center`、`right` 三槽位优先级，保留 `leftActions`、`rightActions`、`menu` 兼容行为；用 TitleBar 单元测试验证单一 icon 返回键、右侧多按钮和旧 actions 调用
- [x] 1.2 同步 Web 与 Native TitleBar 的槽位语义、可访问名称、禁用状态和菜单行为；运行组件包类型检查与现有 Web/Native 测试确认双端入口可编译
- [x] 1.3 新增 Layout 的 Web/Native 类型、入口和三种结构；验证缺少 header/footer 时无空占位且 content 占据剩余空间
- [x] 1.4 编写 Layout CSS 和 Native 样式，覆盖 safe-area CSS 变量兜底、透明覆盖层、滚动层级、窄屏和分屏收缩；用 DOM 计算样式、滚动位置和溢出断言验证
- [x] 1.5 扩展 Demo 至至少四组标题栏/Layout 案例，覆盖三槽位混插、单一 icon 返回键、无双侧按钮、带底栏和无底栏；运行 Demo E2E 确认各案例可见

## 2. 组件包质量检查与发版

- [x] 2.1 增加 Chromium 冒烟用例，逐条验证三槽位、三种 Layout、safe area、透明滚动穿透、窄视口/横向尺寸/折叠屏媒体查询；运行 `yarn test:e2e`
- [x] 2.2 运行 `yarn typecheck`、`yarn test`、`yarn build` 和 `yarn build:native`，确认根入口、`./title-bar`、`./layout` 的类型与平台条件解析
- [x] 2.3 按 package-compatibility 既有发布规则生成并发布 beta 候选，记录版本、源提交、tarball 或 registry 版本和 dist-tag 原始输出，作为 WebBase 集成输入

## 3. WebBase 替换

- [x] 3.1 将 `app/offline-preview.tsx` 的 `topBar` 和 `components/editor/EditorSessionHeader.web.tsx` 迁移到候选 TitleBar/Layout，验证页面标题、返回动作、右侧动作和透明滚动行为
- [x] 3.2 盘点并替换 `app/_layout.tsx` 中可迁移的 Web Stack header 配置、`app/reader-sheet/_layout.tsx` header、`app/add-connection.tsx` 页面 header/footer、`app/upload-file.tsx` fixed header/footer；逐项记录保留的原生系统 header、Tab Bar 或状态栏及原因
- [x] 3.3 升级 WebBase 到已发布的精确组件版本并完成类型检查和 Web 构建，确认未引入本地未发布依赖或旧 actions 断裂

## 4. 回归验收与交接

- [x] 4.1 在 WebBase Chromium E2E 中执行标题栏/布局替换清单，验证 safe area 变量、透明滚动穿透、窄视口、横向尺寸和折叠屏媒体查询；每条记录命令、原始输出、浏览器尺寸和时间
- [x] 4.2 运行组件包与 WebBase 的单测、类型检查、构建和相关 E2E，形成组件仓候选版本到 WebBase 集成的可复核证据
- [x] 4.3 对原生状态栏、原生导航栈、系统手势区域和真实物理 safe area 补记设备验收项，明确这些断言浏览器无法覆盖，并按发布顺序交付组件包 PR、beta 版本和 WebBase PR

## 归档说明（2026-12-19）

- 交付物：
  - 组件包（`HamsterNote/components`）：PR #10 `9a17db7`（标题栏三槽位与 Layout）、PR #11 `727867f`（居中标题栏修复）。
  - 组件包版本：`0.4.0-beta.3`（tag `v0.4.0-beta.3`，npm dist-tag `beta`）。
  - WebBase（`HamsterNote/WebBase`）：PR #173 `a838ed9a`（集成共享标题栏与页面布局）、PR #174 `7dafb3ef`（升级 `@hamster-note/components` 到 `0.4.0-beta.3`）。
- 验证范围与遗留项：Web Chromium 冒烟/E2E、组件包与 WebBase 单测、类型检查、构建与包校验均已通过；**原生真机与物理折叠屏仍未验证**（系统安全区、原生导航栈与物理折叠态无法由浏览器覆盖，待真机补验）。
