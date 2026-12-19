# Spec Delta

## ADDED Requirements

### Requirement: 标题栏布局的 Web 优先回归

组件包候选 SHALL 通过 Web 单元测试、类型检查、构建和 Chromium E2E 冒烟后才交给 WebBase 集成。WebBase SHALL 使用同一已发布候选版本验证标题栏和布局替换，Web 验收覆盖 safe area、透明滚动穿透和窄视口/分屏。无法由浏览器表达的原生系统导航或物理安全区行为 SHALL 单独记录为原生补充项。

#### Scenario: 组件仓冒烟

- **WHEN** 在组件仓运行标题栏槽位、三种 Layout、四组 Demo、类型检查、单元测试和构建
- **THEN** 左中右插槽、旧 actions 兼容、safe area CSS 变量、透明层级和响应式断言全部通过

#### Scenario: WebBase 替换清单

- **WHEN** WebBase 使用候选包回归既有页面
- **THEN** Stack headers、EditorSessionHeader、offline preview top bar、页面固定 header/footer 和 reader sheet header 中可迁移的标题栏/底栏均按替换清单验证，未迁移项说明原因

#### Scenario: 浏览器与原生边界

- **WHEN** 在 Chromium 窄视口、横向尺寸和折叠屏媒体查询下执行布局用例
- **THEN** 能验证 DOM 区域、计算样式、滚动位置和溢出状态。原生状态栏安全区、原生导航栏和系统手势区域作为补充设备项记录，因为浏览器无法产生真实系统 inset 与原生导航栈

