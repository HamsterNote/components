# Spec Delta

## ADDED Requirements

### Requirement: 标题栏与布局的双端入口

`@hamster-note/components` SHALL 从根入口和明确的 `./title-bar`、`./layout` 子路径导出 TitleBar、Layout 及其 Web/Native 类型。Web 条件 SHALL 使用 DOM 实现和 CSS，`react-native` 条件 SHALL 使用对应原生实现。新增入口 MUST 保留既有入口、`styles.css` 路径和 `TitleBar` 旧 props 的兼容性。

#### Scenario: Web 与 Native 条件解析

- **WHEN** Web 与 Expo 消费方分别解析根入口、`./title-bar` 和 `./layout`
- **THEN** Web 获得 DOM 类型与实现，原生获得 RN 类型与实现，双方均不加载另一平台的渲染运行时

#### Scenario: 兼容升级

- **WHEN** 既有消费者只使用旧 TitleBar props 安装候选包
- **THEN** 类型检查和构建通过，旧标题栏动作、菜单、CSS 和可访问行为保持可用

