import { expect, test, type Locator, type TestInfo } from '@playwright/test';

import { disableStickyDemoChrome } from './visual-helpers';

async function expectContrast(element: Locator, background = element) {
  const colors = [
    await element.evaluate((node) => getComputedStyle(node).color),
    await background.evaluate((node) => getComputedStyle(node).backgroundColor),
  ];
  const luminance = (color: string) => {
    const [red = 0, green = 0, blue = 0] = (color.match(/\d+/g) ?? []).map((value) => {
      const unit = Number(value) / 255;
      return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [lighter = 0, darker = 0] = colors.map(luminance).sort((a, b) => b - a);
  expect((lighter + 0.05) / (darker + 0.05)).toBeGreaterThanOrEqual(4.5);
}

async function capture(panel: Locator, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await panel.screenshot({ animations: 'disabled', path });
  await info.attach(name, { path, contentType: 'image/png' });
}

for (const { width, paneSize } of [
  { width: 1280, paneSize: 'normal' },
  { width: 375, paneSize: 'narrow' },
]) {
  test(`线程、空态、只读与主题适配 (${String(width)}px)`, async ({ page, browser }, info) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/components/#comment-sidebar');
    await disableStickyDemoChrome(page);
    const demo = page.locator('#comment-sidebar');
    const panel = demo.getByTestId('comment-sidebar');
    const threadList = panel.locator('.hn-comment-sidebar__threads');
    const first = panel.locator('[data-comment-id="thread-1"]');
    const last = panel.locator('[data-comment-id="thread-17"]');
    await demo.getByLabel('栏宽').selectOption(paneSize);
    await expect(panel.getByRole('heading', { name: '评论 (20)' })).toBeVisible();
    await expect(panel.getByRole('article')).toHaveCount(20);
    await expect(first.locator('.hn-comment-sidebar__content')).toHaveCSS(
      'white-space',
      'pre-wrap',
    );
    await expect(panel.locator('li li li li article')).toHaveCount(1);

    for (const theme of ['dark', 'light']) {
      if (theme === 'light') await demo.getByRole('button', { name: '浅色预览' }).click();
      const [scrollWidth, clientWidth] = await threadList.evaluate((node) => [
        node.scrollWidth,
        node.clientWidth,
      ]);
      expect(scrollWidth).toBe(clientWidth);
      const [panelScrollWidth, panelClientWidth] = await panel.evaluate((node) => [
        node.scrollWidth,
        node.clientWidth,
      ]);
      expect(panelScrollWidth).toBe(panelClientWidth);
      await expectContrast(first.locator('.hn-comment-sidebar__content'), first);
      for (const name of ['回复', '编辑', '删除']) {
        await expectContrast(first.getByRole('button', { name, exact: true }), first);
      }
      await expectContrast(first.getByRole('button', { name: '第二章 · 手记' }));
      await panel.getByRole('textbox', { name: '新评论' }).fill('草稿');
      await expectContrast(panel.getByRole('button', { name: '发送' }));
      await first.getByRole('button', { name: '删除' }).click();
      await expectContrast(first.getByRole('button', { name: '确认删除' }));
      await page.keyboard.press('Escape');
      await panel.getByRole('textbox', { name: '新评论' }).clear();
      await panel.getByRole('button', { name: '关闭评论' }).focus();
      await first.evaluate((node) => {
        node.scrollIntoView({ block: 'nearest' });
      });
      await capture(panel, info, `${theme}-threads-${String(width)}`);

      await threadList.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
      });
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport();
      const [top, height, visible] = await threadList.evaluate((node) => [
        node.scrollTop,
        node.scrollHeight,
        node.clientHeight,
      ]);
      expect(top).toBeGreaterThan(0);
      expect(top + visible).toBeGreaterThanOrEqual(height - 1);
      await demo.getByLabel('数据').selectOption('empty');
      await expect(panel.getByText('暂无评论')).toBeVisible();
      await demo.getByRole('button', { name: '打开关联线程' }).click();
      await expect(panel.getByRole('button', { name: '关闭评论' })).toBeFocused();
      await capture(panel, info, `${theme}-empty-${String(width)}`);
      await demo.getByLabel('数据').selectOption('threads');
    }

    await demo.getByLabel('数据').selectOption('load-error');
    await expect(panel.getByRole('alert')).toHaveText('评论读取失败，请重新打开文档。');
    await expect(panel.getByText('暂无评论')).toHaveCount(0);
    await demo.getByLabel('数据').selectOption('read-only');
    await expect(panel.getByRole('textbox')).toHaveCount(0);
    await expect(first.getByRole('button', { name: '回复' })).toHaveCount(0);
    await first.getByRole('button', { name: '第二章 · 手记' }).click();
    await expect(demo.getByText('已定位 chapter')).toBeVisible();
    await panel.getByRole('button', { name: '关闭评论' }).click();
    await expect(panel).toHaveAttribute('inert', '');
    await expect(panel.getByRole('button')).toHaveCount(0);
    info.annotations.push({ type: 'Chromium', description: browser.version() });
  });
}

