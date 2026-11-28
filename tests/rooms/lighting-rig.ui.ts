//==============================================================================
// Room 10 "The lighting rig", checked in a real browser (`npm run
// test:rooms:ui`): as shipped, the stage is too high
// - the hero never gets past its front, never reaches her mark; starting on her
//   mark (as after a History "Restore"
// once she has stood on it - the progress keeps it), with the gravity as
// shipped, she hops over the trapdoors, under the hot lights, to the door.
// (Moon gravity, the change that gets her up there, cannot be checked here: it
// is a change of rules.ts - the real numbers in rooms.test.ts prove that every
// hop then scorches her.)
//==============================================================================

import { expect, test, type Page } from '@playwright/test';

const ROOM = 'lighting-rig';

async function startInRoom(page: Page, onMark: boolean) {
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: ROOM, mark: onMark } });
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: /^(Start|Continue)$/ }).click();
  await expect(title).toBeHidden();
  await page.waitForTimeout(800);
}

test(`${ROOM}: as shipped, the stage is too high - she never reaches her mark`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  await startInRoom(page, false);
  await page.keyboard.down('ArrowRight');
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Space', { delay: 120 });
    await page.waitForTimeout(250);
  }
  await page.keyboard.up('ArrowRight');
  await expect(page.getByText('Room finished')).toBeHidden();
  await expect(page.getByText('My mark!')).toHaveCount(0);
});

test(`${ROOM}: from her mark, with the gravity as shipped, she hops under the lights to the door`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  await startInRoom(page, true);
  // Run right; hop at the first trapdoor's edge, then at the second's (a fall
  // puts her back on her mark: try again).
  for (let attempt = 0; attempt < 4; attempt++) {
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(250);
    await page.keyboard.press('Space', { delay: 200 });
    await page.waitForTimeout(650);
    await page.keyboard.press('Space', { delay: 200 });
    await page.waitForTimeout(1400);
    await page.keyboard.up('ArrowRight');
    if (await page.getByText('Room finished').isVisible()) break;
    await page.waitForTimeout(600);
  }
  await expect(page.getByText('Room finished')).toBeVisible();
  // Never scorched on the way: the lights only burn a hero who floats up into
  // them.
  await expect(page.getByText('Ouch! Hot')).toHaveCount(0);
});
