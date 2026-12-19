# cross-platform-validation Specification

## Purpose

建立能够由不同平台操作员重复执行的基础组件行为验收契约，使用同一组用例标识对齐 iOS、Android 与 Web 的结果，区分浏览器自动化证据和原生设备证据，防止以构建成功或模拟器截图替代真实输入与无障碍验证。

## Requirements

### Requirement: 三端共享行为用例

发行候选 SHALL 具备同一份 B01/B02、I01、T01/T02、P01/P02/P03/P04、H01/H02 用例目录，覆盖按钮启用/禁用及样式、全部图标、中文受控/非受控输入与错误提示、弹层开合/选择/子级返回/回焦/触发器卸载/边缘避让及嵌套主题。每个 ID SHALL 在 iOS、Android、Web 分别产生结果，平台适配步骤 SHALL 明确；MUST 不将系统返回与读屏检查以平台差异为由整体跳过。

#### Scenario: 逐 ID 比较
- **WHEN** 验收者对三端候选运行共享用例
- **THEN** 每个 ID 均有三端结果，核心状态与回调次数一致，输入手段、读屏角色和特有系统动作按平台记录，而非要求 DOM props 与原生 props 相同

### Requirement: 原生验证证据真实可复核

首期 SHALL 采用原生手工清单和已有 Web 自动化，不宣传尚未建立的原生自动化。iOS 与 Android SHALL 各至少有一台真机完成触控、中文键盘和 VoiceOver/TalkBack 检查，Web SHALL 保留 Chromium 自动化并手工补齐其未覆盖项。每份记录 MUST 包含设备/OS、SDK/RN/React 与包精确版本、输入方式、步骤、预期/实际、结果、执行者/日期及证据。未执行、失败、设备缺失 SHALL 明确标注，MUST 不填写通过。

#### Scenario: 设备缺失
- **WHEN** 仅完成 Web 自动化或原生模拟器构建，缺少任一原生真机读屏/输入证据
- **THEN** 对应验收保持未完成，不宣布三端通过，不将候选推广为稳定版

#### Scenario: 焦点证据
- **WHEN** 记录弹层打开、系统退出和触发器消失的读屏焦点结果
- **THEN** 附带操作记录或录屏说明焦点移动路径，单张截图不被当作焦点正确的充分证据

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

### Requirement: 阶段 2 候选可复现

阶段 2 SHALL 获得单一精确版本的主包候选。交接 MUST 包含版本、源提交、安装方式及可复核的产物证据。tarball 路径 SHALL 可供阶段 2 下载且附校验值，beta 路径 SHALL 附 registry 版本与 dist-tag 证据。CHANGELOG SHALL 记录本次双端入口、平台限制与旧包迁移。各组件的支持、降级和替代方式 SHALL 在仓库说明及 PR 中逐项列明。

#### Scenario: 下游独立安装
- **WHEN** reader、notes 或 painting 的维护者按交接安装候选
- **THEN** 均能取得同一版本和同一发行内容，并用对应平台入口开始迁移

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
