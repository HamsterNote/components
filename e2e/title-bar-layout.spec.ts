import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('TitleBar 三槽位和旧 actions 同时覆盖', async ({ page }) => {
  const section = page.locator('#layouts');
  await expect(section.locator('[data-layout-case]')).toHaveCount(5);
  await expect(section.locator('[data-layout-case="mixed-slots"]')).toContainText('三槽位标题');
  await expect(section.getByRole('button', { name: '返回笔记列表' }).first()).toBeVisible();
  await expect(section.getByRole('button', { name: '分享笔记' }).first()).toBeVisible();
  await expect(section.getByRole('button', { name: '保存笔记' })).toBeVisible();
  await expect(page.locator('#title-bars').getByRole('button', { name: '更多操作' })).toBeVisible();
});

test('Layout 三种结构仅渲染声明的区域', async ({ page }) => {
  const section = page.locator('#layouts');
  await expect(section.locator('[data-layout-structure="header-content-footer"]')).toHaveCount(1);
  await expect(section.locator('[data-layout-structure="header-content"]')).toHaveCount(1);
  await expect(section.locator('[data-layout-structure="content-footer"]')).toHaveCount(1);
  await expect(section.locator('[data-layout-part="header"]')).toHaveCount(2);
  await expect(section.locator('[data-layout-part="footer"]')).toHaveCount(2);
});

test('Layout 注入 safe area 后应用计算样式并保持透明滚动层级', async ({ page }) => {
  await page.evaluate(() => {
    const layout = document.querySelector<HTMLElement>(
      '[data-layout-structure="header-content-footer"]',
    );
    for (const [name, value] of [
      ['--app-safe-area-top', '17px'],
      ['--app-safe-area-bottom', '23px'],
      ['--app-safe-area-left', '5px'],
      ['--app-safe-area-right', '7px'],
    ] as const) {
      layout?.style.setProperty(name, value);
    }
  });

  const layout = page.locator('[data-layout-structure="header-content-footer"]');
  const header = layout.locator('[data-layout-part="header"]');
  const footer = layout.locator('[data-layout-part="footer"]');
  const content = layout.locator('[data-layout-part="content"]');
  await expect(header).toHaveCSS('padding-top', '17px');
  await expect(footer).toHaveCSS('padding-bottom', '23px');
  await expect(content).toHaveCSS('padding-left', '5px');
  await expect(content).toHaveCSS('padding-right', '7px');
  await expect(header).toHaveCSS('z-index', '1');
  await expect(content).toHaveCSS('z-index', '0');

  const firstContent = content.locator(':scope > .title-bar-demo__content');
  const lastContent = content.getByText('内容末尾', { exact: true });
  await expect
    .poll(async () => {
      const [contentTop, headerBottom] = await Promise.all([
        firstContent.evaluate((element) => element.getBoundingClientRect().top),
        header.evaluate((element) => element.getBoundingClientRect().bottom),
      ]);
      return contentTop >= headerBottom;
    })
    .toBe(true);

  // The safe-area update also resizes the overlays. Wait for the scroll padding to follow.
  await expect
    .poll(async () => {
      const [paddingBottom, footerHeight] = await Promise.all([
        content.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingBottom)),
        footer.evaluate((element: HTMLElement) => element.offsetHeight),
      ]);
      return paddingBottom - footerHeight;
    })
    .toBe(0);
  await content.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await expect
    .poll(async () => {
      const [footerTop, lastContentBottom, lastContentTop, headerBottom] = await Promise.all([
        footer.evaluate((element) => element.getBoundingClientRect().top),
        lastContent.evaluate((element) => element.getBoundingClientRect().bottom),
        lastContent.evaluate((element) => element.getBoundingClientRect().top),
        header.evaluate((element) => element.getBoundingClientRect().bottom),
      ]);
      return lastContentTop >= headerBottom && lastContentBottom <= footerTop;
    })
    .toBe(true);
  await expect(header).toBeVisible();
  await expect(footer).toBeVisible();
});

test('Layout 在窄视口和横向尺寸下不横向溢出', async ({ page }) => {
  for (const viewport of [
    { width: 390, height: 640 },
    { width: 640, height: 390 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    const layout = page.locator('[data-layout-structure="header-content-footer"]');
    await expect(layout).toBeVisible();
    await expect(layout.locator('[data-layout-part="content"]')).toHaveCSS('overflow-x', 'hidden');
    await expect
      .poll(() => layout.evaluate((element) => element.scrollWidth <= element.clientWidth))
      .toBe(true);
  }
});
