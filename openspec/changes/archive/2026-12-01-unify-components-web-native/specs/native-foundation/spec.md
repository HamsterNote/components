# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
