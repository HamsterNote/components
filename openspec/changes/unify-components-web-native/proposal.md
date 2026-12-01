# Proposal

## Why

Web 和 Expo 当前使用不同的组件包名和版本。统一发行后，reader、notes 和 painting 能在阶段 2 安装同一候选版本，既有 Web 调用可以直接升级。

## What Changes

- 主包根入口和 13 个组件子路径增加 `browser`、`react-native` 和 `import` 条件，包括平台对应的类型。保留 Vite Web 产物、既有 Web 路径、`styles.css` 和 ThemeProvider token 契约。
- 复用旧包的 tsup 多入口构建方式，在主包新增原生 ESM 和类型产物。`examples/native` 从主包成品安装，验证 Expo SDK57 / RN 0.86.3 / React 19。
- 逐项交付 button、icon、badge、confirm、dialog、drawer、kbd、loading、menu、note-card、popover、text-field 和 theme。原生弹层锚点测量不可用时居中，Kbd 只显示提示，命令式 Confirm 和 Loading 使用宿主 Provider。设计文档列明每项能力及降级行为。
- **BREAKING** 归档 `packages/components-native`，README 指向主包。删除 `publish-native.yml` 及旧 tag 发布路由，`ci-native.yml` 改验主包 tarball。
- 以 `0.4.0-beta.0` 为候选版本起点并更新 CHANGELOG。默认以可跨任务下载的 `npm pack` tarball 交付阶段 2，也可经主包 tag workflow 发布到 `beta`。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `package-compatibility` 更新双端解析、平台 peers、统一发布及旧包归档契约。
- `native-foundation` 补齐原生组件及平台降级契约。
- `cross-platform-validation` 使用主包验证 Web 和 Expo 消费，并记录阶段 2 交接证据。

## Impact

涉及根 manifest、构建、原生源码、Expo 示例、消费验证脚本、CI、README 和 CHANGELOG。阶段 1 用候选包验证既有 painting Web 消费方式。reader、notes、painting 的业务迁移由阶段 2 实施，稳定发布和 WebBase 集成由阶段 3 实施。

## 6. 冒烟 / 自测用例

| 用例 | 执行步骤 | 期望与判定 |
| --- | --- | --- |
| 条件与样式 | 双端构建后在仓根执行下方 Node 断言。用同一 tarball 在隔离 Web 和 RN 项目解析根和全部子路径，并以匹配的平台配置做类型检查。 | 退出码为 0。Node 输出所有入口和 CSS 路径。Web 类型和路径保持原样，RN 类型接受原生 props。 |
| Web 回归 | 执行 `yarn build`、`yarn typecheck`、`yarn test`、`yarn build:demo`、`yarn test:e2e`。在 Chromium 打开 Demo 的 `?validation=1`，检查弹层、子菜单键盘往返及局部主题。以候选包验证既有 painting Web 构建和图标。 | 各命令退出码为 0。保留命令原始输出与 Chromium 结果，确认原有视觉基线、键盘回焦、CSS 加载及主题隔离。 |
| Expo 消费 | 在 `examples/native` 安装主包 tarball，运行 `npm ci --ignore-scripts`、`npx tsc --noEmit`、`npm run check`、`npm run bundle`，再导出 Expo Web 并用 Chromium 跑通示例。检查三份 Metro 报告。 | 记录退出码。iOS 和 Android 报告显示所有公共入口解析到原生构建，可达图无 DOM/CSS 依赖。Expo Web 命中 Web 构建。 |
| 组件与降级 | 按设计矩阵逐项操作。逻辑用现有单测体系验证，Web DOM 交互用 Chromium 验证。用 Expo 示例检查 Android 系统返回、iOS 无障碍退出、原生中文输入法和 VoiceOver/TalkBack 回焦。 | 逐项记录实际结果，关闭、取消或选择各通知一次。浏览器无法触发原生系统动作、输入法及原生读屏焦点。缺少设备证据的项目标记未执行，稳定版门槛保留。 |
| 归档与交接 | 检查归档目录、private manifest、README、CI 和 tag 路由 diff。下载 CI tarball 后隔离安装，或核对 `npm view @hamster-note/components@beta version`。 | 只有主包发布目标。记录版本及 CHANGELOG diff，并交付 tarball 下载链接、相对路径、SHA-256，或 beta 查询证据。 |

在仓根执行，保留原始输出与退出码。

```bash
node -e '
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { exports: entries } = require("./package.json");
const names = "button icon badge confirm dialog drawer kbd loading menu note-card popover text-field theme".split(" ");
for (const name of [".", ...names.map(name => "./" + name)]) {
  const exp = entries[name];
  const base = name === "." ? "index" : name.slice(2);
  assert.equal(exp.import, "./dist/" + base + ".js");
  assert.equal(exp.types, "./dist/" + base + ".d.ts");
  assert.equal(exp.browser.default, exp.import);
  assert.equal(exp.browser.types, exp.types);
  const native = exp["react-native"];
  assert(native.default.startsWith("./dist-native/"));
  assert(native.types.startsWith("./dist-native/"));
  for (const target of [exp.import, exp.types, native.default, native.types]) {
    assert(fs.existsSync(target), target);
  }
  console.log(name, exp.import, native.default, native.types);
}
assert.equal(entries["./styles.css"], "./dist/hamster-note-components.css");
assert(fs.existsSync(entries["./styles.css"]));
console.log("./styles.css", entries["./styles.css"]);
'
```
