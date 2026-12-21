import { useRef, useState } from 'react';

import {
  CommentSidebar,
  type CommentSidebarIntent,
  type CommentSidebarTarget,
  type CommentSidebarThread,
} from '../components/comment-sidebar';
import { Button } from '../components/button';
import { ThemeProvider, type ThemeMode } from '../components/theme';
import './comment-sidebar-demo.css';

const associations = [
  { id: 'margin', text: '读书人所见，往往正在字里行间。' },
  { id: 'chapter', text: '第二章 · 手记' },
] as const;

const sampleThreads: readonly CommentSidebarThread[] = [
  {
    id: 'thread-1',
    author: '林舟',
    content: '这一段值得回读。\n作者先写眼前的景，再把视角转到读者身上。',
    associations,
    replies: [
      {
        id: 'reply-1',
        author: '许宁',
        content: '这里的转折也呼应了本章开头。',
        replies: [
          {
            id: 'reply-2',
            author: '林舟',
            content: '我把关联段落加在了上面。',
            replies: [{ id: 'reply-3', author: '许宁', content: '找到了，谢谢。' }],
          },
        ],
      },
    ],
  },
  ...Array.from({ length: 16 }, (_, index) => ({
    id: `thread-${String(index + 2)}`,
    author: '林舟',
    content:
      index === 0
        ? `长行折行测试：\n${'abcdefghijklmnopqrstuvwxyz'.repeat(8)}`
        : `第 ${String(index + 2)} 条阅读笔记`,
  })),
];

type Scenario = 'threads' | 'empty' | 'read-only' | 'load-error';
type SaveMode = 'normal' | 'delay' | 'failure';

function applyIntent(
  threads: readonly CommentSidebarThread[],
  intent: Exclude<CommentSidebarIntent, { type: 'add' }>,
  replyId: string,
): readonly CommentSidebarThread[] {
  const id = intent.type === 'reply' ? intent.parentId : intent.commentId;
  return threads.flatMap((thread) => {
    if (thread.id === id) {
      switch (intent.type) {
        case 'delete':
          return [];
        case 'update':
          return [{ ...thread, content: intent.content }];
        case 'reply':
          return [
            {
              ...thread,
              replies: [
                ...(thread.replies ?? []),
                { id: replyId, author: '我', content: intent.content },
              ],
            },
          ];
      }
    }
    return [
      thread.replies
        ? { ...thread, replies: applyIntent(thread.replies, intent, replyId) }
        : thread,
    ];
  });
}

export function CommentSidebarDemo() {
  const [scenario, setScenario] = useState<Scenario>('threads');
  const [saveMode, setSaveMode] = useState<SaveMode>('normal');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [threads, setThreads] = useState(sampleThreads);
  const [target, setTarget] = useState<CommentSidebarTarget | null>({ focus: 'close' });
  const [paneSize, setPaneSize] = useState<'normal' | 'narrow'>('normal');
  const [jump, setJump] = useState('');
  const [writeCount, setWriteCount] = useState(0);
  const nextId = useRef(0);
  const opener = useRef<HTMLElement>(null);
  const toolbar = useRef<HTMLButtonElement>(null);

  const open = (origin: HTMLElement, request: CommentSidebarTarget) => {
    opener.current = origin;
    setTarget(request);
  };

  const handleIntent = async (intent: CommentSidebarIntent) => {
    setWriteCount((count) => count + 1);
    if (saveMode !== 'normal') await new Promise((resolve) => setTimeout(resolve, 650));
    if (saveMode === 'failure') throw new Error('演示保存失败');
    const id = `demo-${String(++nextId.current)}`;
    if (intent.type === 'add') {
      const association = associations.find((candidate) => candidate.id === intent.associationId);
      setThreads((current) => [
        ...current,
        {
          id,
          content: intent.content,
          author: '我',
          associations: association ? [association] : [],
        },
      ]);
    } else {
      setThreads((current) => applyIntent(current, intent, id));
    }
  };

  return (
    <ThemeProvider mode={theme}>
      <div className="comment-sidebar-demo">
        <div aria-label="评论侧栏演示设置" className="comment-sidebar-demo__settings" role="group">
          <label>
            数据
            <select
              value={scenario}
              onChange={(event) => {
                setScenario(event.currentTarget.value as Scenario);
              }}
            >
              <option value="threads">正常线程</option>
              <option value="empty">空态</option>
              <option value="read-only">只读</option>
              <option value="load-error">读取失败</option>
            </select>
          </label>
          <label>
            保存
            <select
              value={saveMode}
              onChange={(event) => {
                setSaveMode(event.currentTarget.value as SaveMode);
              }}
            >
              <option value="normal">成功</option>
              <option value="delay">延迟成功</option>
              <option value="failure">延迟失败</option>
            </select>
          </label>
          <label>
            栏宽
            <select
              value={paneSize}
              onChange={(event) => {
                setPaneSize(event.currentTarget.value as 'normal' | 'narrow');
              }}
            >
              <option value="normal">标准</option>
              <option value="narrow">窄栏</option>
            </select>
          </label>
          <Button
            onClick={() => {
              setTheme(theme === 'dark' ? 'light' : 'dark');
            }}
            size="small"
          >
            {theme === 'dark' ? '浅色预览' : '深色预览'}
          </Button>
        </div>
        <div className="comment-sidebar-demo__workspace" data-size={paneSize}>
          <div className="comment-sidebar-demo__reading">
            <p>读书人所见，往往正在字里行间。</p>
            <div className="comment-sidebar-demo__settings">
              <Button
                ref={toolbar}
                aria-controls="demo-comment-sidebar"
                aria-expanded={target !== null}
                onClick={(event) => {
                  open(event.currentTarget, { focus: 'close' });
                }}
                size="small"
              >
                打开评论
              </Button>
              <Button
                onClick={(event) => {
                  open(event.currentTarget, { focus: 'composer', association: associations[0] });
                }}
                size="small"
              >
                选区撰写
              </Button>
              <Button
                onClick={(event) => {
                  open(event.currentTarget, { focus: 'thread', commentId: 'thread-12' });
                }}
                size="small"
              >
                打开关联线程
              </Button>
            </div>
            <p role="status">{jump}</p>
            <p>
              写入意图次数 <output aria-label="写入意图次数">{writeCount}</output>
            </p>
          </div>
          <div className="comment-sidebar-demo__pane">
            <CommentSidebar
              key={scenario}
              id="demo-comment-sidebar"
              open={target !== null}
              target={target ?? undefined}
              threads={scenario === 'threads' || scenario === 'read-only' ? threads : []}
              readOnly={scenario === 'read-only'}
              loadError={scenario === 'load-error' ? '评论读取失败，请重新打开文档。' : undefined}
              onClose={() => {
                setTarget(null);
                (opener.current ?? toolbar.current)?.focus({ preventScroll: true });
              }}
              onJump={(id) => {
                setJump(`已定位 ${id}`);
              }}
              onIntent={handleIntent}
            />
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}
