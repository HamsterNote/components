import { expect, test, type Locator, type Page } from '@playwright/test';

import { disableStickyDemoChrome, prepareVisualPage } from './visual-helpers';

const mobileComponentSections = [
  'buttons',
  'title-bars',
  'badges',
  'fields',
  'cards',
  'popovers',
  'menus',
  'kbds',
  'loadings',
  'icons',
  'dialogs',
  'drawers',
  'confirms',
  'themes',
] as const;

async function expectTitleBarFits(page: Page): Promise<void> {
  const titleBar = page.locator('#title-bars .title-bar-demo__legacy .hn-title-bar');
  await expect(titleBar).toHaveCSS('display', 'grid');
  const metrics = await titleBar.evaluate((element) => {
    const title = element.querySelector<HTMLElement>('.hn-title-bar__title');
    if (title === null) {
      throw new Error('TitleBar title element is missing.');
    }
    const titleRect = title.getBoundingClientRect();
    const overlaps = [...element.querySelectorAll<HTMLElement>('.hn-title-bar__action')].map(
      (action) => {
        const actionRect = action.getBoundingClientRect();
        return Math.max(
          0,
          Math.min(actionRect.right, titleRect.right) - Math.max(actionRect.left, titleRect.left),
        );
      },
    );
    return { clientWidth: element.clientWidth, overlaps, scrollWidth: element.scrollWidth };
  });

  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
  expect(metrics.overlaps).toEqual(metrics.overlaps.map(() => 0));
}

async function addPureTextAction(page: Page): Promise<Locator> {
  await page
    .locator('#title-bars .title-bar-demo__legacy .hn-title-bar__trailing')
    .evaluate((trailing) => {
      const action = document.createElement('button');
      action.id = 'title-bar-text-action-test';
      action.type = 'button';
      action.className = 'hn-title-bar__action';
      action.setAttribute('aria-label', '保存');
      action.innerHTML = '<span class="hn-title-bar__action-text">保存</span>';
      trailing.append(action);
    });
  return page.locator('#title-bar-text-action-test');
}

test.describe('浅色桌面视觉回归', () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test('Given 浅色主题工作台, When 截取首屏, Then 浅色令牌和组件排版不漂移', async ({ page }) => {
    await prepareVisualPage(page);
    await page.getByRole('button', { name: '切换到浅色主题' }).click();
    await expect(page.locator('.demo-page').locator('..')).toHaveAttribute('data-mode', 'light');

    await expect(page).toHaveScreenshot('light-desktop-workbench.png');
  });
});

test.describe('移动端视觉回归', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('Given 移动端工作台, When 截取首屏, Then 响应式布局和中文排版不漂移', async ({ page }) => {
    await prepareVisualPage(page);

    await expect(page).toHaveScreenshot('mobile-workbench.png');
  });

  for (const sectionId of mobileComponentSections) {
    test(`Given 390px ${sectionId} 展示区, When 截取完整章节, Then 移动端组件布局不漂移`, async ({
      page,
    }) => {
      await prepareVisualPage(page);
      await disableStickyDemoChrome(page);

      if (sectionId === 'title-bars') {
        const textAction = await addPureTextAction(page);
        await expect(textAction).toBeVisible();
        expect((await textAction.boundingBox())?.width ?? 0).toBeGreaterThan(40);
        await expectTitleBarFits(page);
        await textAction.evaluate((action) => {
          action.remove();
        });
      }

      const screenshotOptions = sectionId === 'icons' ? { maxDiffPixels: 20 } : undefined;
      await expect(page.locator(`#${sectionId}`)).toHaveScreenshot(
        `mobile-${sectionId}-section.png`,
        screenshotOptions,
      );
    });
  }

  test.describe('360px TitleBar 布局守卫', () => {
    test.use({ viewport: { width: 360, height: 844 } });

    test('Given 360px TitleBar, When 渲染, Then 动作不覆盖标题且内容不横向溢出', async ({
      page,
    }) => {
      await prepareVisualPage(page);
      const textAction = await addPureTextAction(page);
      await expect(textAction).toBeVisible();
      expect((await textAction.boundingBox())?.width ?? 0).toBeGreaterThan(40);
      await expectTitleBarFits(page);
    });
  });

  test('Given 390px 普通 Dialog 已打开, When 截取视口, Then 移动端模态布局不漂移', async ({
    page,
  }) => {
    await prepareVisualPage(page);
    const section = page.locator('#dialogs');
    await section
      .getByText('Basic / 基础对话框')
      .locator('..')
      .locator('..')
      .getByRole('button', { name: '打开' })
      .click();

    await expect(page).toHaveScreenshot('mobile-dialog-default.png');
  });
});
