import { Layout, MenuItem, MenuSeparator, MenuSubmenu, TitleBar } from '../index';

interface TitleBarDemoProps {
  readonly onFeedback: (message: string) => void;
}

export function TitleBarDemo({ onFeedback }: TitleBarDemoProps) {
  return (
    <div className="title-bar-demo">
      <div className="title-bar-demo__case" data-layout-case="mixed-slots">
        <p className="stage-label">三槽位混插</p>
        <TitleBar
          center={<strong>三槽位标题</strong>}
          left={
            <button
              aria-label="返回笔记列表"
              onClick={() => onFeedback('已返回笔记列表')}
              type="button"
            >
              ←
            </button>
          }
          right={
            <>
              <button
                aria-label="分享笔记"
                onClick={() => onFeedback('已打开分享面板')}
                type="button"
              >
                分享
              </button>
              <button aria-label="保存笔记" onClick={() => onFeedback('笔记已保存')} type="button">
                保存
              </button>
            </>
          }
          title="旧标题兼容"
        />
      </div>
      <div className="title-bar-demo__case" data-layout-case="single-back">
        <p className="stage-label">单一 icon 返回键</p>
        <TitleBar
          left={
            <button aria-label="返回" onClick={() => onFeedback('已返回')} type="button">
              ←
            </button>
          }
          title="仅返回键"
        />
      </div>
      <div className="title-bar-demo__case" data-layout-case="header-content-footer">
        <p className="stage-label">标题栏 + 内容 + 底栏</p>
        <Layout
          content={<div className="title-bar-demo__content">滚动内容区域</div>}
          footer={<div className="title-bar-demo__footer">底栏操作</div>}
          header={<TitleBar title="带底栏" />}
        />
      </div>
      <div className="title-bar-demo__case" data-layout-case="header-content">
        <p className="stage-label">标题栏 + 内容</p>
        <Layout
          content={<div className="title-bar-demo__content">无底栏内容</div>}
          header={<TitleBar title="无底栏" />}
        />
      </div>
      <div className="title-bar-demo__case" data-layout-case="content-footer">
        <p className="stage-label">内容 + 底栏</p>
        <Layout
          content={<div className="title-bar-demo__content">无标题栏内容</div>}
          footer={<div className="title-bar-demo__footer">底栏操作</div>}
        />
      </div>
      <div className="title-bar-demo__legacy">
        <TitleBar
          leadingIcon="file"
          leftActions={[
            {
              id: 'back',
              icon: 'arrow-left',
              label: '返回笔记列表',
              onPress: () => onFeedback('已返回笔记列表'),
            },
          ]}
          menu={{
            children: (
              <>
                <MenuItem onClick={() => onFeedback('已收藏笔记')}>收藏</MenuItem>
                <MenuItem onClick={() => onFeedback('已分享笔记')}>分享</MenuItem>
                <MenuSeparator />
                <MenuSubmenu label="更多">
                  <MenuItem onClick={() => onFeedback('已复制笔记链接')}>复制链接</MenuItem>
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
              onPress: () => onFeedback('已打开分享面板'),
            },
          ]}
          subtitle="最后编辑于刚刚"
          title="第三季度产品规划"
        />
      </div>
    </div>
  );
}
