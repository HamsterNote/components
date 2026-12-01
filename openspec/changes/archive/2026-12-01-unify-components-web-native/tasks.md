# Tasks

## 1. 双端打包

- [x] 1.1 配置原生 tsup 与声明生成、根双端构建和平台 peer。确认 `yarn build` 保留 Vite 产物，根 `build:package` 生成 `dist/` 与 `dist-native/`，且公共路径、单例 context、CSS 路径通过 proposal 第 6 节断言及消费类型检查。
- [x] 1.2 建立根与 13 个子路径的条件映射，保留 Web manifest 回退字段。用同一 tarball 在干净 Web/RN 项目检查每个入口及平台 props，保存安装树和解析结果。

## 2. 原生组件

- [x] 2.1 迁移 Button、Icon、TextField 和 ThemeProvider，以及纯图标及 token 数据。按设计矩阵和 B/I/T/H 用例确认禁用、全部图标、输入和局部主题行为。
- [x] 2.2 迁移 Menu、Popover、测量及安全回焦。用原生逻辑测试覆盖无效锚点、禁用、逐级返回和过期焦点取消，按 P 用例验证核心行为。
- [x] 2.3 实现 Badge、Kbd、NoteCard 与 Loading，将命令式加载限定于宿主 Provider。按矩阵验证各 tone、按键顺序、激活与选中状态、重复释放及卸载清理。
- [x] 2.4 实现 Dialog、Drawer、Confirm 与宿主内确认能力。按矩阵验证四向位置、关闭选项、回焦、确认/取消一次结算和加载期间防重复。

## 3. 候选消费与归档

- [x] 3.1 更新 `examples/native` 和锁文件，增加缺失的组件示例与分平台类型配置。改写消费及 Metro 审计脚本，并用 tarball 通过安装、双配置类型检查、Expo 安装校验及 iOS/Android/Web export。保留原始输出与模块图。
- [x] 3.2 迁移旧原生测试后归档源码，设置 private 并更新 README。改造 `ci-native.yml` 上传主包 tarball、安装树和模块图。检查活动构建、锁文件和发布内容均无归档包依赖。
- [x] 3.3 移除旧发布 workflow 与旧标签路由，改主包 workflow 为标签校验、双端构建、成品校验和稳定版证据门槛。测试合法 beta、旧原生标签、版本不匹配及稳定证据缺失的路由结果。
- [x] 3.4 更新版本和 CHANGELOG，补齐主包安装、全部组件降级、主题与焦点说明。检查 README、示例、PR 说明和共享测试清单一致。

## 4. 回归和交接

- [x] 4.1 执行 proposal 第 6 节的 Web 构建、类型、单测和 Chromium 回归，用候选 tarball 验证既有 painting Web 构建与 Icon，保存退出码和原始输出。
- [x] 4.2 执行第 6 节及设计矩阵的 Expo 验证，记录共享用例和新增原生用例的实际结果。对浏览器覆盖不到的系统返回、输入法及读屏焦点，按设备和版本记录通过、失败或未执行及原因。稳定发行以三端验收记录为准。
- [x] 4.3 在结论交付可下载的候选 tarball 或可查的 beta。复核阶段 2 能独立安装同一候选，并记录精确版本、源提交、下载链接和校验值或 beta dist-tag 证据。
