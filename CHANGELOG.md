# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0-beta.4]

- **CommentSidebar**: add a Web-only subpath for embedded comment threads, draft editing,
  inline deletion confirmation, accessible focus targets, and async write feedback.

## [0.4.0-beta.3]

### Fixed

- `TitleBar` 的中间标题改为相对整条标题栏绝对居中，左右按钮数量不同（如左一右三）或宽度收窄时不再偏移；Web 与原生同步。
- 中间标题按左右两侧实测宽度的较大值限制可用宽度，超长时截断，两侧按钮保持完整可点击。

- Demo 增加四组左右按钮组合的居中案例，Chromium 用例覆盖 300/390/1200 三种宽度。

## [0.4.0-beta.2]

### Added

- `TitleBar` 新增 `left`、`center`、`right` 三个 ReactNode 槽位，可插入任意组件；旧的 `title`、`subtitle`、`leadingIcon`、`leftActions`、`rightActions`、`menu` 保持兼容。
- 新增跨平台 `Layout` 组件，支持标题栏 + 内容、标题栏 + 内容 + 底栏、内容 + 底栏三种结构，处理 safe area、透明覆盖层滚动穿透与窄分栏/横屏布局。
- Demo 新增标题栏与 Layout 案例，组件包补充 `./layout` 条件导出与 Chromium 冒烟用例。

### Fixed

- 缺少标题栏或底栏时，内容区回落到对应安全区，不再被系统 inset 遮挡。
- 窄分栏下长标题和长文本操作收缩并显示省略，右侧按钮保持可点击。

## [0.4.0-beta.1]

### Added

- Web 样式入口新增编辑器工具栏、菜单与控件状态，颜色继承现有亮暗及主题色 token。
- `TitleBar` 提供跨端标题栏、左右动作与溢出菜单，并支持主题 token 与无障碍名称。

## [0.4.0-beta.0]

### Added

- 主包根入口和 13 个组件子路径提供 Web 与 React Native 条件导出及对应声明。Web 继续使用既有 CSS，原生使用 Expo/RN/SVG 宿主 peers。
- 原生覆盖按钮、图标、表单、徽标、按键提示、笔记卡片、加载、菜单、弹层、对话框、抽屉、确认和主题。无有效锚点时居中，按键提示只负责展示，命令式加载与确认通过宿主 Provider。

### Changed

- 独立原生包移入 private 归档并退出发布流程。消费者迁移至 `@hamster-note/components`，原生 TypeScript 启用 `react-native` 条件。
- 候选版由同一 tarball 验证 Web 和 Expo 入口，beta 路由保留 npm `latest`。稳定版需要 Web、iOS 和 Android 验收证据。

## [0.3.0] - 2026-08-06

### Added

- **Menu**: 12-direction placement with configurable submenu inheritance and interactive demo.
- **Dialog/Drawer**: unified fullscreen icons (`fullscreen`, `fullscreen-exit`) and comment icon.
- **Drawer**: fullscreen drag interaction (drag title area to enter/exit fullscreen).
- **Button**: semantic variants (`primary`, `secondary`, `danger`, `warning`, `success`, `info`) with `ghost` boolean prop.
- **Theme**: `ThemeContext` for programmatic theme access.
- **Icon**: `comment`, `fullscreen`, `fullscreen-exit` icons added.
- **Testing**: Vitest unit tests and Playwright e2e tests with visual regression baselines.
- **CI**: GitHub Pages deployment workflow for demo, Node.js 22 support, CJK font installation for visual tests.
- **Documentation**: comprehensive README with badges, install, testing, and demo sections; comment permission vocabulary and ADR.

### Changed

- **Menu**: dropdown menus no longer wrap a `Popover` — `Menu` gains an anchored mode (as in v0.2.1-beta.3), now with 12-direction placement and configurable submenu inheritance.
- **Build**: demo build uses `/components/` base path.

### Fixed

- **Menu**: submenu Escape handling improved, icon count updated.

