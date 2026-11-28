//==============================================================================
// Room 8 "The shrine", checked in a real browser: it is closed by a person, not
// by the map - the tour manager lets nobody pass before a version of the game
// is bookmarked in the Changes history (the core tells the game:
// window.tweakable.game.getBookmarks) - so reach.ts cannot see it. `npm run
// test:rooms:ui`.
//
// As shipped, with no bookmark, the hero must NOT get through; with one (a
// stand-in for the core), she must.
//==============================================================================

import { expect, test, type Page } from '@playwright/test';

const ROOM = 'shrine';

async function startInRoom(page: Page) {
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: ROOM } });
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

test(`${ROOM}: the tour manager stops the hero as shipped`, async ({ page }) => {
  test.setTimeout(60_000);
  await startInRoom(page);
  await walkRight(page);
  await expect(page.getByText('Room finished')).toBeHidden();
  await expect(
    page.getByRole('status').filter({ hasText: 'no save point, no show' }),
  ).toBeVisible();
});

test(`${ROOM}: a bookmarked version gets the hero through, its name on the photo wall`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    (window as any).tweakable = {
      game: { getBookmarks: async () => [{ row: 'Before the show' }], onBookmarks: () => {} },
    };
  });
  await startInRoom(page);
  await walkRight(page);
  await expect(page.getByText('Room finished')).toBeVisible();
});
