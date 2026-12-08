import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Badge, type BadgeTone } from '@hamster-note/components/badge';
import { Button } from '@hamster-note/components/button';
import { Confirm, ConfirmProvider, useConfirm } from '@hamster-note/components/confirm';
import { Dialog } from '@hamster-note/components/dialog';
import { Drawer, type DrawerPlacement } from '@hamster-note/components/drawer';
import { Kbd } from '@hamster-note/components/kbd';
import { Layout } from '@hamster-note/components/layout';
import { Loading, LoadingProvider, useLoading } from '@hamster-note/components/loading';
import { NoteCard } from '@hamster-note/components/note-card';
import { MenuItem, MenuSubmenu } from '@hamster-note/components/menu';
import { TitleBar } from '@hamster-note/components/title-bar';
import { useTheme } from '@hamster-note/components/theme';

const tones: BadgeTone[] = ['neutral', 'accent', 'success', 'warning', 'danger'];
const placements: DrawerPlacement[] = ['top', 'right', 'bottom', 'left'];

function Examples() {
  const [selected, setSelected] = useState(0);
  const [result, setResult] = useState<boolean>();
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState<DrawerPlacement>();
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const trigger = useRef<View>(null);
  const confirmTrigger = useRef<View>(null);
  const confirm = useConfirm();
  const showLoading = useLoading();
  const { colors } = useTheme();
  return (
    <View style={{ paddingTop: 36, gap: 12 }}>
      <TitleBar
        leadingIcon="file"
        leftActions={[{ id: 'back', icon: 'arrow-left', label: '返回' }]}
        menu={{
          children: (
            <>
              <MenuItem onPress={() => setSelected((count) => count + 1)}>复制链接</MenuItem>
              <MenuSubmenu label="更多">
                <MenuItem onPress={() => setSelected((count) => count + 1)}>归档</MenuItem>
              </MenuSubmenu>
            </>
          ),
          icon: 'more',
          label: '更多操作',
        }}
        rightActions={[{ id: 'share', icon: 'share', label: '分享' }]}
        subtitle="跨端示例"
        title="原生标题栏"
      />
      <Text accessibilityRole="header" style={{ color: colors.text }}>
        原生组件验收
      </Text>
      <Layout
        content={<Text style={{ color: colors.text }}>布局内容</Text>}
        style={{ flex: 0, height: 40 }}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {tones.map((tone) => (
          <Badge key={tone} tone={tone}>
            {tone}
          </Badge>
        ))}
      </View>
      <Kbd keys={['Ctrl', 'Shift', 'P']} />
      <NoteCard title="静态笔记" excerpt="摘要" meta="元信息" />
      <NoteCard
        title="可选笔记"
        excerpt="摘要"
        meta="元信息"
        selected={selected > 0}
        onPress={() => setSelected((count) => count + 1)}
      />
      <Text style={{ color: colors.text }}>选中次数 {selected}</Text>
      <Loading text="行内加载" />
      <Button
        onPress={() => {
          const release = showLoading({ text: '宿主加载遮罩' });
          setTimeout(() => {
            release();
            release();
          }, 1500);
        }}
      >
        显示加载遮罩
      </Button>
      <Button ref={trigger} onPress={() => setDialog(true)}>
        打开原生对话框
      </Button>
      <Dialog
        title="原生对话框"
        open={dialog}
        onClose={() => setDialog(false)}
        triggerRef={trigger}
        closeOnBackdrop={false}
      >
        <Text style={{ color: colors.text }}>通过关闭按钮或系统动作关闭。</Text>
      </Dialog>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {placements.map((placement) => (
          <Button key={placement} onPress={() => setDrawer(placement)}>
            {placement}
          </Button>
        ))}
      </View>
      <Drawer
        title={`原生抽屉 ${drawer ?? ''}`}
        open={drawer !== undefined}
        placement={drawer}
        onClose={() => setDrawer(undefined)}
      >
        <Text style={{ color: colors.text }}>抽屉内容</Text>
      </Drawer>
      <Button
        ref={confirmTrigger}
        onPress={() => {
          void confirm({ title: '宿主确认', triggerRef: confirmTrigger }).then(setResult);
        }}
      >
        打开宿主确认
      </Button>
      <Button onPress={() => setConfirmOpen(true)}>打开受控确认</Button>
      <Confirm
        title="受控确认"
        open={confirmOpen}
        loading={busy}
        onCancel={() => {
          setResult(false);
          setConfirmOpen(false);
        }}
        onConfirm={() => {
          setBusy(true);
          setTimeout(() => {
            setResult(true);
            setConfirmOpen(false);
            setBusy(false);
          }, 1500);
        }}
      />
      {result !== undefined && (
        <Text style={{ color: colors.text }}>确认结果 {String(result)}</Text>
      )}
    </View>
  );
}

export function FoundationExamples() {
  return (
    <ConfirmProvider>
      <LoadingProvider>
        <Examples />
      </LoadingProvider>
    </ConfirmProvider>
  );
}
