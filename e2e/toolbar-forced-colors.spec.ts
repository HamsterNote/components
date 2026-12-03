import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

test('forced colors distinguish toolbar and file selection from keyboard focus', async ({
  page,
}, info) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.setViewportSize({ width: 480, height: 230 });
  await page.setContent(`
    <style>
      body { margin: 24px; }
      [role="menu"] { width: 252px; margin-top: 12px; }
    </style>
    <div class="hn-toolbar hn-toolbar--strip" role="toolbar" aria-label="Drawing tools">
      <button aria-pressed="true">Pen</button>
      <button aria-pressed="false">Eraser</button>
    </div>
    <div class="hn-toolbar hn-toolbar--panel" role="menu" aria-label="Open files">
      <button role="menuitemradio" aria-checked="true">Sketch.hpb</button>
      <button role="menuitemradio" aria-checked="false">Notes.hnn</button>
    </div>
  `);
  await page.addStyleTag({
    path: fileURLToPath(new URL('../src/components/toolbar/toolbar.css', import.meta.url)),
  });
  const controls = [
    page.getByRole('button', { name: 'Pen' }),
    page.getByRole('button', { name: 'Eraser' }),
    page.getByRole('menuitemradio', { name: 'Sketch.hpb' }),
    page.getByRole('menuitemradio', { name: 'Notes.hnn' }),
  ];
  const highlight = await page.evaluate(() => {
    const element = document.createElement('span');
    element.style.color = 'Highlight';
    document.body.append(element);
    const color = getComputedStyle(element).color;
    element.remove();
    return color;
  });

  for (const [index, control] of controls.entries()) {
    const selected = index % 2 === 0;
    await expect(control).toHaveCSS('border-top-style', selected ? 'solid' : 'none');
    if (selected) {
      await expect(control).toHaveCSS('border-top-width', '2px');
      await expect(control).toHaveCSS('border-top-color', highlight);
    }
    await page.keyboard.press('Tab');
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS('outline-style', 'dashed');
    await expect(control).toHaveCSS('outline-width', '2px');
    await expect(control).toHaveCSS('outline-offset', '2px');

    if (selected) {
      await expect(control).toHaveCSS('border-top-color', highlight);
      await info.attach(index === 0 ? 'forced-colors-tool.png' : 'forced-colors-file.png', {
        body: await page.screenshot(),
        contentType: 'image/png',
      });
    }
  }
});