## [0.2.1-beta.4] - 2026-07-25

### Fixed

- **Menu demo**: pressing Escape inside a submenu now closes only that submenu and returns focus to its trigger, without also closing the root menu.
- **Icon demo**: the section description now reports the complete set of 55 icons.

## [0.2.1-beta.3] - 2026-07-25

### Added

- **Icon**: `minimap`, `font-size`, and `drag` icons — 55 outline icons total.

### Changed

- **Menu**: dropdown menus no longer wrap a `Popover` — `Menu` gains an anchored mode (`anchor` / `placement` / `anchorOffset` / `anchorCrossOffset` / `viewportMargin` / `ref`, mirroring Popover's anchored API) and `.hn-menu` itself becomes the floating surface via `.hn-menu--floating` (self-contained border, shadow, and dark token overrides, optional `data-theme="light"`). `MenuSubmenu`'s panel is now an anchored `Menu` directly.

## [0.2.1-beta.2] - 2026-07-22

## [0.2.1-beta.1] - 2026-07-22

### Added

- **Icon**: `polygon` (多边形) and `lasso` (套索) icon — 52 outline icons total.

## [0.2.1-beta] - 2026-07-22

### Added

- **Popover**: `relative` prop for edge mode — positions the surface with `position: absolute` against the nearest positioned ancestor instead of `fixed` against the viewport.

### Fixed

- **Styles**: `backdrop-filter` declaration order (`-webkit-` prefixed first, standard property last) in Popover, Menu, Dialog, Drawer, and Loading, so the standard property survives build minification and no longer reports an invalid property value in browsers without `-webkit-` prefix support.

## [0.2.0] - 2026-07-21

### Added

- **Button**: `primary`, `secondary`, `ghost` three-tier button with three sizes.
- **Badge**: `neutral`, `accent`, `success`, `warning`, `danger` five semantic states.
- **TextField**: persistent label, helper text, error state, full native input passthrough.
- **NoteCard**: static semantic article card and interactive selectable card.
- **Icon**: SVG icon component with a preset icon set (80+ icons), size and color token support.
- **Kbd**: presentational keyboard keycap component with combo key sequence rendering.
- **Popover**: dark/light theme floating surface with semantic `PopoverSeparator`, anchor mode (Portal to body, viewport collision detection, auto-flip, scroll/resize reposition).
- **Menu**: `role="menu"` semantic menu list with `MenuItem` (shortcut, danger tone), `MenuLabel`, `MenuSeparator`, and `MenuSubmenu` (nested submenu with Portal, auto-flip, hover/click toggling, keyboard navigation).
- **Dialog**: controlled modal dialog with focus trap, scroll lock, Esc/backdrop close, enter/exit animation (`prefers-reduced-motion` aware), Portal to body.
- **Drawer**: edge-attached modal drawer with `left`/`right`/`top`/`bottom` placement and configurable size.
- **Confirm**: confirmation dialog in three forms — controlled `<Confirm>`, `<ConfirmProvider>` + `useConfirm()` hook (Promise-based, latest-wins concurrency), and standalone `confirm()` function (lazy React root, SSR-safe).
- **Loading**: spinning indicator with an embedded `loading()` fullscreen helper.
- **ThemeProvider**: accent color and dark/light mode switching via CSS token overriding; `display: contents` wrapper, nested overrides, preset theme colors (`violet`/`blue`/`teal`/`orange`/`pink`) and custom color support.
- **Entry points**: barrel `index.ts` export and tree-shakable per-component sub-path exports (`@hamster-note/components/button`, etc.).
- **CSS tokens**: a global `tokens.css` with `--hn-*` custom properties for colors, radii, spacing, and typography.
- **Demo app**: full component demo with interactive examples and responsive layout.
- **CI workflows**: GitHub Actions for PR checks, npm publish (tag-triggered), and master-to-dev branch sync.
- **Documentation**: comprehensive README with usage examples for every component.
