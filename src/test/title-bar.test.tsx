import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MenuItem, MenuSubmenu, TitleBar, ThemeProvider } from '../index';

describe('TitleBar', () => {
  it('Given 三个自定义槽位, When 渲染, Then 任意节点按顺序出现且覆盖旧动作 API', () => {
    render(
      <TitleBar
        center={<span data-testid="custom-center">自定义标题</span>}
        left={<button aria-label="返回">返回</button>}
        leftActions={[{ id: 'legacy-left', label: '旧左侧' }]}
        menu={{ children: <MenuItem>旧菜单项</MenuItem>, label: '旧菜单' }}
        right={
          <>
            <button aria-label="分享">分享</button>
            <button aria-label="保存">保存</button>
          </>
        }
        rightActions={[{ id: 'legacy-right', label: '旧右侧' }]}
        title="旧标题"
      />,
    );

    expect(screen.getByTestId('custom-center')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '返回' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '分享' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '保存' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '旧左侧' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '旧右侧' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '旧菜单' })).not.toBeInTheDocument();
  });

  it('Given 标题栏槽位, When 渲染, Then 标题、副标题、图标和多组动作均可用', () => {
    render(
      <TitleBar
        leadingIcon="file"
        leftActions={[
          { id: 'back', icon: 'arrow-left', label: '返回' },
          { id: 'open', label: '打开', text: '打开' },
        ]}
        rightActions={[{ id: 'save', icon: 'save', label: '保存' }]}
        subtitle="副标题"
        title="主标题"
      />,
    );

    expect(screen.getByRole('heading', { name: '主标题' })).toBeInTheDocument();
    expect(screen.getByText('副标题')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '返回' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '打开' })).toHaveTextContent('打开');
    expect(screen.getByRole('button', { name: '保存' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '返回' })).toHaveAttribute('aria-label', '返回');
  });

  it('Given 非受控菜单, When 展开并选择菜单项, Then 触发回调并自动关闭', () => {
    const onSelect = vi.fn();
    render(
      <TitleBar
        menu={{
          children: (
            <>
              <MenuItem onClick={onSelect}>复制</MenuItem>
              <MenuSubmenu label="更多">
                <MenuItem>链接</MenuItem>
              </MenuSubmenu>
            </>
          ),
          label: '更多操作',
        }}
        title="主标题"
      />,
    );

    const trigger = screen.getByRole('button', { name: '更多操作' });
    fireEvent.click(trigger);
    const menu = screen.getByRole('menu', { name: '更多操作' });
    expect(menu).toBeVisible();

    fireEvent.click(screen.getByRole('menuitem', { name: '复制' }));

    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu', { name: '更多操作' })).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('Given 菜单已展开, When Escape 或外部点击, Then 菜单关闭并恢复触发器焦点', () => {
    render(
      <TitleBar menu={{ children: <MenuItem>复制</MenuItem>, label: '更多操作' }} title="主标题" />,
    );

    const trigger = screen.getByRole('button', { name: '更多操作' });
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: '更多操作' })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);
    expect(screen.getByRole('menu', { name: '更多操作' })).toBeVisible();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu', { name: '更多操作' })).not.toBeInTheDocument();
  });

  it('Given 受控菜单和主题作用域, When 外部请求开合, Then 保持状态与主题属性同步', () => {
    const onMenuOpenChange = vi.fn();
    const { rerender } = render(
      <ThemeProvider accent="teal" mode="light">
        <TitleBar
          menu={{ children: <MenuItem>复制</MenuItem>, label: '更多操作' }}
          menuOpen={false}
          onMenuOpenChange={onMenuOpenChange}
          title="主标题"
        />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: '更多操作' }));
    expect(onMenuOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('menu', { name: '更多操作' })).not.toBeInTheDocument();

    rerender(
      <ThemeProvider accent="teal" mode="light">
        <TitleBar
          menu={{ children: <MenuItem>复制</MenuItem>, label: '更多操作' }}
          menuOpen
          onMenuOpenChange={onMenuOpenChange}
          title="主标题"
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole('menu', { name: '更多操作' })).toBeVisible();
    expect(screen.getByRole('menu', { name: '更多操作' }).closest('.hn-theme')).toHaveAttribute(
      'data-mode',
      'light',
    );
  });

  it.each([false, true])('隐藏菜单不拦截全局事件（首帧显示菜单 %s）', (startWithMenu) => {
    const onMenuOpenChange = vi.fn();
    const props = {
      title: '主标题',
      menu: { children: <MenuItem>复制</MenuItem>, label: '更多操作' },
      menuOpen: true,
      onMenuOpenChange,
    };
    const right = <button type="button">自定义操作</button>;
    const { rerender } = render(<TitleBar {...props} right={startWithMenu ? undefined : right} />);

    if (startWithMenu) {
      expect(screen.getByRole('menu', { name: '更多操作' })).toBeVisible();
      fireEvent.pointerDown(document.body);
      expect(onMenuOpenChange).toHaveBeenCalledWith(false);
      onMenuOpenChange.mockClear();
      rerender(<TitleBar {...props} right={right} />);
    }

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    fireEvent(screen.getByRole('button', { name: '自定义操作' }), escape);
    expect(escape.defaultPrevented).toBe(false);
    fireEvent.pointerDown(document.body);
    expect(onMenuOpenChange).not.toHaveBeenCalled();
  });
});
