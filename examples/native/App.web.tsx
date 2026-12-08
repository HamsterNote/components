import { useState } from 'react';
import { ICON_NAMES } from '@hamster-note/components';
import { Badge } from '@hamster-note/components/badge';
import { Button } from '@hamster-note/components/button';
import { Confirm } from '@hamster-note/components/confirm';
import { Dialog } from '@hamster-note/components/dialog';
import { Drawer } from '@hamster-note/components/drawer';
import { Icon } from '@hamster-note/components/icon';
import { Kbd } from '@hamster-note/components/kbd';
import { Layout } from '@hamster-note/components/layout';
import { Loading } from '@hamster-note/components/loading';
import { Menu, MenuItem, MenuSubmenu } from '@hamster-note/components/menu';
import { NoteCard } from '@hamster-note/components/note-card';
import { Popover } from '@hamster-note/components/popover';
import { TextField } from '@hamster-note/components/text-field';
import { ThemeProvider } from '@hamster-note/components/theme';
import { TitleBar } from '@hamster-note/components/title-bar';
import '@hamster-note/components/styles.css';
import data from '../../fixtures/cross-platform.json';

export default function App() {
  const [count, setCount] = useState(0);
  const [disabled, setDisabled] = useState(false);
  const [value, setValue] = useState(data.initialText);
  const [overlay, setOverlay] = useState<'menu' | 'popover' | 'dialog' | 'drawer' | 'confirm'>();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState(0);
  const close = () => setOverlay(undefined);
  return (
    <ThemeProvider mode="dark">
      <main
        style={{
          padding: 24,
          color: 'var(--hn-color-text)',
          background: 'var(--hn-color-surface)',
        }}
      >
        <h1>Expo Web 组件验收</h1>
        <TitleBar
          leadingIcon="file"
          leftActions={[{ id: 'back', icon: 'arrow-left', label: '返回' }]}
          menu={{
            children: <MenuItem onClick={() => setSelected((n) => n + 1)}>复制链接</MenuItem>,
            icon: 'more',
            label: '更多操作',
          }}
          rightActions={[{ id: 'share', icon: 'share', label: '分享' }]}
          subtitle="跨端示例"
          title="原生标题栏"
        />
        <Button disabled={disabled} onClick={() => setCount((n) => n + 1)}>
          B01 激活
        </Button>
        <Button onClick={() => setDisabled(!disabled)}>切换禁用</Button>
        <output>B01 count={count}</output>
        <TextField
          label={data.label}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <section aria-label="图标">
          {ICON_NAMES.map((name) => (
            <Icon key={name} name={name} label={name} />
          ))}
        </section>
        <section aria-label="主题">
          <ThemeProvider mode="light" accent="teal">
            <Badge tone="accent">局部主题</Badge>
          </ThemeProvider>
          <Kbd keys={['Ctrl', 'Shift', 'P']} />
          <Loading text="正在加载" />
          <NoteCard title="示例笔记" excerpt="摘要" meta="元信息" />
        </section>
        <button
          type="button"
          className="hn-button hn-button--secondary"
          ref={setAnchor}
          onClick={() => setOverlay(overlay === 'menu' ? undefined : 'menu')}
        >
          P01 打开菜单
        </button>
        {overlay === 'menu' && (
          <Menu anchor={anchor}>
            <MenuItem disabled>禁用项</MenuItem>
            <MenuSubmenu label="子菜单">
              <MenuItem
                onClick={() => {
                  setSelected((n) => n + 1);
                  close();
                  requestAnimationFrame(() => anchor?.focus());
                }}
              >
                子级叶子
              </MenuItem>
            </MenuSubmenu>
          </Menu>
        )}
        <output>P02 selected={selected}</output>
        <Button onClick={() => setOverlay(overlay === 'popover' ? undefined : 'popover')}>
          切换弹层
        </Button>
        {overlay === 'popover' && <Popover>弹层内容</Popover>}
        <Button onClick={() => setOverlay('dialog')}>打开对话框</Button>
        <Button onClick={() => setOverlay('drawer')}>打开抽屉</Button>
        <Button onClick={() => setOverlay('confirm')}>打开确认</Button>
        <Dialog title="对话框" open={overlay === 'dialog'} showCloseButton onClose={close}>
          对话框内容
        </Dialog>
        <Drawer title="抽屉" open={overlay === 'drawer'} showCloseButton onClose={close}>
          抽屉内容
        </Drawer>
        <Confirm title="确认操作" open={overlay === 'confirm'} onConfirm={close} onCancel={close} />
      </main>
      <Layout content={<p>布局内容</p>} style={{ height: 64, paddingInline: 24 }} />
    </ThemeProvider>
  );
}
