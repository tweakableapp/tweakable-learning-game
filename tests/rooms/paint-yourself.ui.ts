//==============================================================================
// Room 12 "The stage outfit", checked in a real browser: it is closed by the
// dress check at the stage door, not by the map - it lets no street clothes
// through: the hero must look different from when she came into the room (the
// look the progress saved then) - so reach.ts cannot see it. `npm run
// test:rooms:ui`.
//
// As shipped, she must NOT get through; with a new look (here: the saved entry
// look made different, as if the Assistant's change had been applied since),
// she must - and the costume designer offers her drawing, to save as a file.
//==============================================================================

import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

/**
 * How the hero looks as shipped (the fixture of hero-look.test.ts).
 */
const shipped = JSON.parse(
  readFileSync(new URL('./hero-look.shipped.json', import.meta.url), 'utf8'),
) as { rows: string[]; colors: string[]; trail: string[] };

const ROOM = 'paint-yourself';

async function startInRoom(page: Page, look?: unknown) {
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: ROOM, look } });
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: /^(Start|Continue)$/ }).click();
  await expect(title).toBeHidden();
  await page.waitForTimeout(800);
}

/**
 * Walk right (hopping too) for a good while.
 */
async function walkRight(page: Page) {
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Space', { delay: 120 });
    await page.waitForTimeout(250);
  }
  await page.keyboard.up('ArrowRight');
}

test(`${ROOM}: the dress check stops the hero in her street clothes`, async ({ page }) => {
  test.setTimeout(60_000);
  await startInRoom(page);
  await walkRight(page);
  await expect(page.getByText('Room finished')).toBeHidden();
  await expect(
    page.getByRole('status').filter({ hasText: 'DRESS CHECK: street clothes' }),
  ).toBeVisible();
});

test(`${ROOM}: the costume designer shows her drawing, with "Save the drawing"`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  await startInRoom(page);
  // From the start (x 1) toward the designer (x 10), a few steps at a time,
  // until she speaks.
  const bubble = page.getByRole('status').filter({ hasText: 'I drew it' });
  for (let i = 0; i < 20 && !(await bubble.isVisible()); i++) {
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(120);
    await page.keyboard.up('ArrowRight');
    await page.waitForTimeout(150);
  }
  await expect(bubble).toBeVisible();
  await expect(bubble.getByRole('button', { name: 'Save the drawing' })).toBeVisible();
  // The room guide's step ticked.
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Walk up to the costume designer' }),
  ).toHaveClass(/done/);
});

test(`${ROOM}: with a new look, the dress check lets her through`, async ({ page }) => {
  test.setTimeout(60_000);
  // She came in looking otherwise (the shipped look with another color): her
  // look now is a new one.
  const before = { ...shipped, colors: shipped.colors.map((c, i) => (i === 2 ? '#123456' : c)) };
  await startInRoom(page, before);
  await walkRight(page);
  await expect(page.getByText('Room finished')).toBeVisible();
});
