//==============================================================================
// Room 14 "Remember my name", checked in a real browser: it is closed by the
// stage curtain, not by the map - the curtain rises once the sound engineer has
// the hero's name to announce: the "Hero name:" line of the Assistant's
// instructions (AGENTS.md, read by /api/hero-name) - so reach.ts cannot see it.
// `npm run test:rooms:ui`.
//
// As shipped (AGENTS.md holds no name yet), she must NOT get through; with a
// name (here: /api/hero-name answering one, as if the player had written it in
// the instructions), he announces her and she must.
//==============================================================================

import { expect, test, type Page } from '@playwright/test';

const ROOM = 'remember-my-name';

/**
 * Start in the room - at `spot` (her saved spot, in the game's pixels) when
 * given, else at the room's start.
 */
async function startInRoom(page: Page, spot?: { x: number; y: number }) {
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', {
    data: { room: ROOM, spot: spot && { room: ROOM, ...spot, facing: 1 } },
  });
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

test(`${ROOM}: as shipped, the curtain stays down - no name in the instructions`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  const answer = await page.request.get('/api/hero-name');
  expect(await answer.json()).toEqual({ name: null });
  await startInRoom(page);
  await walkRight(page);
  await expect(page.getByText('Room finished')).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('status').filter({ hasText: 'The curtain is down' })).toBeVisible();
});

test(`${ROOM}: the sound engineer asks her name, with "Ask for me"`, async ({ page }) => {
  test.setTimeout(60_000);
  // Up on the truss (its top at y 96), beside his booth: the spot a reload
  // after an applied change would put her back on - the truss lift is a ride
  // to time, not a check.
  await startInRoom(page, { x: 196, y: 83 });
  const bubble = page.getByRole('status').filter({ hasText: 'your name again' });
  await expect(bubble).toBeVisible();
  // The room guide's step ticked.
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Climb to the sound engineer' }),
  ).toHaveClass(/done/);
  // Leaving the page saves her spot (on the truss): let that save land, then
  // clear it, so the next check starts at the room's start.
  await page.goto('about:blank');
  await page.waitForTimeout(500);
  await page.request.delete('/api/progress?lang=en');
});

test(`${ROOM}: with a name in the instructions, he announces her and the curtain rises`, async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.route('**/api/hero-name', (route) => route.fulfill({ json: { name: 'Dottie' } }));
  await startInRoom(page);
  await expect(page.getByRole('status').filter({ hasText: 'please welcome' })).toContainText(
    'Dottie',
  );
  // The curtain takes a moment to rise: she may reach it first - walk on until
  // the room is finished. A hop can also carry her over the door, against the
  // room's right wall: then a few steps back left, on the ground, take her in.
  const finished = page.getByText('Room finished');
  await expect
    .poll(
      async () => {
        await walkRight(page);
        if (await finished.isVisible()) return true;
        await page.keyboard.down('ArrowLeft');
        await page.waitForTimeout(250);
        await page.keyboard.up('ArrowLeft');
        await page.waitForTimeout(400);
        return finished.isVisible();
      },
      { timeout: 40_000 },
    )
    .toBe(true);
});
