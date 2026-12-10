import { Layout, TitleBar } from '../index';

interface LayoutDemoProps {
  readonly onFeedback: (message: string) => void;
}

export function LayoutDemo({ onFeedback }: LayoutDemoProps) {
  return (
    <div className="title-bar-demo">
      <div className="title-bar-demo__case" data-layout-case="mixed-slots">
        <p className="stage-label">三槽位混插</p>
        <TitleBar
          center={<strong>三槽位标题 · 季度研究计划、访谈记录与跨团队协作</strong>}
          left={
            <button
              aria-label="返回笔记列表"
              onClick={() => {
                onFeedback('已返回笔记列表');
              }}
              type="button"
            >
              ←
            </button>
          }
          right={
            <>
              <button
                aria-label="分享笔记"
                onClick={() => {
                  onFeedback('已打开分享面板');
                }}
                type="button"
              >
                分享
              </button>
              <button
                aria-label="保存笔记"
                onClick={() => {
                  onFeedback('笔记已保存');
                }}
                type="button"
              >
                保存
              </button>
            </>
          }
          title="旧标题兼容"
        />
      </div>
      <div data-title-bar-center-cases>
        <p className="stage-label">标题栏中心对齐</p>
        <TitleBar
          center={<strong data-center-label="left-1-right-1">左一右一</strong>}
          leftActions={[{ id: 'left-one', label: '左一按钮' }]}
          rightActions={[{ id: 'right-one', label: '右一按钮' }]}
          title="中心对齐"
        />
        <TitleBar
          center={<strong data-center-label="left-1-right-3">左一右三</strong>}
          leftActions={[{ id: 'left-one', label: '左一按钮' }]}
          rightActions={[
            { id: 'right-one', label: '右一按钮' },
            { id: 'right-two', label: '右二按钮' },
            { id: 'right-three', label: '右三按钮' },
          ]}
          title="中心对齐"
        />
        <TitleBar
          center={<strong data-center-label="left-3-right-1">左三右一</strong>}
          leftActions={[
            { id: 'left-one', label: '左一按钮' },
            { id: 'left-two', label: '左二按钮' },
            { id: 'left-three', label: '左三按钮' },
          ]}
          rightActions={[{ id: 'right-one', label: '右一按钮' }]}
          title="中心对齐"
        />
        <TitleBar
          center={<strong data-center-label="left-3-right-3">左三右三</strong>}
          leftActions={[
            { id: 'left-one', label: '左一按钮' },
            { id: 'left-two', label: '左二按钮' },
            { id: 'left-three', label: '左三按钮' },
          ]}
          rightActions={[
            { id: 'right-one', label: '右一按钮' },
            { id: 'right-two', label: '右二按钮' },
            { id: 'right-three', label: '右三按钮' },
          ]}
          title="中心对齐"
        />
      </div>
      <div className="title-bar-demo__case" data-layout-case="single-back">
        <p className="stage-label">单一 icon 返回键</p>
        <TitleBar
          left={
            <button
              aria-label="返回"
              onClick={() => {
                onFeedback('已返回');
              }}
              type="button"
            >
              ←
            </button>
          }
          title="仅返回键"
        />
      </div>
      <div className="title-bar-demo__case" data-layout-case="legacy-actions">
        <p className="stage-label">旧版操作按钮</p>
        <TitleBar
          leftActions={[{ id: 'back', label: 'Back', icon: 'arrow-left' }]}
          rightActions={[
            { id: 'download', label: 'Download for offline reading' },
            {
              id: 'save',
              label: 'Save',
              icon: 'save',
              onPress: () => {
                onFeedback('Notes 已保存');
              },
            },
          ]}
          title="Notes"
        />
      </div>
      <div className="title-bar-demo__case" data-layout-case="header-content-footer">
        <p className="stage-label">标题栏 + 内容 + 底栏</p>
        <Layout
          content={
            <div className="title-bar-demo__content">
              <span>滚动内容区域</span>
              <span>内容末尾</span>
            </div>
          }
          footer={
            <div className="title-bar-demo__footer">
              <button
                type="button"
                onClick={() => {
                  onFeedback('已触发底栏操作');
                }}
              >
                底栏操作
              </button>
            </div>
          }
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
    </div>
  );
}
