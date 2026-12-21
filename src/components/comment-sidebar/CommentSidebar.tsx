import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithRef, KeyboardEvent, ReactNode } from 'react';

import { Button } from '../button';
import { Icon } from '../icon';
import '../text-field/text-field.css';

export interface CommentSidebarAssociation {
  readonly id: string;
  readonly text?: string | undefined;
}

export interface CommentSidebarThread {
  readonly id: string;
  readonly content: string;
  readonly author?: string | undefined;
  readonly associations?: readonly CommentSidebarAssociation[] | undefined;
  readonly replies?: readonly CommentSidebarThread[] | undefined;
}

export type CommentSidebarTarget =
  | { readonly focus: 'close' }
  | { readonly focus: 'composer'; readonly association?: CommentSidebarAssociation | undefined }
  | { readonly focus: 'thread'; readonly commentId?: string | undefined };

export type CommentSidebarSubmitIntent =
  | { readonly type: 'add'; readonly content: string; readonly associationId?: string | undefined }
  | { readonly type: 'reply'; readonly content: string; readonly parentId: string }
  | { readonly type: 'update'; readonly content: string; readonly commentId: string };

export interface CommentSidebarDeleteIntent {
  readonly type: 'delete';
  readonly commentId: string;
}
export type CommentSidebarIntent = CommentSidebarSubmitIntent | CommentSidebarDeleteIntent;

export interface CommentSidebarProps extends Pick<
  ComponentPropsWithRef<'aside'>,
  'className' | 'style' | 'ref'
> {
  readonly id: string;
  readonly open: boolean;
  readonly threads: readonly CommentSidebarThread[];
  /** Keep the same object until requesting focus again. */
  readonly target?: CommentSidebarTarget | undefined;
  readonly loadError?: string | undefined;
  readonly submitError?: string | undefined;
  readonly pending?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly onClose: () => void;
  readonly onJump?: ((associationId: string) => void) | undefined;
  /** Resolve once the host accepts the write. Reject to keep the draft or confirmation available. */
  readonly onIntent?: ((intent: CommentSidebarIntent) => void | Promise<void>) | undefined;
}

type Draft =
  | { type: 'add'; content: string; association: CommentSidebarAssociation | undefined }
  | { type: 'reply' | 'update'; content: string; commentId: string };

function countComments(threads: readonly CommentSidebarThread[]): number {
  return threads.reduce((count, thread) => count + 1 + countComments(thread.replies ?? []), 0);
}

function containsComment(thread: CommentSidebarThread, id: string): boolean {
  return thread.id === id || Boolean(thread.replies?.some((reply) => containsComment(reply, id)));
}

