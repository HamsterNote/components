# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: 明确版本支持窗口

原生支持窗口 SHALL 为 Expo `>=57.0.31 <58.0.0`、RN `>=0.86.3 <0.87.0`、React `>=19.2.3 <19.3.0`，并记录实际验收锁定组合和原生 SVG peer。主包 MUST 不强制安装 Expo，宿主按平台提供 ReactDOM 或 RN/SVG peers。Web 的 React/ReactDOM 兼容范围 SHALL 保留 `^19.0.0`，窗口外版本 MUST 不宣传为已验证。

#### Scenario: 基线与窗口外版本
- **WHEN** 消费者查阅兼容表并安装对应平台 peers
- **THEN** 文档载明实际验证的 SDK57/RN 0.86.3/React 19.2.3 及 SVG 版本，Web 的 React/ReactDOM 兼容范围保持原值，更高 SDK 不被标记为已验证

## REMOVED Requirements

### Requirement: 独立原生发布包
**Reason**: 主包提供双端条件入口。
**Migration**: 将旧包导入替换为 `@hamster-note/components`，按文档启用 RN 条件和平台 peers。

### Requirement: 独立版本与标签路由
**Reason**: 双端使用同一版本和发布目标。
**Migration**: 使用主包 `v<version>` 标签与候选交接流程。