test('焦点、中文 IME、待保存、失败重试和删除确认', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components/#comment-sidebar');
  await disableStickyDemoChrome(page);
  const demo = page.locator('#comment-sidebar');
  const panel = demo.getByTestId('comment-sidebar');
  const focusThread = demo.getByRole('button', { name: '打开关联线程' });
  const selection = demo.getByRole('button', { name: '选区撰写' });
  const count = demo.getByLabel('写入意图次数');
  const first = panel.locator('[data-comment-id="thread-1"]');

  await demo.getByRole('button', { name: '打开评论' }).click();
  await expect(panel.getByRole('button', { name: '关闭评论' })).toBeFocused();
  await focusThread.click();
  const twelfth = panel.locator('[data-comment-id="thread-12"]');
  await expect(twelfth).toBeFocused();
  await expect(twelfth).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(focusThread).toBeFocused();

  await selection.click();
  const editor = panel.getByRole('textbox', { name: '新评论' });
  const submit = panel.getByRole('button', { name: '发送' });
  await expect(editor).toBeFocused();
  await expect(editor).toHaveCSS('outline-style', 'solid');
  await editor.fill(' \n ');
  await expect(submit).toBeDisabled();
  await editor.clear();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.imeSetComposition', {
    text: 'bei zhu',
    selectionStart: 7,
    selectionEnd: 7,
  });
  await cdp.send('Input.insertText', { text: '备注' });
  await editor.press('Enter');
  await page.keyboard.insertText('第二行');
  await expect(editor).toHaveValue('备注\n第二行');
  await expect(count).toHaveText('0');

  await demo.getByRole('combobox', { name: /^保存/ }).selectOption('failure');
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(panel.getByRole('status')).toHaveText('保存中…');
  // A second submit can arrive before React finishes rendering disabled controls.
  await panel
    .locator('form')
    .evaluate((form) =>
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
    );
  await expect(count).toHaveText('1');
  await expect(panel.getByRole('alert')).toHaveText(/演示保存失败/);
  await expect(editor).toHaveValue('备注\n第二行');
  await expect(editor).toHaveAccessibleDescription(/读书人所见，往往正在字里行间。/);
  await capture(panel, info, 'save-error');
  await demo.getByRole('combobox', { name: /^保存/ }).selectOption('delay');
  await submit.click();
  await expect(editor).toHaveValue('');
  const added = panel.locator('[data-comment-id^="demo-"]').filter({ hasText: '第二行' });
  await expect(added).toHaveCount(1);
  await expect(added.getByRole('button', { name: '读书人所见，往往正在字里行间。' })).toBeVisible();

  await first.getByRole('button', { name: '回复' }).click();
  const reply = panel.getByRole('textbox', { name: '回复' });
  await reply.fill('补充笔记');
  await demo.getByRole('combobox', { name: /^保存/ }).selectOption('failure');
  await submit.click();
  await expect(panel.getByRole('alert')).toHaveText(/演示保存失败/);
  await expect(reply).toHaveValue('补充笔记');
  await demo.getByRole('combobox', { name: /^保存/ }).selectOption('normal');
  await submit.click();
  await expect(
    panel.locator('[data-comment-id="thread-1"] + ol').getByText('补充笔记'),
  ).toBeVisible();

  await first.getByRole('button', { name: '编辑' }).click();
  const edit = panel.getByRole('textbox', { name: '编辑评论' });
  await edit.fill('更新正文');
  await demo.getByRole('combobox', { name: /^保存/ }).selectOption('failure');
  await panel.getByRole('button', { name: '保存', exact: true }).click();
  await expect(panel.getByRole('alert')).toHaveText(/演示保存失败/);
  await expect(edit).toHaveValue('更新正文');
  await demo.getByRole('combobox', { name: /^保存/ }).selectOption('normal');
  await panel.getByRole('button', { name: '保存', exact: true }).click();
  await expect(first.getByText('更新正文')).toBeVisible();

  await first.getByRole('button', { name: '删除', exact: true }).click();
  await expect(first.getByRole('button', { name: '取消' })).toBeFocused();
  await expect(first.getByRole('group', { name: '删除这条评论及其回复？' })).toBeVisible();
  await capture(panel, info, 'subtree-confirmation');
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
  await expect(panel).toHaveAttribute('data-open', 'true');
  await expect(first.getByRole('button', { name: '确认删除' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(selection).toBeFocused();
  await demo.getByRole('button', { name: '打开评论' }).click();
  await first.getByRole('button', { name: '删除', exact: true }).click();
  await first.getByRole('button', { name: '确认删除' }).click();
  await expect(first).toHaveCount(0);
  await expect(panel.getByText('补充笔记')).toHaveCount(0);
  await expect(panel.locator('[data-comment-id="thread-2"]')).toHaveCount(1);
  await expect(count).toHaveText('7');
});
