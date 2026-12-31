import { expect, test } from '@playwright/test';

test('pre-New-Year preview shows a positive countdown and usable wishes form', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('?preview=before');
  await page.getByRole('button', { name: 'Enter My Little World' }).click();
  await expect(page.getByRole('region', { name: 'Countdown to New Year 2027' })).toBeVisible();
  await page.getByRole('button', { name: 'Write a wish for us' }).click();
  await page.getByLabel('Something for us').fill('See the northern lights');
  await page.getByRole('button', { name: 'Place my wishes' }).click();
  await expect(page.getByRole('button', { name: 'Light my lantern' })).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('for-you-2027-experience') || '{}'));
  expect(saved.wishes.forUs).toBe('See the northern lights');
  expect(saved.wishesPlaced).toBe(true);
});

test('post-New-Year preview never shows countdown and lights immediately', async ({ page }) => {
  await page.goto('?preview=after');
  await page.getByRole('button', { name: 'Enter My Little World' }).click();
  await expect(page.getByRole('heading', { name: /Happy New Year 2027/ })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Countdown to New Year 2027' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Write a little wish' }).click();
  await page.getByLabel('A wish for yourself').fill('More brave beginnings');
  await page.getByRole('button', { name: 'Place my wishes' }).click();
  await page.getByRole('button', { name: 'Light my lantern' }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('for-you-2027-experience') || '{}'));
  expect(saved.lanternLit).toBe(true);
  expect(saved.launched).toBe(true);
});

test('local photos are available and a restored launch opens the captioned video', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem('for-you-2027-experience', JSON.stringify({
      wishes: { forMyself: '', for2027: '', forUs: '', message: '' },
      wishesPlaced: true,
      lanternLit: true,
      launched: true
    }));
  });
  await page.goto('?preview=after');
  await page.getByRole('button', { name: 'Enter My Little World' }).click();
  await expect(page.getByRole('heading', { name: 'Happy New Year kuttyyy' })).toBeVisible();
  await expect(page.locator('video')).toHaveAttribute('src', /video\/new-year-surprise\.mp4/);
  await expect(page.locator('video')).toHaveJSProperty('muted', true);
  await page.getByRole('button', { name: 'Close New Year video' }).click();
  await page.getByRole('button', { name: 'Memories' }).click();
  await expect(page.locator('.memory-grid img')).toHaveCount(5);
  await expect.poll(() => page.locator('.memory-grid img').evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
});

test('audio control starts the bundled song and exposes volume', async ({ page }) => {
  await page.goto('?preview=after');
  const playButton = page.getByRole('button', { name: 'Play Annakiliye' });
  await playButton.click();
  await expect(page.getByRole('button', { name: 'Pause Annakiliye' })).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('slider', { name: 'Song volume' })).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Song volume' })).toHaveValue('0.7');
  const mediaStatus = await page.evaluate(async () => (await fetch('/For-the-special-one/audio/anakiliye.mp3', { method: 'HEAD' })).status);
  expect(mediaStatus).toBe(200);
  await page.getByRole('button', { name: 'Pause Annakiliye' }).click();
  await expect(page.getByRole('button', { name: 'Play Annakiliye' })).toBeVisible();
});

test('layout has no horizontal overflow across supported viewport widths', async ({ page }) => {
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto('?preview=after');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, `horizontal overflow at ${width}x${height}`).toBe(false);
  }
});
