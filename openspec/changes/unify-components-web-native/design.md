# Design

## Context

根包 0.3.1 由 Vite 输出 `dist/`。旧原生包的 tsup 构建、Expo 示例、消费脚本和两条专用 workflow 各自引用旧包名或路径。现有原生实现已覆盖 button、icon、menu、popover、text-field、theme，并附有焦点、位置和 token 逻辑。相关阶段 1 边界见 proposal。

## Goals / Non-Goals

**Goals** 让根与子路径共享同一发行版本，按平台分别解析；让实例、类型与验证证据来自同一打包成品；保留现有 Web API、CSS 和焦点行为。

**Non-Goals** reader、notes、painting 的业务迁移，WebBase 集成，以及稳定版发布均属于后续阶段。原生键盘快捷键注册、手势驱动的 Drawer 和任意 DOM 节点定位不纳入原生 API。

## Decisions

### 条件导出与类型

在根和 13 个组件子路径采用相同条件顺序。以 `./button` 为例，根用 `index`，其他路径用各自名称。浏览器匹配优先，随后是原生条件，最后是现有通用 ESM 和 Web 类型。嵌套的 `types` 置于对应平台运行目标之前，使 TypeScript 按平台选类型，Metro 则选对应 JS。

```json
{
  "browser": {
    "types": "./dist/button.d.ts",
    "default": "./dist/button.js"
  },
  "react-native": {
    "types": "./dist-native/button.d.ts",
    "default": "./dist-native/button.js"
  },
  "types": "./dist/button.d.ts",
  "import": "./dist/button.js"
}
```

保持根字段 `main/module/types` 的 Web 路径，`./styles.css` 仍指向 `./dist/hamster-note-components.css` 并保留 CSS side effects。用 SDK57 的 Metro 默认条件验证 iOS、Android 和 Expo Web，消费项目不靠源码 alias 解析。原生 TypeScript 用支持 exports 的 bundler resolver 与 `customConditions: ["react-native"]`，Expo Web 的独立类型检查配置使用 `browser`。示例共用数据与用例编号，按平台拆分有不同 API 的 UI 文件和 TS 入口。

### 构建和安装

保留 `yarn build` 作为现有 Vite Web 构建。新增根 `build:native`，参考旧 tsup 配置从独立原生源码生成 `dist-native/` 多入口 ESM、共享 chunk 和声明，并让外部 peers 留在宿主。root barrel 与子路径共同使用同一份主题 context 和 overlay 实现，避免重复 provider。仅共享无样式的图标几何及 token 数据。新增 `build:package` 依次构建两端，发布和归档前 pack 均用这个入口，根 `files` 收录双端产物。

React 维持必需 peer `^19.0.0`。ReactDOM 维持 Web 的 `^19.0.0` 兼容范围，由 Web 宿主提供。在 npm manifest 将 ReactDOM、React Native、react-native-svg 声明为 optional peer，避免干净安装强装另一平台运行时。RN 宿主提供 RN/SVG，并按文档窗口完成 Expo 安装检查。首验锁定现有示例的 Expo 57.0.31、RN 0.86.3、React 19.2.3 和 SVG 15.15.4。Expo SDK 由消费方提供。验收分别查安装树与实际 Metro 依赖图，以覆盖包级安装和运行解析两层。

### 原生组件与自测矩阵

