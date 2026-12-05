# native-foundation Specification

## Purpose

为 Expo 的 iOS 与 Android 消费方提供无需浏览器运行时的基础界面组件，使按钮、图标、文本输入、菜单弹层与局部主题具有可验证的行为和无障碍语义，并保持与 Web 组件相同的核心业务结果。

## Requirements

### Requirement: 原生按钮与图标

原生包 SHALL 提供 Button 与 Icon，Button 保留六种操作层级、三种尺寸、ghost 及旧 ghost variant 别名的语义，支持原生激活回调、禁用与可访问名。Icon SHALL 覆盖 Web 基线所有图标名称及几何，以原生矢量路径渲染，允许显式大小和颜色。装饰图标 MUST 不产生重复读屏项。

#### Scenario: 按钮激活与禁用
- **WHEN** 使用方激活启用按钮一次，然后禁用并再次激活
- **THEN** 回调累计只发生一次，禁用状态可被辅助技术识别，样式层级与尺寸仍可辨识

#### Scenario: 图标遍历和命名
- **WHEN** 使用方按基线全部图标名称渲染，并分别传入或省略 label
- **THEN** 每个名称均产生对应矢量图形，显式颜色与大小生效，有 label 的图标可读出名称，无 label 图标不单独播报

### Requirement: 原生文本输入

TextField SHALL 提供持久 label、hint、优先于 hint 的 error、受控与非受控文本值、原生文本变化回调、禁用和可调用的输入聚焦/失焦能力。中文输入及失焦 MUST 不丢失已提交值，错误信息 SHALL 可供辅助技术读取。

#### Scenario: 受控与非受控中文输入
- **WHEN** 分别在受控与非受控字段输入中文并失焦
- **THEN** 可见值与已提交值一致，受控变化通知提供字符串，非受控字段保留自身值

#### Scenario: 错误优先和禁用
- **WHEN** 字段同时提供 hint 和 error，并切换为禁用
- **THEN** label 持续可见，显示和读屏说明优先使用 error，用户不能再编辑文本

### Requirement: 弹层与菜单层级交互

原生入口 SHALL 提供受控 Popover 与 Menu、菜单项、标签、分隔线及子菜单。通用 Popover 不强制消费方内容的选择关闭。菜单叶子项激活 SHALL 只通知一次并关闭整棵菜单，禁用项 MUST 不激活。弹层 SHALL 以原生 ref 测量锚点，支持方位、屏幕边缘避让及可用区域内滚动。无锚点或无法测量时 SHALL 居中显示。菜单子层 SHALL 支持触屏进入和逐层返回，宿主用触按承接 Web 悬停路径。

#### Scenario: 叶子选择与逐层返回
- **WHEN** 用户进入子菜单后返回，再次进入并选择启用叶子项
- **THEN** 返回只关闭子层并保留父层，最终选择只触发一次对应回调并关闭整棵树

#### Scenario: 边缘、旋转与软键盘
- **WHEN** 用户在可用区域边缘打开弹层，再改变窗口尺寸或打开软键盘
- **THEN** 面板重新适配可用区域，不超出安全边界，溢出内容可在面板内滚动访问

#### Scenario: 无可测量锚点
- **WHEN** 锚点缺失、卸载或无法给出有效测量值
- **THEN** 弹层内容在可用区域居中，关闭后按原生回焦契约安全退出

### Requirement: 原生无障碍与安全回焦

交互控件 SHALL 暴露名称、按钮或菜单项角色、disabled/expanded 等对应状态。弹层打开后 SHALL 将读屏焦点移入首个可用项，空菜单移至命名标题，并隔离背景访问；取消或选择关闭后 SHALL 恢复背景访问并将焦点还给可用触发器。触发器已卸载时 SHALL 使用可用的调用方后备焦点目标；无后备目标时 MUST 安全结束。系统返回、无障碍退出、遮罩及可见关闭入口 SHALL 遵循一致的关闭路径，卸载后 MUST 不再执行过期聚焦或关闭回调。输入焦点和辅助技术焦点 MUST 分别验证。

#### Scenario: 读屏进入与退出
- **WHEN** VoiceOver 或 TalkBack 用户打开弹层后取消，或通过 Android 返回/iOS 无障碍退出动作离开
- **THEN** 打开后可访问面板而不能穿透背景，关闭后回到触发点，同一动作只产生一次关闭通知

#### Scenario: 触发器消失和组件卸载
- **WHEN** 弹层打开后触发器被卸载，再关闭弹层或卸载整个弹层
- **THEN** 有可用后备目标时焦点安全返回该目标，无目标时不访问失效节点，卸载后没有迟到聚焦或回调

### Requirement: 局部主题与数值 token

原生组件 SHALL 提供颜色、圆角、间距、字号和层级 token，默认 dark/violet，支持 light/dark 与五个既有预设、嵌套覆盖和局部数值覆盖；弹层 SHALL 继承触发子树主题。原生自定义 accent SHALL 支持 #RRGGBB 或显式状态色对象。主题 MUST 不修改宿主全局样式或兄弟子树，字体 SHALL 允许系统缩放且触控控件有效触达区至少 44dp。Web 的自定义 CSS 颜色契约 SHALL 维持不变。

#### Scenario: 嵌套与弹层主题
- **WHEN** 外层 light/blue 内嵌 dark/teal 子树并从内层打开弹层
- **THEN** 内层及其弹层使用 dark/teal，外层与无关宿主不变；字号缩放不丢失文字内容

#### Scenario: 自定义局部值
- **WHEN** 使用方给一个原生子树设置 #RRGGBB accent 和圆角、间距、字号覆盖
- **THEN** 该子树使用指定值及明确派生的状态色，其他子树维持原主题

### Requirement: 原生徽标、按键提示和笔记卡片

Badge SHALL 提供 neutral、accent、success、warning、danger 语义色。Kbd SHALL 显示单键或有序组合，快捷键处理由宿主承担。NoteCard SHALL 展示标题、摘要、元信息及选中状态，仅在提供原生激活回调时可激活。

#### Scenario: 展示及卡片激活
- **WHEN** 宿主展示五种徽标色、按键组合、静态卡片和已选中交互卡片
- **THEN** 徽标可辨识，按键提示顺序正确且无触控动作，静态卡片不响应点击，交互卡片激活一次并暴露选中状态

### Requirement: 原生确认、对话框与抽屉

Dialog 和 Drawer SHALL 提供受控开合、命名、可见关闭入口及可配置的遮罩关闭，并遵循原生回焦契约。Drawer SHALL 支持四种边缘位置。Confirm SHALL 提供受控确认与宿主作用域的命令式确认，处理中 MUST 阻止重复提交；依赖 DOM 全局挂载的 Web `confirm()` SHALL 在 RN 文档中指向 Provider 用法。

#### Scenario: 关闭和确认结算
- **WHEN** 用户打开 Dialog、切换 Drawer 的四种位置，并在 Confirm 中分别确认、取消或于处理中重复点击
- **THEN** 弹层按配置关闭且仅通知一次，抽屉从选定边缘显示，确认及取消各只结算一次，处理中不重复提交

### Requirement: 原生加载状态

Loading SHALL 提供原生行内加载提示和宿主作用域的覆盖层控制。依赖 DOM 全局挂载的 Web Loading API SHALL 在 RN 文档中指向 Provider 用法。重复释放或宿主卸载 MUST 不遗留遮罩。

#### Scenario: 加载清理
- **WHEN** 宿主显示加载状态并重复释放，或显示覆盖层后卸载宿主
- **THEN** 活跃时显示原生提示，释放或卸载后遮罩消失且不重复触发清理效果
