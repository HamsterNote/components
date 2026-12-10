import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { runInThisContext } from 'node:vm';
import { afterEach, test } from 'node:test';

// Repository dev tools only. Render the actual native sources with real React hooks;
// RN hosts/events and RAF are controlled, not an iOS/Android accessibility verdict.
const tooling = createRequire(new URL('../../package.json', import.meta.url));
const React = tooling('react');
const { JSDOM } = tooling('jsdom');
const ts = tooling('typescript');
const dom = new JSDOM('<body></body>');
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = tooling('react-dom/client');
let dispose;
afterEach(() => {
  dispose?.();
  dispose = undefined;
});

function harness(platform = 'android') {
  const frames = new Map();
  const focus = [];
  const inputFocus = [];
  let nextFrame = 0;
  let modal;
  let layout;
  const presses = new Map();
  const hosts = new Map();
  const nativeHosts = new Map();
  const previousRaf = globalThis.requestAnimationFrame;
  const previousCancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = (callback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  };
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);

  const Host = React.forwardRef(function NativeHost(props, ref) {
    const element = React.useRef(null);
    React.useImperativeHandle(ref, () => ({ handle: 100, setNativeProps() {} }), []);
    if (props.onLayout) layout = props.onLayout;
    React.useLayoutEffect(() => {
      if (!props.testID) return;
      hosts.set(props.testID, props);
      return () => {
        hosts.delete(props.testID);
      };
    }, [props]);
    React.useLayoutEffect(() => {
      const node = element.current;
      nativeHosts.set(node, props);
      return () => {
        nativeHosts.delete(node);
      };
    }, [props]);
    return React.createElement(
      'span',
      { 'data-native-host': props.nativeType ?? 'View', ref: element },
      props.children,
    );
  });
  const nativeHost = (nativeType) => (props) => React.createElement(Host, { ...props, nativeType });
  const native = {
    AccessibilityInfo: {
      setAccessibilityFocus: (handle) => focus.push(handle),
      announceForAccessibility() {},
    },
    findNodeHandle: (node) => {
      assert.notEqual(platform, 'web', 'findNodeHandle is unsupported on web');
      return node?.handle ?? null;
    },
    Keyboard: {
      ...(platform === 'web' ? {} : { metrics: () => null }),
      addListener: () => ({ remove() {} }),
    },
    Platform: { OS: platform },
    StatusBar: { currentHeight: 0 },
    Modal: function MockModal(props) {
      modal = props;
      // RN Web with animationType=none emits onShow in a child passive effect.
      React.useEffect(() => {
        if (platform === 'web' && props.visible) props.onShow();
      }, [props.visible]);
      return props.visible ? props.children : null;
    },
    ActivityIndicator: Host,
    Pressable: React.forwardRef(function NativePressable(props, ref) {
      const label =
        props.accessibilityLabel ??
        React.Children.toArray(props.children)
          .map((child) => (React.isValidElement(child) ? child.props.children : child))
          .filter((child) => typeof child === 'string')
          .join('');
      React.useLayoutEffect(() => {
        if (!label || !props.onPress) return;
        presses.set(label, props);
        return () => {
          presses.delete(label);
        };
      }, [label, props]);
      return React.createElement(Host, { ...props, ref });
    }),
    SafeAreaView: nativeHost('SafeAreaView'),
    ScrollView: nativeHost('ScrollView'),
    Text: nativeHost('Text'),
    TextInput: Host,
    View: Host,
    StyleSheet: { absoluteFill: {}, create: (styles) => styles },
    useWindowDimensions: () => ({ width: 400, height: 800 }),
  };
  const cache = new Map();
  function load(name) {
    if (cache.has(name)) return cache.get(name);
    const url = new URL(`../${name}`, import.meta.url);
    const output = ts.transpileModule(readFileSync(url, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText;
    const module = { exports: {} };
    const require = (specifier) => {
      if (specifier === 'react' || specifier === 'react/jsx-runtime') return tooling(specifier);
      if (specifier === 'react-native') return native;
      if (specifier === './svg-elements')
        return Object.fromEntries(
          ['Svg', 'Path', 'Rect', 'Circle', 'Ellipse', 'Line', 'Polyline'].map((name) => [
            name,
            Host,
          ]),
        );
      if (specifier === './focus') return load('focus.ts');
      if (specifier === './position') return load('position.ts');
      if (specifier === './modal-lifecycle') return load('modal-lifecycle.ts');
      if (specifier.startsWith('../src/shared/')) return load(specifier + '.ts');
      if (specifier.startsWith('./')) return load(specifier.slice(2) + '.tsx');
      throw new Error(`Unexpected import ${specifier}`);
    };
    runInThisContext(`(function(require, module, exports) {${output}\n})`, {
      filename: fileURLToPath(url),
    })(require, module, module.exports);
    cache.set(name, module.exports);
    return module.exports;
  }
  const { Popover } = load('popover.tsx');
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const target = (handle) => ({
    current: { handle, focus: () => inputFocus.push(handle) },
  });
  const trigger = target(1);
  const first = target(2);
  let props = {
    open: true,
    onClose() {},
    accessibilityLabel: '菜单',
    triggerRef: trigger,
    initialFocusRef: first,
    fallbackFocusRef: target(3),
  };
  const render = (updates = {}) => {
    props = { ...props, ...updates };
    React.act(() => root.render(React.createElement(Popover, props, 'content')));
  };
  const flush = () =>
    React.act(() => {
      const callbacks = [...frames.values()];
      frames.clear();
      callbacks.forEach((callback) => callback(0));
    });
  const relayout = () =>
    React.act(() => {
      layout({ nativeEvent: { layout: { width: 320, height: 120 } } });
    });
  const show = () => {
    React.act(() => modal.onShow());
    relayout();
  };
  let unmounted = false;
  const unmount = () => {
    if (!unmounted) React.act(() => root.unmount());
    unmounted = true;
  };
  dispose = () => {
    unmount();
    container.remove();
    globalThis.requestAnimationFrame = previousRaf;
    globalThis.cancelAnimationFrame = previousCancel;
  };
  render();
  return {
    render,
    show,
    relayout,
    flush,
    target,
    trigger,
    focus,
    inputFocus,
    frames,
    dismiss: () => React.act(() => modal.onDismiss()),
    unmount,
    load,
    hosts,
    container,
    nativeHosts,
    modal: () => modal,
    renderElement: (element) => React.act(() => root.render(element)),
    requestClose: () => React.act(() => modal.onRequestClose()),
    press: (label, times = 1) => {
      const props = presses.get(label);
      assert.ok(props, label);
      React.act(() => {
        for (let index = 0; index < times; index++) props.onPress();
      });
    },
  };
}

test('open fallback ref replacement preserves onShow/layout readiness for submenu entry', () => {
  const h = harness();
  h.show();
  h.flush();
  assert.deepEqual(h.focus, [2]);
  h.render({ fallbackFocusRef: h.target(4) });
  assert.equal(h.frames.size, 0, 'a ref update alone must not trigger focus');
  h.render({ focusKey: 'child menu', initialFocusRef: h.target(5) });
  h.relayout(); // Modal stays visible: deliberately do not send onShow again.
  h.flush();
  assert.deepEqual(h.focus, [2, 5]);
});

test('fallback ref replacement between close and RAF preserves mounted trigger restore', () => {
  const h = harness();
  h.show();
  h.flush();
  h.render({ open: false });
  assert.equal(h.frames.size, 1);
  h.render({ fallbackFocusRef: h.target(4) });
  assert.equal(h.frames.size, 1, 'pending restore must not be cancelled by a ref update');
  h.flush();
  assert.deepEqual(h.focus, [2, 1]);
  assert.deepEqual(h.inputFocus, [2, 1]);
});

test('queued entry reads the latest initial focus ref without rescheduling', () => {
  const h = harness();
  h.show();
  const pending = h.frames.size;
  assert.equal(pending, 1);
  h.render({ initialFocusRef: h.target(5) });
  assert.equal(h.frames.size, pending);
  h.flush();
  assert.deepEqual(h.focus, [5]);
});

test('queued restore reads a replacement trigger and otherwise the latest mounted fallback', () => {
  const h = harness();
  h.show();
  h.flush();
  h.render({ open: false });
  const replacement = h.target(6);
  h.render({ triggerRef: replacement });
  h.flush();
  assert.deepEqual(h.focus, [2, 6]);
  h.render({ open: true });
  h.show();
  h.flush();
  h.render({ open: false });
  replacement.current = null;
  h.render({ fallbackFocusRef: h.target(7) });
  h.flush();
  assert.deepEqual(h.focus, [2, 6, 2, 7]);
});

test('iOS dismiss schedules restore using the latest refs at RAF execution', () => {
  const h = harness('ios');
  h.show();
  h.flush();
  h.render({ open: false });
  assert.equal(h.frames.size, 0, 'iOS waits for onDismiss');
  h.dismiss();
  h.trigger.current = null;
  h.render({ fallbackFocusRef: h.target(8) });
  h.flush();
  assert.deepEqual(h.focus, [2, 8]);
});

test('open transitions and unmount still cancel stale focus frames', () => {
  const h = harness();
  h.show();
  h.flush();
  h.render({ open: false });
  assert.equal(h.frames.size, 1);
  h.render({ open: true });
  assert.equal(h.frames.size, 0);
  h.show();
  assert.equal(h.frames.size, 1);
  h.unmount();
  assert.equal(h.frames.size, 0);
  h.flush();
  assert.deepEqual(h.focus, [2]);
});

test('web without Keyboard.metrics focuses component refs without native handles', () => {
  const h = harness('web');
  h.relayout(); // onShow has already fired from the Modal's passive effect.
  h.flush();
  h.render({ open: false });
  h.flush();
  assert.deepEqual(h.inputFocus, [2, 1]);
  assert.deepEqual(h.focus, [], 'web does not use native accessibility focus handles');
});

test('invalid native anchor bounds use the same centered position as a missing anchor', () => {
  const { placePanel } = harness().load('position.ts');
  const panel = { width: 160, height: 100 };
  const bounds = { x: 10, y: 20, width: 360, height: 740 };
  const centered = { left: 110, top: 340 };
  assert.deepEqual(placePanel(null, panel, bounds, 'bottom', 8), centered);
  assert.deepEqual(
    placePanel({ x: NaN, y: 40, width: 20, height: 20 }, panel, bounds, 'bottom', 8),
    centered,
  );
  assert.deepEqual(
    placePanel({ x: 0, y: 0, width: 0, height: 0 }, panel, bounds, 'bottom', 8),
    centered,
  );
});

test('menu rejects disabled actions, returns one layer and settles a leaf once', () => {
  const h = harness();
  const { Menu, MenuItem, MenuSubmenu } = h.load('menu.tsx');
  const el = React.createElement;
  let selected = 0;
  let closed = 0;
  h.renderElement(
    el(
      Menu,
      { open: true, onClose: () => closed++, accessibilityLabel: '菜单' },
      el(MenuItem, { disabled: true, onPress: () => (selected += 100) }, '禁用'),
      el(MenuSubmenu, { label: '子菜单' }, el(MenuItem, { onPress: () => selected++ }, '叶子')),
    ),
  );
  h.press('禁用');
  h.press('子菜单');
  h.requestClose();
  assert.equal(closed, 0);
  h.press('子菜单');
  h.press('叶子', 2);
  h.requestClose();
  assert.equal(selected, 1);
  assert.equal(closed, 1);
});

test('controlled confirm blocks loading, then settles the choice once', () => {
  const h = harness();
  const { Confirm } = h.load('confirm.tsx');
  const results = [];
  const props = {
    open: true,
    title: '确认',
    onConfirm: () => results.push(true),
    onCancel: () => results.push(false),
  };
  h.renderElement(React.createElement(Confirm, { ...props, loading: true }));
  h.press('处理中…', 2);
  h.press('关闭');
  h.requestClose();
  assert.deepEqual(results, []);
  h.renderElement(React.createElement(Confirm, props));
  h.press('确认', 2);
  h.press('取消');
  assert.deepEqual(results, [true]);
  h.renderElement(React.createElement(Confirm, { ...props, open: false }));
  h.renderElement(React.createElement(Confirm, props));
  h.requestClose();
  h.requestClose();
  assert.deepEqual(results, [true, false]);
});

test('confirm provider resolves superseded and unmounted requests', async () => {
  const h = harness();
  const { ConfirmProvider, useConfirm } = h.load('confirm.tsx');
  let confirm;
  function Child() {
    confirm = useConfirm();
    return null;
  }
  h.renderElement(React.createElement(ConfirmProvider, null, React.createElement(Child)));
  let first;
  let second;
  React.act(() => {
    first = confirm({ title: '第一条' });
    second = confirm({ title: '第二条' });
  });
  assert.equal(await first, false);
  h.press('取消');
  assert.equal(await second, false);
  let third;
  React.act(() => {
    third = confirm({ title: '第三条' });
  });
  h.unmount();
  assert.equal(await third, false);
});

test('loading provider keeps active requests and allows repeated release', () => {
  const h = harness();
  const { LoadingProvider, useLoading } = h.load('loading.tsx');
  let show;
  function Child() {
    show = useLoading();
    return null;
  }
  h.renderElement(React.createElement(LoadingProvider, null, React.createElement(Child)));
  let first;
  let second;
  React.act(() => {
    first = show();
    second = show({ text: '最新加载' });
  });
  React.act(() => {
    first();
    first();
  });
  assert.match(document.body.textContent, /最新加载/);
  React.act(() => {
    second();
    second();
  });
  assert.doesNotMatch(document.body.textContent, /最新加载/);
  React.act(() => {
    first = show({ text: '卸载加载' });
  });
  h.unmount();
  first();
  assert.doesNotMatch(document.body.textContent, /卸载加载/);
});

test('native button, icons, text field and nested theme expose native props and tokens', () => {
  const h = harness();
  const { Button } = h.load('button.tsx');
  const { Icon, ICON_NAMES } = h.load('icon.tsx');
  const { TextField } = h.load('text-field.tsx');
  const { ThemeProvider } = h.load('theme.tsx');
  const el = React.createElement;
  let count = 0;
  let value;
  h.renderElement(
    el(
      ThemeProvider,
      { mode: 'light', accent: 'blue' },
      el(Button, { onPress: () => count++ }, '启用'),
      el(Button, { onPress: () => count++, disabled: true }, '禁用'),
      el(TextField, {
        testID: 'input',
        label: '输入',
        value: '中文',
        error: '错误',
        hint: '提示',
        disabled: true,
        onChangeText: (text) => {
          value = text;
        },
      }),
      el(
        ThemeProvider,
        { mode: 'dark', accent: 'teal' },
        el(Button, { testID: 'inner', variant: 'primary' }, '内层'),
      ),
      el(Button, { testID: 'outer', variant: 'primary' }, '外层'),
      ...ICON_NAMES.map((name) =>
        el(Icon, { key: name, name, label: name, testID: name, size: 16, color: '#fff' }),
      ),
      el(Icon, { name: 'pen', testID: 'decorative' }),
    ),
  );
  h.press('启用');
  h.press('禁用');
  assert.equal(count, 1);
  const input = h.hosts.get('input');
  assert.equal(input.value, '中文');
  assert.equal(input.accessibilityHint, '错误');
  assert.equal(input.editable, false);
  input.onChangeText('新的输入');
  assert.equal(value, '新的输入');
  assert.equal(h.hosts.get('inner').style({ pressed: false })[0].backgroundColor, '#2dd4bf');
  assert.equal(h.hosts.get('outer').style({ pressed: false })[0].backgroundColor, '#60a5fa');
  for (const name of ICON_NAMES) {
    const svg = h.hosts.get(name);
    assert.equal(svg.accessibilityLabel, name);
    assert.equal(svg.width, 16);
    assert.equal(svg.stroke, '#fff');
    assert.ok(svg.children.length > 0);
  }
  assert.equal(h.hosts.get('decorative').accessible, false);
});

test('badges, key sequences and note cards expose distinct states and activation', () => {
  const h = harness();
  const { Badge } = h.load('badge.tsx');
  const { Kbd } = h.load('kbd.tsx');
  const { NoteCard } = h.load('note-card.tsx');
  const tones = ['neutral', 'accent', 'success', 'warning', 'danger'];
  const el = React.createElement;
  const card = { title: '标题', excerpt: '摘要', meta: '元信息' };
  let pressed = 0;
  h.renderElement(
    el(
      React.Fragment,
      null,
      ...tones.map((tone) => el(Badge, { key: tone, tone, testID: tone }, tone)),
      el(Kbd, { testID: 'sequence', keys: ['Ctrl', 'Shift', 'P'] }),
      el(NoteCard, { ...card, testID: 'static' }),
      el(NoteCard, { ...card, testID: 'active', selected: true, onPress: () => pressed++ }),
    ),
  );
  assert.equal(new Set(tones.map((tone) => h.hosts.get(tone).style[0].color)).size, 5);
  assert.equal(h.hosts.get('sequence').accessibilityLabel, 'Ctrl + Shift + P');
  assert.equal(h.hosts.get('sequence').onPress, undefined);
  assert.equal(h.hosts.get('static').onPress, undefined);
  const active = h.hosts.get('active');
  assert.equal(active.accessibilityState.selected, true);
  active.onPress();
  assert.equal(pressed, 1);
});

test('title bar wraps strings and numbers in each native slot, including arrays and fragments', () => {
  const h = harness();
  const { TitleBar } = h.load('title-bar.tsx');
  for (const values of [
    ['返回', '笔记', '保存'],
    [
      ['返回', [1]],
      ['笔记', React.createElement(React.Fragment, { key: 'fragment' }, 2)],
      ['保存', 3],
    ],
  ]) {
    h.renderElement(
      React.createElement(TitleBar, {
        title: '旧标题',
        left: values[0],
        center: values[1],
        right: values[2],
      }),
    );
    const texts = [...h.container.querySelectorAll('[data-native-host="Text"]')];
    assert.deepEqual(
      texts.map((node) => node.textContent),
      values[0] === '返回' ? ['返回', '笔记', '保存'] : ['返回', '1', '笔记', '2', '保存', '3'],
    );
    const walker = document.createTreeWalker(h.container, window.NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      assert.equal(node.parentElement.dataset.nativeHost, 'Text', node.textContent);
    }
  }
});

test('native title bar uses a centered container with left and right overlay layers', () => {
  const h = harness();
  const { TitleBar } = h.load('title-bar.tsx');
  h.renderElement(
    React.createElement(TitleBar, {
      center: '中心标题',
      left: React.createElement('span', null, '左侧'),
      right: React.createElement('span', null, '右侧'),
      title: '旧标题',
    }),
  );

  const viewHosts = [...h.nativeHosts.values()];
  const root = viewHosts.find(
    (host) => Array.isArray(host.style) && host.style[0]?.position === 'relative',
  );
  assert.ok(root);
  assert.equal(root.style[0].position, 'relative');

  const overlays = viewHosts.filter((host) => host.style?.position === 'absolute');
  assert.equal(overlays.length, 3);
  const center = overlays.find((host) => host.pointerEvents === 'box-none');
  assert.ok(center);
  assert.deepEqual(
    {
      left: center.style.left,
      right: center.style.right,
      top: center.style.top,
      bottom: center.style.bottom,
    },
    { left: 0, right: 0, top: 0, bottom: 0 },
  );
  assert.equal(overlays.filter((host) => host.style.left === 0).length, 2);
  assert.equal(overlays.filter((host) => host.style.right === 0).length, 2);
});

test('layout overlays are measured once per edge and pad the native scroll content', () => {
  const h = harness();
  const { Layout } = h.load('layout.tsx');
  const props = {
    header: React.createElement('span', null, '顶部'),
    content: React.createElement('span', null, '正文'),
    footer: React.createElement('span', null, '底部'),
    insets: { top: 17, bottom: 23, left: 5, right: 7 },
  };
  const scrollProps = () => {
    const scrollView = h.container.querySelector('[data-native-host="ScrollView"]');
    assert.ok(scrollView);
    return h.nativeHosts.get(scrollView);
  };
  h.renderElement(React.createElement(Layout, props));
  const overlays = [...h.nativeHosts.values()].filter((host) => host.pointerEvents === 'box-none');
  assert.equal(overlays.length, 2);
  assert.deepEqual(
    overlays.map((host) => Object.assign({}, ...host.style)),
    [
      {
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 1,
        top: 0,
        paddingTop: 17,
        paddingLeft: 5,
        paddingRight: 7,
      },
      {
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 1,
        bottom: 0,
        paddingBottom: 23,
        paddingLeft: 5,
        paddingRight: 7,
      },
    ],
  );
  assert.equal(scrollProps().contentInsetAdjustmentBehavior, 'never');
  assert.deepEqual(scrollProps().contentContainerStyle, {
    paddingTop: 17,
    paddingBottom: 23,
    paddingLeft: 5,
    paddingRight: 7,
  });
  React.act(() => {
    overlays[0].onLayout({ nativeEvent: { layout: { height: 65 } } });
    overlays[1].onLayout({ nativeEvent: { layout: { height: 80 } } });
  });
  assert.deepEqual(scrollProps().contentContainerStyle, {
    paddingTop: 65,
    paddingBottom: 80,
    paddingLeft: 5,
    paddingRight: 7,
  });
  h.renderElement(React.createElement(Layout, { ...props, header: undefined }));
  assert.equal(scrollProps().contentContainerStyle.paddingTop, 17);
  h.renderElement(React.createElement(Layout, { ...props, footer: undefined }));
  assert.equal(scrollProps().contentContainerStyle.paddingBottom, 23);
  h.renderElement(React.createElement(Layout, { content: props.content }));
  assert.ok(
    h.container.querySelector('[data-native-host="SafeAreaView"] [data-native-host="ScrollView"]'),
  );
  assert.deepEqual(scrollProps().contentContainerStyle, {
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
  });
});

test('drawer chooses all four edges and dialog restores focus after a single close', () => {
  const h = harness();
  const { Drawer } = h.load('drawer.tsx');
  const { Dialog } = h.load('dialog.tsx');
  const el = React.createElement;
  let closed = 0;
  const props = { open: true, title: '标题', triggerRef: h.trigger, onClose: () => closed++ };
  for (const [placement, property, value] of [
    ['top', 'justifyContent', 'flex-start'],
    ['bottom', 'justifyContent', 'flex-end'],
    ['left', 'alignItems', 'flex-start'],
    ['right', 'alignItems', 'flex-end'],
  ]) {
    h.renderElement(el(Drawer, { ...props, placement }));
    const backdrop = h.modal().children.props;
    assert.equal(backdrop.style[1][property], value);
  }
  h.renderElement(el(Dialog, { ...props, closeOnSystemBack: false, closeOnBackdrop: false }));
  h.requestClose();
  assert.equal(closed, 0);
  h.show();
  h.flush();
  h.press('关闭', 2);
  assert.equal(closed, 1);
  h.renderElement(el(Dialog, { ...props, open: false }));
  h.flush();
  assert.equal(h.focus.at(-1), 1);
});