| 子路径 | 原生实现与平台降级 | 示例判定 |
| --- | --- | --- |
| button | 迁移 Pressable 实现，使用 `onPress` 和原生无障碍状态。 | 启用后回调一次，禁用后不增加计数。 |
| icon | 沿用图标名称与几何，通过 react-native-svg 渲染。 | 遍历全部名称，尺寸和颜色生效。装饰图标不重复播报。 |
| badge | 用 View / Text 保持五种 tone 与内容展示。 | 逐个展示 tone，切换主题后文字仍可辨识。 |
| confirm | 基于原生 Dialog 提供受控 Confirm 与宿主内的 ConfirmProvider / useConfirm。依赖 DOM 挂载的全局 `confirm()` 由 Provider 用法替代。 | 确认、取消各结算一次，取消结果为 false。处理中按钮不可重复提交。 |
| dialog | 使用 RN Modal 并复用主题、关闭与回焦策略。DOM 焦点操作与 Esc 替换为原生焦点、系统返回、无障碍退出和可见关闭入口。 | 遮罩、关闭入口和系统返回按配置关闭，回调一次，焦点返回可用目标。 |
| drawer | RN Modal 与四向边缘面板。保留受控开合，关闭时沿用 Dialog 策略。首期支持按钮与可配置遮罩，触屏滑动由宿主按需实现。 | 逐个打开四种 placement，内容可访问，关闭只通知一次。 |
| kbd | 用 Text / View 显示单键和按键组合。宿主处理硬件键盘事件。 | 组合按序显示，触摸不执行快捷操作。 |
| loading | 用 ActivityIndicator 和原生提示展示状态。需全局遮罩时使用宿主内的 Provider 和 hook，替代 Web 的 DOM 全局挂载。 | 显示和释放遮罩，重复释放无副作用，卸载后遮罩消失。 |
| menu | 迁移触屏菜单树、禁用项、分隔线和子菜单。悬停入口改为触按。锚点测量缺失时居中。 | 子层返回保留父层，禁用项不触发，选择叶子一次并关闭整棵树。 |
| note-card | 用 View / Text 渲染标题、摘要、元信息。收到 `onPress` 时使用 Pressable，映射选中语义。 | 静态卡片不可激活，交互卡片点击通知一次并暴露选中状态。 |
| popover | 迁移原生 ref 的锚点测量与可用区域避让。支持安全区、软键盘和滚动。无锚点或测量无效时居中。 | 边缘、旋转及键盘出现时仍可访问；锚点无法测量时内容居中，关闭时安全回焦。 |
| text-field | 迁移 TextInput，用 `onChangeText`、原生 focus/blur 与持久 label，错误优先于 hint。 | 受控和非受控中文值失焦后保留，错误优先，禁用后无法编辑。 |
| theme | 复用局部数值 token 与现有预设，通过 RN context 继承。Web CSS accent 形式在原生使用十六进制值或明确状态色对象。 | 外层、内层与弹层主题按作用域生效，兄弟子树保持自身 token。 |

### CI 和阶段交接

- 移动旧包到 `archive/components-native/` 保留源码，manifest 加 `private: true`，README 说明迁移与替代入口。根包打包清单排除归档目录。把仍有价值的原生测试迁移到活跃原生源码旁，移除旧包构建、缓存和示例依赖。
- 删除 `.github/workflows/publish-native.yml`，撤下 `native-v*` 和手工发布入口。移除旧 `scripts/release-target.mjs` 的原生发布逻辑及过时测试，主包路由验证覆盖拒绝旧标签。根 `publish.yml` 从发起 workflow 的可信 revision 执行路由校验，再检出待发布 tag，校验包名和版本，执行双端构建及成品检查。稳定标签沿用三端验收门槛，稳定发布需提供对应证据链接。
- `ci-native.yml` 去掉归档包安装和缓存，只安装根依赖，运行原生测试和双端构建，再执行 `npm pack --pack-destination artifacts/native`。改写 `verify-native-consumer.mjs`、`build-native-consumer.mjs`、`audit-metro.mjs` 从根 manifest/pack 结果取得版本和入口。示例和 lockfile 指向候选 tarball，重新执行安装、类型检查、Expo 检查、iOS/Android/Web export，并上传 tarball、安装树和 Metro 报告。保留 Web PR CI。
- 候选建议为 `0.4.0-beta.0`，在 CHANGELOG 记录条件入口、原生限制、旧包归档和迁移方式。默认交付 `artifacts/native/hamster-note-components-0.4.0-beta.0.tgz`，在 HAM-443 结论附可访问的 CI artifact 链接、归档内路径、SHA-256、commit 与安装方式。走 beta 时经根 workflow 的 `v0.4.0-beta.0` 标签发布，核对 `beta` 对应版本及 `latest` 未移动。阶段 2 固定精确版本或同一归档文件。

## Risks / Trade-offs

- Metro 与 TypeScript 可解析到不同分支。两种平台消费配置分别验证运行模块图和实际可用 props。
- 可选 peers 由消费方负责安装。原生验证用没有 ReactDOM 的干净项目，Web 验证用没有 RN/SVG 的干净项目。
- CI 的三端导出可重复执行。原生输入法与读屏证据缺失时按原规格记录为未执行，并挂起对应稳定发行验收。
- CI artifact 有保留期限。结论提供可访问链接与校验值，阶段 2 各任务下载并校验同一候选。

## Migration Plan

先完成双端构建和全入口验证，由新示例与 CI 消费候选成品，然后归档旧包并交接阶段 2。候选出问题时阶段 2 恢复上一版 Web 依赖或替换为修复后的新候选，稳定标签保持原版本。已发布 beta 用递增版本修复，旧独立包发布通道保持关闭。
