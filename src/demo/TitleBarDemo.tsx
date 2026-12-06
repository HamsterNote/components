import { MenuItem, MenuSeparator, MenuSubmenu, TitleBar } from '../index';

interface TitleBarDemoProps {
  readonly onFeedback: (message: string) => void;
}

export function TitleBarDemo({ onFeedback }: TitleBarDemoProps) {
  return (
    <TitleBar
      leadingIcon="file"
      leftActions={[
        {
          id: 'back',
          icon: 'arrow-left',
          label: '返回笔记列表',
          onPress: () => {
            onFeedback('已返回笔记列表');
          },
        },
        {
          id: 'disabled',
          icon: 'close',
          label: '锁定笔记',
          disabled: true,
        },
      ]}
      menu={{
        children: (
          <>
            <MenuItem
              onClick={() => {
                onFeedback('已收藏笔记');
              }}
            >
              收藏
            </MenuItem>
            <MenuItem
              onClick={() => {
                onFeedback('已分享笔记');
              }}
            >
              分享
            </MenuItem>
            <MenuSeparator />
            <MenuSubmenu label="更多">
              <MenuItem
                onClick={() => {
                  onFeedback('已复制笔记链接');
                }}
              >
                复制链接
              </MenuItem>
            </MenuSubmenu>
          </>
        ),
        icon: 'more',
        label: '更多操作',
      }}
      rightActions={[
        {
          id: 'share',
          icon: 'share',
          label: '分享笔记',
          onPress: () => {
            onFeedback('已打开分享面板');
          },
        },
        {
          id: 'save',
          icon: 'save',
          label: '保存笔记',
          text: '保存',
          onPress: () => {
            onFeedback('笔记已保存');
          },
        },
      ]}
      subtitle="最后编辑于刚刚"
      title="第三季度产品规划"
    />
  );
}