export function CommentSidebar({
  id,
  open,
  threads,
  target,
  loadError,
  submitError,
  pending,
  readOnly,
  onClose,
  onJump,
  onIntent,
  className,
  style,
  ref,
}: CommentSidebarProps) {
  const titleId = useId();
  const inputId = useId();
  const contextId = useId();
  const errorId = useId();
  const confirmPromptId = useId();
  const closeButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const matchingThread = useRef<HTMLElement>(null);
  const confirmCancel = useRef<HTMLButtonElement>(null);
  const confirmArticle = useRef<HTMLElement>(null);
  const writing = useRef(false);
  const composing = useRef(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();

  const canWrite = onIntent !== undefined && !readOnly;
  const busy = saving || pending === true;
  const association =
    draft?.type === 'add'
      ? draft.association
      : target?.focus === 'composer'
        ? target.association
        : undefined;
  const composerLabel =
    draft?.type === 'update' ? '编辑评论' : draft?.type === 'reply' ? '回复' : '新评论';

  useLayoutEffect(() => {
    if (!open) return;
    if (target?.focus === 'composer' && input.current) {
      input.current.focus({ preventScroll: true });
    } else if (target?.focus === 'thread' && matchingThread.current) {
      const article = matchingThread.current;
      article.focus({ preventScroll: true });
      article.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } else {
      closeButton.current?.focus({ preventScroll: true });
    }
  }, [open, target]);

  useLayoutEffect(() => {
    if (open && confirmId !== null) confirmCancel.current?.focus({ preventScroll: true });
  }, [open, confirmId]);

  const cancelDelete = () => {
    if (busy || writing.current) return;
    confirmArticle.current?.focus({ preventScroll: true });
    setConfirmId(null);
  };

  const close = () => {
    if (!writing.current) setConfirmId(null);
    onClose();
  };

  const handleEscape = (event: KeyboardEvent<HTMLElement>) => {
    if (!open || event.key !== 'Escape' || event.nativeEvent.isComposing || composing.current)
      return;
    event.preventDefault();
    event.stopPropagation();
    if (confirmId !== null) cancelDelete();
    else close();
  };

  const write = async (intent: CommentSidebarIntent, deletedThread?: CommentSidebarThread) => {
    if (!canWrite || writing.current || busy) return;
    writing.current = true;
    setSaving(true);
    setSaveError(undefined);
    try {
      await onIntent(intent);
      if (deletedThread) {
        setDraft((current) =>
          current && current.type !== 'add' && containsComment(deletedThread, current.commentId)
            ? null
            : current,
        );
        const button = closeButton.current;
        const active = button?.ownerDocument.activeElement;
        if (
          button &&
          (active === button.ownerDocument.body || confirmArticle.current?.contains(active ?? null))
        ) {
          button.focus({ preventScroll: true });
        }
        setConfirmId(null);
      } else {
        setDraft(null);
      }
    } catch (error) {
      setSaveError(
        error instanceof Error && error.message
          ? `评论保存失败：${error.message}`
          : '评论保存失败，请重试。',
      );
    } finally {
      writing.current = false;
      setSaving(false);
    }
  };

  const submit = () => {
    const content = draft?.content.trim();
    if (!draft || !content || composing.current) return;
    switch (draft.type) {
      case 'add':
        void write({ type: 'add', content, associationId: draft.association?.id });
        break;
      case 'reply':
        void write({ type: 'reply', content, parentId: draft.commentId });
        break;
      case 'update':
        void write({ type: 'update', content, commentId: draft.commentId });
        break;
    }
  };

  const beginEdit = (type: 'reply' | 'update', thread: CommentSidebarThread) => {
    setDraft({ type, content: type === 'update' ? thread.content : '', commentId: thread.id });
    setSaveError(undefined);
    input.current?.focus();
  };

  const renderComment = (thread: CommentSidebarThread): ReactNode => {
    const isConfirming = thread.id === confirmId;
    const isTarget = target?.focus === 'thread' && thread.id === target.commentId;
    const hasReplies = Boolean(thread.replies?.length);
    return (
      <li key={thread.id}>
        <article
          className="hn-comment-sidebar__entry"
          data-comment-id={thread.id}
          ref={isTarget ? matchingThread : undefined}
          tabIndex={-1}
        >
          {thread.author && <div className="hn-comment-sidebar__author">{thread.author}</div>}
          <p className="hn-comment-sidebar__content">{thread.content}</p>
          {onJump && Boolean(thread.associations?.length) && (
            <div className="hn-comment-sidebar__actions">
              {thread.associations?.map(({ id: associationId, text }) => (
                <Button
                  className="hn-comment-sidebar__association"
                  key={associationId}
                  onClick={() => {
                    onJump(associationId);
                  }}
                  size="small"
                  title={text}
                >
                  <Icon name="link" />
                  <span>{text?.trim() ? text : '跳转到高亮'}</span>
                </Button>
              ))}
            </div>
          )}
          {canWrite &&
            (isConfirming ? (
              <div
                aria-labelledby={confirmPromptId}
                className="hn-comment-sidebar__confirmation"
                role="group"
              >
                <p id={confirmPromptId}>
                  {hasReplies ? '删除这条评论及其回复？' : '删除这条评论？'}
                </p>
                <div className="hn-comment-sidebar__actions">
                  <Button ref={confirmCancel} size="small" disabled={busy} onClick={cancelDelete}>
                    取消
                  </Button>
                  <Button
                    size="small"
                    variant="danger"
                    disabled={busy}
                    onClick={() => void write({ type: 'delete', commentId: thread.id }, thread)}
                  >
                    确认删除
                  </Button>
                </div>
              </div>
            ) : (
              <div className="hn-comment-sidebar__actions">
                <Button
                  disabled={busy}
                  onClick={() => {
                    beginEdit('reply', thread);
                  }}
                  size="small"
                  ghost
                >
                  回复
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => {
                    beginEdit('update', thread);
                  }}
                  size="small"
                  ghost
                >
                  编辑
                </Button>
                <Button
                  disabled={busy}
                  onClick={(event) => {
                    confirmArticle.current = event.currentTarget.closest('article');
                    setConfirmId(thread.id);
                  }}
                  size="small"
                  variant="danger"
                  ghost
                >
                  删除
                </Button>
              </div>
            ))}
        </article>
        {hasReplies && (
          <ol className="hn-comment-sidebar__replies" role="list">
            {thread.replies?.map(renderComment)}
          </ol>
        )}
      </li>
    );
  };

  const error = saveError ?? submitError;
  return (
    <aside
      aria-hidden={!open}
      aria-labelledby={titleId}
      className={['hn-comment-sidebar', className].filter(Boolean).join(' ')}
      data-open={open}
      data-testid="comment-sidebar"
      id={id}
      inert={!open}
      onKeyDownCapture={handleEscape}
      ref={ref}
      style={style}
    >
      <header className="hn-comment-sidebar__header">
        <h2 id={titleId}>
          评论 <span className="hn-comment-sidebar__count">({countComments(threads)})</span>
        </h2>
        <Button
          ref={closeButton}
          aria-label="关闭评论"
          className="hn-comment-sidebar__close"
          onClick={close}
          variant="ghost"
        >
          <Icon name="close" />
        </Button>
      </header>

      <div className="hn-comment-sidebar__threads">
        {loadError && (
          <p className="hn-comment-sidebar__error" role="alert">
            {loadError}
          </p>
        )}
        {threads.length > 0 ? (
          <ol role="list">{threads.map(renderComment)}</ol>
        ) : (
          !loadError && (
            <div className="hn-comment-sidebar__empty">
              <Icon name="comment" />
              <p>暂无评论</p>
            </div>
          )
        )}
      </div>

      <div className="hn-comment-sidebar__status" role="status">
        {busy && '保存中…'}
      </div>
      {error && (
        <p className="hn-comment-sidebar__error" id={errorId} role="alert">
          {error}
        </p>
      )}
      {canWrite && (
        <form
          className="hn-comment-sidebar__composer"
          aria-busy={busy}
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label className="hn-text-field__label" htmlFor={inputId}>
            {composerLabel}
          </label>
          {(!draft || draft.type === 'add') && association && (
            <span className="hn-comment-sidebar__context" id={contextId} title={association.text}>
              <Icon name="link" />
              <span>{association.text?.trim() ? association.text : '已绑定高亮'}</span>
            </span>
          )}
          <textarea
            aria-describedby={
              [
                (!draft || draft.type === 'add') && association ? contextId : undefined,
                error ? errorId : undefined,
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
            className="hn-text-field__control"
            id={inputId}
            ref={input}
            value={draft?.content ?? ''}
            rows={3}
            readOnly={busy}
            onCompositionEnd={() => {
              composing.current = false;
            }}
            onCompositionStart={() => {
              composing.current = true;
            }}
            onBlur={() => {
              composing.current = false;
            }}
            onChange={(event) => {
              const content = event.currentTarget.value;
              setDraft(draft ? { ...draft, content } : { type: 'add', content, association });
            }}
          />
          <div className="hn-comment-sidebar__actions">
            {draft && (draft.type !== 'add' || saveError) && (
              <Button
                disabled={busy}
                onClick={() => {
                  setDraft(null);
                  setSaveError(undefined);
                  input.current?.focus();
                }}
                size="small"
              >
                取消
              </Button>
            )}
            <Button
              disabled={busy || !draft?.content.trim()}
              size="small"
              type="submit"
              variant="primary"
            >
              {draft?.type === 'update' ? '保存' : '发送'}
            </Button>
          </div>
        </form>
      )}
    </aside>
  );
}
