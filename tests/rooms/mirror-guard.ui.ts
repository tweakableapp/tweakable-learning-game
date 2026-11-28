//==============================================================================
// Room 6 "The mirror guard", checked in a real browser: it is closed by people,
// not by the map - the stylist lets nobody pass before the Assistant has worked
// on a change in her room, then the bouncer lets the hero in only while she
// looks as she came in - so reach.ts cannot see it. `npm run test:rooms:ui`.
//
// As shipped, with no Assistant at work, the hero must NOT get through. (The
// way through needs the Assistant: the e2e tests cover it with a stand-in for
// the core.)
//==============================================================================

import { expect, test } from '@playwright/test';

const ROOM = 'mirror-guard';

test(`${ROOM}: the stylist stops the hero as shipped`, async ({ page }) => {
  test.setTimeout(60_000);
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: ROOM } });
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: /^(Start|Continue)$/ }).click();
  await expect(title).toBeHidden();
  await page.waitForTimeout(800);

  // Walk right (hopping too) for a good while: no "Room finished" card.
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Space', { delay: 120 });
    await page.waitForTimeout(250);
  }
  await page.keyboard.up('ArrowRight');
  await expect(page.getByText('Room finished')).toBeHidden();
  await expect(page.getByRole('status').filter({ hasText: 'Not so fast' })).toBeVisible();
});
