//==============================================================================
// Room 5 "The giant banner", checked in a real browser: its obstacle is the
// concert poster over the game (GiantBanner.svelte), not the map, so reach.ts
// cannot see it. `npm run test:rooms:ui`.
//
// As shipped, the hero must NOT get through (the poster's close button is out
// of order). With ROOM_DONE=giant-banner (after the change asked for in that
// room) she must. Whatever the change made of the poster, the check only tries
// what a player would: click any button the poster has, then walk right to the
// door - it checks the outcome, never the way.
//==============================================================================

import { expect, test, type Page } from '@playwright/test';

const ROOM = 'giant-banner';
const expectThrough = process.env.ROOM_DONE === ROOM;

/**
 * Walk right (hopping over the stage) until the "Room finished" card shows, or
 * give up.
 */
async function walkToTheDoor(page: Page): Promise<boolean> {
  const finished = page.getByText('Room finished');
  await page.keyboard.down('ArrowRight');
  let reached = false;
  for (let i = 0; i < 24 && !reached; i++) {
    await page.keyboard.press('Space', { delay: 120 });
    await page.waitForTimeout(250);
    reached = await finished.isVisible();
  }
  await page.keyboard.up('ArrowRight');
  return reached;
}

test(`${ROOM}: ${expectThrough ? 'the hero gets through after the change' : 'the poster blocks the hero as shipped'}`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  // Start the game in that room.
  await page.request.put('/api/progress?lang=en', { data: { room: ROOM } });
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: /^(Start|Continue)$/ }).click();
  await expect(title).toBeHidden();
  await page.waitForTimeout(800);

  // Close the poster with any button it has (none as shipped).
  const poster = page.getByRole('dialog', { name: /Spaggs/ });
  if (await poster.isVisible()) {
    for (const button of await poster.getByRole('button').all()) {
      if (await button.isVisible()) await button.click();
    }
  }

  expect(await walkToTheDoor(page)).toBe(expectThrough);
});
