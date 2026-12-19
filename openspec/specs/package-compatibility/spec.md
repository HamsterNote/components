# package-compatibility Specification

## Purpose

定义 Web 与原生组件包可独立安装、构建和发布的兼容性契约，使原生使用方获得不含 DOM 运行时的可解析入口，同时使现有 Web 消费方保留已有导出、样式路径、类型和行为，无需为新增原生支持修改调用方式。

## Requirements

### Requirement: 保持 Web 全量导出与行为

Web 包 SHALL 保留 0.3.0 根入口及 `./button`、`./icon`、`./badge`、`./confirm`、`./dialog`、`./drawer`、`./kbd`、`./loading`、`./menu`、`./note-card`、`./popover`、`./text-field`、`./theme` 和 `./styles.css`，其既有调用及类型 MUST 继续可用，CSS 映射路径 MUST 保留为 `./dist/hamster-note-components.css`。新增原生能力 MUST 不引入新的宿主全局主题覆盖，不移除或削弱 Web 已有 ARIA、键盘与焦点行为。

#### Scenario: Web 消费方无代码迁移升级
- **WHEN** 既有 Web 使用方保持 import、styles.css 引入和 props 不变，安装候选兼容版本
- **THEN** 原有代码类型检查与构建通过，Button/Icon/Popover/Menu/TextField 交互和主题隔离不退化，原有子菜单键盘进入及退出回焦仍有效

#### Scenario: 全量导出与 CSS 消费
- **WHEN** 消费项目逐一导入根及全部既有子路径并加载 styles.css
- **THEN** 所有导出和类型解析成功，CSS 路径及既有默认视觉不变，无因原生拆包造成的删除或重定向

### Requirement: 明确版本支持窗口

原生支持窗口 SHALL 为 Expo `>=57.0.31 <58.0.0`、RN `>=0.86.3 <0.87.0`、React `>=19.2.3 <19.3.0`，并记录实际验收锁定组合和原生 SVG peer。主包 MUST 不强制安装 Expo，宿主按平台提供 ReactDOM 或 RN/SVG peers。Web 的 React/ReactDOM 兼容范围 SHALL 保留 `^19.0.0`，窗口外版本 MUST 不宣传为已验证。

#### Scenario: 基线与窗口外版本
- **WHEN** 消费者查阅兼容表并安装对应平台 peers
- **THEN** 文档载明实际验证的 SDK57/RN 0.86.3/React 19.2.3 及 SVG 版本，Web 的 React/ReactDOM 兼容范围保持原值，更高 SDK 不被标记为已验证

### Requirement: 双端单包条件入口

`@hamster-note/components` SHALL 从根与 button、icon、badge、confirm、dialog、drawer、kbd、loading、menu、note-card、popover、text-field、theme 子路径提供平台条件及对应类型。`browser` 与普通 ESM `import` SHALL 使用既有 Web 路径，iOS 与 Android 的 `react-native` 条件 SHALL 使用真实原生实现。原生安装 MUST 无需 ReactDOM，其可达组件图 MUST 无 DOM 渲染器或 CSS 运行依赖。独立 Web 安装 MUST 无需 React Native 或原生 SVG。

#### Scenario: 隔离消费同一发行包
- **WHEN** Web 和 Expo 消费者分别在干净项目安装同一候选 tarball，并解析全部公共入口
- **THEN** Web 和 Expo Web 解析 Web JS 与 Web 类型，iOS/Android 解析 RN JS 与 RN 类型，安装树和实际打包模块图能复核平台隔离

### Requirement: 主包发布与旧包归档

发布系统 SHALL 只接受根包名和与根版本匹配的 `v<version>` 标签，并构建和交付双端成品。旧 `@hamster-note/components-native` 源码 SHALL 作为 private 归档保留，README SHALL 指向主包。活动发布 CI MUST 移除旧包发布及 `native-v*` Tag 路径。预发布 SHALL 使用 `beta` dist-tag 或提供已验证的 tarball，MUST 不推进 `latest`。稳定发布 MUST 以三端验收通过为前提，已发布版本 MUST 不覆盖。

#### Scenario: 旧标签与候选发行
- **WHEN** CI 收到旧原生标签、版本不匹配的标签，或有效的主包 beta 标签
- **THEN** 旧原生标签和版本不匹配的标签无法发布，有效 beta 只发布双端主包并保持 `latest` 原值

### Requirement: 标题栏与布局的双端入口

`@hamster-note/components` SHALL 从根入口和明确的 `./title-bar`、`./layout` 子路径导出 TitleBar、Layout 及其 Web/Native 类型。Web 条件 SHALL 使用 DOM 实现和 CSS，`react-native` 条件 SHALL 使用对应原生实现。新增入口 MUST 保留既有入口、`styles.css` 路径和 `TitleBar` 旧 props 的兼容性。

#### Scenario: Web 与 Native 条件解析

- **WHEN** Web 与 Expo 消费方分别解析根入口、`./title-bar` 和 `./layout`
- **THEN** Web 获得 DOM 类型与实现，原生获得 RN 类型与实现，双方均不加载另一平台的渲染运行时

#### Scenario: 兼容升级

- **WHEN** 既有消费者只使用旧 TitleBar props 安装候选包
- **THEN** 类型检查和构建通过，旧标题栏动作、菜单、CSS 和可访问行为保持可用
