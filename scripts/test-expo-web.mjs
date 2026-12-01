import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium, expect } from '@playwright/test';

const root = path.resolve('artifacts/native/expo-web');
const out = path.resolve('artifacts/native/expo-web-browser');
mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
  const file = path.join(root, pathname);
  try {
    const content = readFileSync(file);
    response.setHeader('Content-Type', mime[path.extname(file)] ?? 'application/octet-stream');
    response.end(content);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}`;
const result = { url, checks: [], errors: [], result: 'failed' };
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', (error) => result.errors.push(error.message));
  await page.goto(url);
  const action = page.getByRole('button', { name: 'B01 激活' });
  await expect(action).toHaveCSS('border-radius', '8px');
  await action.click();
  await page.getByRole('button', { name: '切换禁用' }).click();
  await expect(action).toBeDisabled();
  await expect(page.getByText('B01 count=1')).toBeVisible();
  const input = page.getByRole('textbox', { name: '笔记名称' });
  await input.fill('验收输入中文abc');
  await input.blur();
  await expect(input).toHaveValue('验收输入中文abc');
  result.checks.push('Web CSS, button, disabled state and Chinese value');

  const icons = page.getByRole('region', { name: '图标' }).locator('svg');
  await expect(icons).toHaveCount(65);
  const theme = page.getByText('局部主题', { exact: true });
  await expect(theme).toHaveCSS('--hn-color-accent', '#2dd4bf');
  await expect(action).toHaveCSS('--hn-color-accent', '#7c83ff');
  result.checks.push('All Web SVG icons and local theme');

  const trigger = page.getByRole('button', { name: 'P01 打开菜单' });
  await trigger.click();
  await expect(page.getByRole('menuitem', { name: '禁用项' })).toBeDisabled();
  const submenu = page.getByRole('menuitem', { name: '子菜单' });
  await submenu.hover();
  await page.getByRole('menuitem', { name: '子级叶子' }).click();
  await expect(page.getByText('P02 selected=1')).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: '切换弹层' }).click();
  await expect(page.getByText('弹层内容', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '切换弹层' }).click();
  for (const name of ['对话框', '抽屉', '确认']) {
    await page.getByRole('button', { name: '打开' + name }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect
      .poll(() =>
        dialog.evaluate((element) => element.contains(element.ownerDocument.activeElement)),
      )
      .toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    result.checks.push(`${name} receives focus and closes on Escape`);
  }
  result.checks.push('Menu selection, trigger focus, popover, dialog, drawer and confirm');
  expect(result.errors).toEqual([]);
  await page.screenshot({ path: path.join(out, 'example.png') });
  result.result = 'passed';
} catch (error) {
  result.failure = String(error);
  throw error;
} finally {
  await browser?.close();
  server.close();
  writeFileSync(path.join(out, 'result.json'), JSON.stringify(result, null, 2) + '\n');
  for (const check of result.checks) console.log('passed:', check);
}
