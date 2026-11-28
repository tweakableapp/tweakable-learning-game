//==============================================================================
// Room 11 "The broken bridge", checked in a real browser (`npm run
// test:rooms:ui`): as shipped, running across the bridge, the hero falls
// through its third plank (a bug in engine.ts: drawn, not solid) into the worm
// crowd, which holds her there - under the plank, for the player's screenshot -
// until a key is pressed, then passes her back to the start. She never reaches
// the door. (rooms.test.ts proves with the real numbers that no jump gets her
// across.)
//==============================================================================

import { expect, test } from '@playwright/test';

const ROOM = 'broken-bridge';

test(`${ROOM}: as shipped, she falls through a plank into the crowd, which holds her, then passes her back`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: ROOM } });
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: /^(Start|Continue)$/ }).click();
  await expect(title).toBeHidden();
  await page.waitForTimeout(800);
  // Run right, hopping all the way: the speakers leave no room to jump over the
  // hole. The crowd ignores the keys still mashed from the fall for a moment.
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Space', { delay: 120 });
    await page.waitForTimeout(250);
  }
  await page.keyboard.up('ArrowRight');
  const fell = page.getByText('I fell right through it!');
  await expect(fell).toBeVisible();
  // The crowd holds her there (her words stay up) until a key is pressed.
  await page.waitForTimeout(2500);
  await expect(fell).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(fell).toBeHidden();
  await expect(page.getByText('Room finished')).toBeHidden();
});
