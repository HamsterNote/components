# Spec Delta

## ADDED Requirements

### Requirement: 阶段 2 候选可复现

阶段 2 SHALL 获得单一精确版本的主包候选。交接 MUST 包含版本、源提交、安装方式及可复核的产物证据。tarball 路径 SHALL 可供阶段 2 下载且附校验值，beta 路径 SHALL 附 registry 版本与 dist-tag 证据。CHANGELOG SHALL 记录本次双端入口、平台限制与旧包迁移。各组件的支持、降级和替代方式 SHALL 在仓库说明及 PR 中逐项列明。

#### Scenario: 下游独立安装
- **WHEN** reader、notes 或 painting 的维护者按交接安装候选
- **THEN** 均能取得同一版本和同一发行内容，并用对应平台入口开始迁移

## MODIFIED Requirements

### Requirement: Web 回归与消费方验证

共享数据抽取或发布配置调整后 SHALL 通过现有 Web 单元、交互、视觉、类型与构建检查，并验证 painting 既有 Web 消费方式与 Icon。消费方验证 MUST 保持其工具栏产品行为。Web 和 iOS/Android 消费证明 SHALL 基于同一主包 tarball 安装，包含根与所有子路径类型检查、运行路径、安装树和三平台打包模块图。`examples/native` SHALL 用该 tarball 完成 Expo 版本检查及 iOS/Android 构建，Expo Web 示例 SHALL 用 Chromium 验证 Web 入口和样式。

#### Scenario: 候选回归交付
- **WHEN** 验收者评估一个发行候选
- **THEN** 能查到 Web 检查结果、painting 无业务改动的构建与 Icon 回归、Expo 示例构建和全入口类型及模块图，缺失证据标明未完成

### Requirement: 文档与示例同步

组件库 SHALL 同步提供 Web/原生条件、兼容版本、必要 peers、API 映射、主题格式、焦点目标约定、示例及行为清单。README MUST 指向同一主包，说明首期原生支持 iOS/Android，列出各组件支持与降级范围。PencilKit、painting 工具栏接入及 WebBase 业务集成由后续任务验收。

#### Scenario: 消费者照文档接入
- **WHEN** 新消费者依文档创建原生宿主并安装主包候选
- **THEN** 无需导入 styles.css 即可运行各原生组件，能按替代表更新 Web 特有调用并找到对应三端用例、限制和证据
