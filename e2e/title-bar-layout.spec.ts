import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('TitleBar 三槽位和旧 actions 同时覆盖', async ({ page }) => {
  const section = page.locator('#layouts');
  await expect(section.locator('[data-layout-case]')).toHaveCount(6);
  await expect(section.locator('[data-layout-case="mixed-slots"]')).toContainText('三槽位标题');
  await expect(section.getByRole('button', { name: '返回笔记列表' }).first()).toBeVisible();
  await expect(section.getByRole('button', { name: '分享笔记' }).first()).toBeVisible();
  await expect(section.getByRole('button', { name: '保存笔记' })).toBeVisible();
  await expect(page.locator('#title-bars').getByRole('button', { name: '更多操作' })).toBeVisible();
});

test('TitleBar 中间标题相对标题栏居中且不遮挡四种按钮组合', async ({ page }) => {
  const cases = page.locator('[data-title-bar-center-cases] .hn-title-bar');
  const expectedButtonCounts = [2, 4, 4, 6];
  await expect(cases).toHaveCount(expectedButtonCounts.length);

  for (const width of [300, 390, 1200]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [index, expectedButtonCount] of expectedButtonCounts.entries()) {
      const titleBar = cases.nth(index);
      const center = titleBar.locator('.hn-title-bar__center');
      const [titleBarBox, centerBox] = await Promise.all([
        titleBar.boundingBox(),
        center.boundingBox(),
      ]);
      if (titleBarBox === null || centerBox === null) {
        throw new Error(`Expected geometry for ${String(width)}px TitleBar case ${String(index)}`);
      }

      expect(
        Math.abs(centerBox.x + centerBox.width / 2 - (titleBarBox.x + titleBarBox.width / 2)),
      ).toBeLessThanOrEqual(1);
      const buttons = titleBar.getByRole('button');
      await expect(buttons).toHaveCount(expectedButtonCount);
      const buttonBoxes = await buttons.evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect();
          return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
        }),
      );
      for (const buttonBox of buttonBoxes) {
        expect(buttonBox.left).toBeGreaterThanOrEqual(titleBarBox.x);
        expect(buttonBox.right).toBeLessThanOrEqual(titleBarBox.x + titleBarBox.width);
        expect(buttonBox.top).toBeGreaterThanOrEqual(titleBarBox.y);
        expect(buttonBox.bottom).toBeLessThanOrEqual(titleBarBox.y + titleBarBox.height);
      }
      for (const button of await buttons.all()) {
        await expect(button).toBeEnabled();
        await button.click();
      }
    }
  }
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
  for (const overlay of [header, footer]) {
    await expect(overlay).toHaveCSS('backdrop-filter', 'blur(14px)');
    const opacity = await overlay.evaluate((element) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const context = canvas.getContext('2d');
      if (context === null) throw new Error('Could not read overlay color');
      context.fillStyle = getComputedStyle(element).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data[3];
    });
    expect(opacity).toBeLessThan(255);
  }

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
  await footer.getByRole('button', { name: '底栏操作' }).click();
  await expect(page.locator('.hero__status')).toContainText('已触发底栏操作');
});

test('Layout 缺少标题栏或底栏时仍避开安全区', async ({ page }) => {
  await page.addStyleTag({
    content: ':root { --app-safe-area-top: 17px; --app-safe-area-bottom: 23px; }',
  });
  const footerOnly = page.locator(
    '[data-layout-structure="content-footer"] [data-layout-part="content"]',
  );
  const topGap = await footerOnly.evaluate(
    (element) =>
      (element.firstElementChild?.getBoundingClientRect().top ?? 0) -
      element.getBoundingClientRect().top,
  );
  expect(topGap).toBeGreaterThanOrEqual(17);

  const headerOnly = page.locator(
    '[data-layout-structure="header-content"] [data-layout-part="content"]',
  );
  const bottomGap = await headerOnly.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
    if (element.scrollTop === 0) throw new Error('Expected scrollable content');
    return (
      element.getBoundingClientRect().bottom -
      (element.lastElementChild?.getBoundingClientRect().bottom ?? Infinity)
    );
  });
  expect(bottomGap).toBeGreaterThanOrEqual(23);
});

test('TitleBar 在宽视口的 300px 分栏中截断长标题并保留两侧按钮', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  const pane = page.locator('[data-layout-case="mixed-slots"]');
  await pane.evaluate((element: HTMLElement) => {
    element.style.width = '300px';
  });
  const { clientWidth, scrollWidth, centerOverflows, buttonCount, buttonsFit } =
    await pane.evaluate((element) => {
      const range = element.getBoundingClientRect();
      const center = element.querySelector('.hn-title-bar__center');
      const buttons = [...element.querySelectorAll('button')];
      return {
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
        centerOverflows: center !== null && center.scrollWidth > center.clientWidth,
        buttonCount: buttons.length,
        buttonsFit: buttons.every((button) => {
          const rect = button.getBoundingClientRect();
          return rect.left >= range.left && rect.right <= range.right;
        }),
      };
    });
  expect(clientWidth).toBe(300);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  expect(buttonCount).toBe(3);
  expect(centerOverflows).toBe(true);
  expect(buttonsFit).toBe(true);
  await expect(pane.locator('.hn-title-bar__center')).toHaveCSS('text-overflow', 'ellipsis');
  await pane.getByRole('button', { name: '保存笔记' }).click();
  await expect(page.locator('.hero__status')).toContainText('笔记已保存');
});

test('TitleBar 旧操作在 300px 分栏内截断长标签且 Save 可点击', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  const pane = page.locator('[data-layout-case="legacy-actions"]');
  await pane.evaluate((element: HTMLElement) => {
    element.style.width = '300px';
    element.style.overflow = 'hidden';
  });
  const saveButton = pane.getByRole('button', { name: 'Save', exact: true });
  const downloadLabel = pane
    .getByRole('button', { name: 'Download for offline reading' })
    .locator('.hn-title-bar__action-text');
  const { clientWidth, scrollWidth } = await pane.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  const paneBox = await pane.boundingBox();
  const saveBox = await saveButton.boundingBox();
  if (paneBox === null || saveBox === null) throw new Error('Expected pane and Save button boxes');
  const saveLeft = saveBox.x - paneBox.x;
  const saveRight = saveLeft + saveBox.width;
  const geometry = `scrollWidth=${String(scrollWidth)}px, clientWidth=${String(clientWidth)}px, Save=[${saveLeft.toFixed(1)}, ${saveRight.toFixed(1)}]px`;
  await test.info().attach('TitleBar geometry', { body: geometry, contentType: 'text/plain' });

  expect(clientWidth).toBe(300);
  expect(scrollWidth, geometry).toBeLessThanOrEqual(clientWidth);
  await expect(pane.getByRole('heading', { name: 'Notes' })).toBeVisible();
  expect(saveLeft, geometry).toBeGreaterThanOrEqual(0);
  expect(saveRight, geometry).toBeLessThanOrEqual(paneBox.width);
  expect(saveBox.width).toBeGreaterThanOrEqual(40);
  expect(saveBox.y).toBeGreaterThanOrEqual(paneBox.y);
  expect(saveBox.y + saveBox.height).toBeLessThanOrEqual(paneBox.y + paneBox.height);
  await expect(downloadLabel).toHaveCSS('text-overflow', 'ellipsis');
  expect(
    await downloadLabel.evaluate(
      (label) => label.scrollWidth > label.clientWidth || label.scrollHeight > label.clientHeight,
    ),
  ).toBe(true);
  await saveButton.click();
  await expect(page.locator('.hero__status')).toContainText('Notes 已保存');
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
