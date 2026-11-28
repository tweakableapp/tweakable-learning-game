//==============================================================================
// End-to-end test of the game page in a real browser, against the real
// adapter-node server on a throwaway database (playwright.config.ts). The game
// draws on a canvas, so the test checks what is in HTML around it: the title
// screen, the room titles, a sign's speech bubble, the room picker, and the
// progress saved in the database. (A plain browser has no Electron bridge, so
// the title screen shows at every load.)
//==============================================================================

import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

/**
 * Leave the title screen: Start on the first visit, Continue after.
 */
/**
 * Go to room `n` (the number on screen) with the player's room picker.
 */
async function goToRoom(page: Page, n: number) {
  await page.getByRole('button', { name: 'Rooms', exact: true }).click();
  const picker = page.getByRole('dialog', { name: 'Rooms' });
  await picker.getByRole('button', { name: new RegExp(`^Room ${n}:`) }).click();
  await expect(picker).toBeHidden();
}

async function enterGame(page: Page) {
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await expect(title).toBeVisible();
  await title.getByRole('button', { name: /^(Start|Continue)$/ }).click();
  await expect(title).toBeHidden();
}

test('the title screen introduces the game and its controls, then Start begins it', async ({
  page,
}) => {
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await expect(title.getByText('ask the Assistant to change the game itself')).toBeVisible();
  await expect(title.getByRole('list', { name: 'Controls' })).toContainText('Jump');
  // No game yet: Start, and nothing to continue.
  await expect(title.getByRole('button', { name: 'Continue' })).toHaveCount(0);
  // The main button has the focus: Enter starts.
  await page.keyboard.press('Enter');
  await expect(title).toBeHidden();
  await expect(page.getByText('Welcome to Tweak Quest').first()).toBeVisible();
});

test('a sign speaks when the hero walks to it', async ({ page }) => {
  await page.goto('/');
  await enterGame(page);
  // The hero starts two tiles left of the sign: walk right until its words
  // show.
  await page.keyboard.down('ArrowRight');
  await expect(page.getByRole('status').filter({ hasText: 'arrow keys' })).toBeVisible();
  await page.keyboard.up('ArrowRight');
});

test('the room is saved: Continue comes back to it, New game starts over', async ({ page }) => {
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 2);
  await expect(page.getByText('The stone guardian').first()).toBeVisible();
  await expect
    .poll(async () => (await (await page.request.get('/api/progress')).json())?.room)
    .toBe('stone-guardian');

  await page.reload();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('The stone guardian').first()).toBeVisible();

  // Escape brings the title screen back; New game asks first, then starts from
  // the first room.
  await page.keyboard.press('Escape');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: 'New game' }).click();
  await title.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByText('Welcome to Tweak Quest').first()).toBeVisible();
  await expect
    .poll(async () => (await (await page.request.get('/api/progress')).json())?.room)
    .toBe('wake-up');
});

test('the Menu button shows the title screen, as Escape does', async ({ page }) => {
  await page.goto('/');
  await enterGame(page);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await expect(title).toBeVisible();
  await title.getByRole('button', { name: 'Continue' }).click();
  await expect(title).toBeHidden();
});

test('the room picker lists every room, says where the player is, and leads to each room', async ({
  page,
}) => {
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 1); // wherever an earlier test left the saved game
  await page.getByRole('button', { name: 'Rooms', exact: true }).click();
  const picker = page.getByRole('dialog', { name: 'Rooms' });
  await expect(picker.getByRole('button')).toHaveCount(16); // 15 rooms + close
  await expect(picker.getByRole('button', { name: /^Room 1:/ })).toContainText('You are here');
  await expect(picker.getByRole('button', { name: /^Room 2:/ })).toContainText(
    'To solve with the Assistant',
  );
  await expect(picker.getByRole('button', { name: /^Room 8:/ })).toContainText(
    'To solve in the Changes history',
  );
  await expect(picker.getByRole('button', { name: /^Room 10:/ })).toContainText(
    'To solve in the Changes history',
  );
  await expect(picker.getByRole('button', { name: /^Room 11:/ })).toContainText(
    'To solve with the Assistant',
  );
  // Escape closes it, and the hero stays where she is.
  await page.keyboard.press('Escape');
  await expect(picker).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Tweak Quest' })).toBeHidden();
  await goToRoom(page, 2);
  await expect(page.getByText('The stone guardian').first()).toBeVisible();
  await goToRoom(page, 3);
  await expect(page.getByText('The high ledge').first()).toBeVisible();
  await goToRoom(page, 4);
  await expect(page.getByText('Against the clock').first()).toBeVisible();
  // Room 5: the giant concert poster covers the game.
  await goToRoom(page, 5);
  await expect(page.getByRole('dialog', { name: /Spaggs/ })).toBeVisible();
  await goToRoom(page, 6);
  await expect(page.getByText('The mirror guard').first()).toBeVisible();
  await goToRoom(page, 7);
  await expect(page.getByText('The restless platform').first()).toBeVisible();
  await goToRoom(page, 8);
  await expect(page.getByText('The shrine').first()).toBeVisible();
  await goToRoom(page, 9);
  await expect(page.getByText('The chasm').first()).toBeVisible();
  await goToRoom(page, 10);
  await expect(page.getByText('The lighting rig').first()).toBeVisible();
  await goToRoom(page, 11);
  await expect(page.getByText('The broken bridge').first()).toBeVisible();
  await goToRoom(page, 12);
  await expect(page.getByText('The stage outfit').first()).toBeVisible();
  await goToRoom(page, 13);
  await expect(page.getByText('The stage door').first()).toBeVisible();
  await goToRoom(page, 14);
  await expect(page.getByText('Remember my name').first()).toBeVisible();
  await goToRoom(page, 15);
  await expect(page.getByText('The show').first()).toBeVisible();
});

test('room 4: the door opens only in Edit-mode - the guide opens Malleability', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 4);
  await expect(page.getByText('Against the clock').first()).toBeVisible();
  const guide = await openGuide(page);
  await expect(guide.getByText('Try to jump across')).toBeVisible();
  await guide.getByRole('button', { name: 'Open Malleability' }).first().click();
  expect(await page.evaluate(() => (window as any).__calls)).toContain('openSettings:malleability');
  await expect(guide.getByRole('listitem').filter({ hasText: 'Turn on' })).not.toContainText(
    '(done)',
  );
});

test('room 4: in Edit-mode, the Edit-mode step is ticked', async ({ page }) => {
  await fakeBridge(page, true, 0, false, false, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 4);
  const guide = await openGuide(page);
  await expect(guide.getByRole('listitem').filter({ hasText: 'Turn on' })).toContainText('(done)');
});

test('room 8: no AI needed - the guide leads to the Changes history, never "Connect an AI"', async ({
  page,
}) => {
  await fakeBridge(page, false);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 8);
  // The room has changed (an earlier test may leave the player in another
  // lesson room, with its own hints).
  await expect(page.getByText('The shrine').first()).toBeVisible();
  const hints = await openGuide(page);
  await expect(hints.getByRole('button', { name: 'Connect an AI' })).toHaveCount(0);
  await expect(hints.getByText('Nothing to ask the Assistant this time')).toBeVisible();
  await expect(hints.getByText('name it “Before the show”')).toBeVisible();
  await expect(hints.getByRole('button', { name: 'Ask for me' })).toHaveCount(0);
  await hints.getByRole('button', { name: 'Open the Changes history' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toContain('openSettings:history');
});

test('room 10: the guide asks for moon gravity; back on her mark with safe hops, the way back is ticked', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 10);
  await expect(page.getByText('The lighting rig').first()).toBeVisible();
  const hints = await openGuide(page);
  // First the request that gets her up there, then what to do in the Changes
  // history.
  await expect(hints.getByText('Make gravity like on the moon.')).toBeVisible();
  await expect(hints.getByText('Take the change back yourself')).toBeVisible();
  await expect(hints.getByText('The Changes history belongs to you')).toBeVisible();
  // The way back waits for its turn: not before she is on her mark.
  await expect(hints.getByRole('button', { name: 'Open the Changes history' })).toHaveCount(0);
  await hints.getByRole('button', { name: 'Ask for me' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toContain(
    'summon:Make gravity like on the moon.',
  );
  // On her mark (saved, as once she has stood on it), with the gravity as
  // shipped: her hops stay under the heat - as after a "Restore" - so the
  // way-back step is ticked too.
  await page.request.put('/api/progress?lang=en', { data: { room: 'lighting-rig', mark: true } });
  await page.reload();
  await enterGame(page);
  const guide = await openGuide(page);
  await expect(guide.getByRole('listitem').filter({ hasText: 'onto your mark' })).toContainText(
    '(done)',
  );
  await expect(
    guide.getByRole('listitem').filter({ hasText: 'Take the change back yourself' }),
  ).toContainText('(done)');
  await page.request.put('/api/progress?lang=en', { data: { room: 'lighting-rig', mark: false } });
});

test('room 11: the guide says to show the bug first - Screenshot opens the chat - then report it in plain words', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 11);
  await expect(page.getByText('The broken bridge').first()).toBeVisible();
  const hints = await openGuide(page);
  await expect(hints.getByText('That is a bug')).toBeVisible();
  // FIRST the camera button, drawn as it looks in the Assistant: it opens the
  // Assistant on its chat (its Settings closed); then the request.
  await hints.getByRole('button', { name: 'Screenshot' }).click();
  await expect(hints.getByText('Then, write your request to the Assistant')).toBeVisible();
  await hints.getByRole('button', { name: 'Ask for me' }).click();
  const calls = await page.evaluate(() => (window as any).__calls);
  expect(calls[0]).toBe('summonChat');
  expect(calls[1]).toMatch(/^summon:.*bridge/);
});

// Inside Tweakable, the app's preload gives the page `window.tweakable`. Here a
// stand-in records what the title screen and the hints ask of it, says whether
// an AI is connected, how many changes wait for review, and whether the
// Assistant is still working, and whether the game's code was changed.
test('room 12: the guide shows the drawing - "Save the drawing" saves it, then "Attach a file" opens the chat', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 12);
  await expect(page.getByText('The stage outfit').first()).toBeVisible();
  const guide = await openGuide(page);
  await expect(guide.getByRole('img', { name: /costume designer’s drawing/ })).toBeVisible();
  await guide.getByRole('button', { name: 'Save the drawing' }).click();
  // Saved through the app's main process: the guide names the file, and ticks
  // the step.
  await expect(guide.getByText('/home/me/Downloads/stage-outfit.png')).toBeVisible();
  await expect(
    guide.getByRole('listitem').filter({ hasText: 'Her drawing is saved' }),
  ).toContainText('(done)');
  await guide.getByRole('button', { name: 'Attach a file' }).click();
  await guide.getByRole('button', { name: 'Ask for me' }).click();
  const calls = await page.evaluate(() => (window as any).__calls);
  expect(calls).toEqual([
    'saveImage:data:image/png;base64,',
    'summonChat',
    'summon:Make my hero look like the drawing I attached.',
  ]);
});

test('room 13: the guide asks for tonight’s code from the band’s web page', async ({ page }) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 13);
  await expect(page.getByText('The stage door').first()).toBeVisible();
  const guide = await openGuide(page);
  await guide.getByRole('button', { name: 'Ask for me' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual([
    'summon:Get tonight’s door code from https://quest.tweakable.app and type it in the keypad.',
  ]);
});

test('room 14: the guide asks for the hero’s name - or opens the instructions, to write it there yourself', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 14);
  await expect(page.getByText('Remember my name').first()).toBeVisible();
  const guide = await openGuide(page);
  await expect(
    guide.getByText('Remember in your instructions that my hero is called Dottie.'),
  ).toBeVisible();
  await guide.getByRole('button', { name: 'Open the instructions' }).click();
  await guide.getByRole('button', { name: 'Ask for me' }).click();
  const calls = await page.evaluate(() => (window as any).__calls);
  expect(calls).toContain('openSettings:assistant');
  expect(calls).toContain('summon:Remember in your instructions that my hero is called Dottie.');
});

test('room 14: a name with its change still waiting for review - the curtain stays down until Apply', async ({
  page,
}) => {
  await page.route('**/api/hero-name', (route) => route.fulfill({ json: { name: 'Dottie' } }));
  await fakeBridge(page, true, 1);
  // Up on the truss beside the sound engineer's booth (her saved spot).
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', {
    data: {
      room: 'remember-my-name',
      spot: { room: 'remember-my-name', x: 196, y: 83, facing: 1 },
    },
  });
  await page.goto('/');
  await enterGame(page);
  await expect(page.getByText('Remember my name').first()).toBeVisible();
  // He has the name, and waits for the Apply: no announcement yet.
  const bubble = page.getByRole('status').filter({ hasText: 'Keep that change' });
  await expect(bubble).toContainText('Dottie');
  await page.waitForTimeout(2500);
  await expect(page.getByRole('status').filter({ hasText: 'please welcome' })).toHaveCount(0);
  await page.request.delete('/api/progress?lang=en');
});

test('room 15: the show offers three ideas - "Ask for me" writes the one picked', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 15);
  await expect(page.getByText('The show').first()).toBeVisible();
  const guide = await openGuide(page);
  const asks = guide.getByRole('button', { name: 'Ask for me' });
  await expect(asks).toHaveCount(3);
  await asks.nth(1).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual([
    'summon:Put psychedelic images on the big screen behind the band: swirls, spirals and melting colors.',
  ]);
});

async function fakeBridge(
  page: Page,
  aiConnected: boolean,
  pending = 0,
  busy = false,
  changed = false,
  editMode = false,
  applied: string | null = null,
  official: string | null = null,
) {
  await page.addInitScript(
    ([connected, pendingCount, isBusy, isChanged, isEditMode, appliedRoom, officialRow]) => {
      const calls: string[] = [];
      (window as any).__calls = calls;
      // The app's main process outlives the page: the room it is told a change
      // is being made in (window.__changeIn), and the room of the change an
      // apply landed, which the page after the apply takes (`applied`).
      const changeIn: (string | null)[] = [];
      (window as any).__changeIn = changeIn;
      let toTake = appliedRoom;
      // Every listener, as ipcRenderer.on keeps them (the page's layout listens
      // too).
      const reloading: (() => void)[] = [];
      const aborted: (() => void)[] = [];
      (window as any).__reloading = () => reloading.forEach((cb) => cb());
      (window as any).__applyAborted = () => aborted.forEach((cb) => cb());
      // The app's version pushed again (after EVERY apply - never a sign of an
      // in-place apply: window.__versions()), and the core's word that a change
      // was applied in place, in Edit-mode (window.__appliedInPlace()).
      const versions: ((v: { app: string; core: string }) => void)[] = [];
      (window as any).__versions = () =>
        versions.forEach((cb) => cb({ app: '1.0.0', core: '1.0.0' }));
      const appliedInPlace: (() => void)[] = [];
      (window as any).__appliedInPlace = () => appliedInPlace.forEach((cb) => cb());
      (window as any).tweakable = {
        onVersions: (cb: (v: { app: string; core: string }) => void) => void versions.push(cb),
        game: {
          getEditMode: async () => isEditMode,
          onAppliedInPlace: (cb: () => void) => void appliedInPlace.push(cb),
          getTitlePassed: async () => false,
          setTitlePassed: async () => {},
          getChanged: async () => isChanged,
          getRestoreRow: async () => (officialRow ? `Official version ${officialRow}` : null),
          getRestoreOfficial: async () => officialRow,
          onChanged: () => {},
          setChangeIn: (id: string | null) => void changeIn.push(id),
          takeApplied: async () => {
            const id = toTake;
            toTake = null;
            return id;
          },
          // Room 12's "Save the drawing": the PNG saved through the app's main
          // process (the system's Save dialog), which answers the file's path.
          saveImage: async (url: string) => {
            calls.push(`saveImage:${url.slice(0, 22)}`);
            return '/home/me/Downloads/stage-outfit.png';
          },
        },
        assistant: {
          openSettings: async (section?: string) => void calls.push(`openSettings:${section}`),
          summon: async (draft?: string) => void calls.push(`summon:${draft}`),
          summonChat: async () => void calls.push('summonChat'),
          getAiConnected: async () => connected,
          onAiConnected: () => {},
        },
        review: {
          getPending: async () => pendingCount,
          onPending: () => {},
          getBusy: async () => isBusy,
          onBusy: () => {},
          open: async () => void calls.push('review'),
        },
        // The core announcing an apply (window.__reloading()) or its failure
        // (window.__applyAborted()).
        lifecycle: {
          onReloading: (cb: () => void) => void reloading.push(cb),
          onApplyAborted: (cb: () => void) => void aborted.push(cb),
        },
      };
    },
    [aiConnected, pending, busy, changed, editMode, applied, official] as const,
  );
}

test('no AI connected: the title screen offers the guided "Connect an AI" setup', async ({
  page,
}) => {
  await fakeBridge(page, false);
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: 'Connect an AI' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual(['openSettings:connect']);
});

test('an AI connected: the title screen says the Assistant is ready', async ({ page }) => {
  await fakeBridge(page, true);
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await expect(title.getByText('the Assistant is ready to change the game')).toBeVisible();
  await expect(title.getByRole('button', { name: 'Connect an AI' })).toHaveCount(0);
  await title.getByRole('button', { name: 'Change the AI' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual(['openSettings:ai']);
});

/**
 * Into the stone guardian's room (the first lesson), by the room picker.
 */
async function toStoneGuardian(page: Page) {
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 2);
  await expect(page.getByText('The stone guardian').first()).toBeVisible();
}

test('the first lesson: its guided steps, and "Ask for me" puts the request in the Assistant', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await toStoneGuardian(page);
  const hints = await openGuide(page);
  await expect(hints.getByText('What you learn here')).toBeVisible();
  await expect(hints.getByText('no jump gets over the roof')).toBeVisible();
  await expect(hints.getByText('Open the Assistant with this button')).toBeVisible();
  // An AI is connected: that step is ticked already.
  await expect(hints.getByRole('listitem').filter({ hasText: 'Connect an AI' })).toContainText(
    '(done)',
  );
  // Walking up to the statue ticks the first step.
  const statue = hints.getByRole('listitem').filter({ hasText: 'Walk up to the statue' });
  await expect(statue).not.toContainText('(done)');
  await page.keyboard.down('ArrowRight');
  await expect(statue).toContainText('(done)', { timeout: 8000 });
  await page.keyboard.up('ArrowRight');
  // Models make mistakes: the ask step says so, and how to get it fixed.
  await expect(hints.getByText('AI models make mistakes sometimes')).toBeVisible();
  await hints.getByRole('button', { name: 'Ask for me' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual([
    'summon:In the room "The stone guardian", remove the stone statue that blocks the door.',
  ]);
  // An AI is connected: no "Connect an AI" step.
  await expect(hints.getByRole('button', { name: 'Connect an AI' })).toHaveCount(0);
});

test('the first lesson without an AI: the hints start with "Connect an AI"', async ({ page }) => {
  await fakeBridge(page, false);
  await toStoneGuardian(page);
  const hints = await openGuide(page);
  await hints.getByRole('button', { name: 'Connect an AI' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual(['openSettings:connect']);
});

test('the first lesson: a change waiting for review - its step shows the review button, the request is ticked', async ({
  page,
}) => {
  await fakeBridge(page, true, 1);
  await toStoneGuardian(page);
  const hints = await openGuide(page);
  await expect(
    hints.getByRole('listitem').filter({ hasText: 'Open the Assistant with this button' }),
  ).toContainText('(done)');
  await expect(hints.getByRole('button', { name: 'Ask for me' })).toHaveCount(0);
  await hints.getByRole('button', { name: 'Review the changes' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual(['review']);
});

test('the first lesson: still stuck after a change made here, the hints offer "Tell the Assistant"', async ({
  page,
}) => {
  // The game was changed, and a change made while the player was in this room
  // was applied (saved with the progress).
  await fakeBridge(page, true, 0, false, true);
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', {
    data: { room: 'stone-guardian', applied: true },
  });
  await toStoneGuardian(page);
  const hints = await openGuide(page);
  await expect(hints.getByText('Still stuck after the change?')).toBeVisible();
  await hints.getByRole('button', { name: 'Tell the Assistant' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual([
    'summon:The change in room 2 did not get me through: ',
  ]);
  await page.request.delete('/api/progress?lang=en');
});

test('the first lesson: a changed game, but no change made in this room - the usual hints', async ({
  page,
}) => {
  await fakeBridge(page, true, 0, false, true);
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: 'high-ledge', applied: true } });
  await toStoneGuardian(page);
  const hints = await openGuide(page);
  await expect(hints.getByText('Still stuck after the change?')).toHaveCount(0);
  await page.request.delete('/api/progress?lang=en');
});

test('an apply of a change made in the room is saved with the progress: after the reload, "Press Apply" is ticked', async ({
  browser,
}) => {
  // A change waits for review in room 2: the page tells the app's main process
  // that room (it outlives the page, which an apply reloads at once).
  const before = await browser.newPage();
  await fakeBridge(before, true, 1);
  await before.request.delete('/api/progress?lang=en');
  await before.request.put('/api/progress?lang=en', { data: { room: 'stone-guardian' } });
  await before.goto('/');
  await enterGame(before);
  await expect
    .poll(() => before.evaluate(() => (window as any).__changeIn))
    .toEqual(['stone-guardian']);
  await before.close();
  // The reloaded page - on a fresh port in Tweakable, so a new origin: nothing
  // kept in the browser - takes the room from the main process and saves the
  // apply.
  const after = await browser.newPage();
  await fakeBridge(after, true, 0, false, true, false, 'stone-guardian');
  await after.goto('/');
  await enterGame(after);
  await expect
    .poll(async () => (await (await after.request.get('/api/progress')).json())?.appliedIn)
    .toEqual(['stone-guardian']);
  const guide = await openGuide(after);
  await expect(guide.getByRole('listitem').filter({ hasText: 'Press Apply' })).toContainText(
    '(done)',
  );
  await after.request.delete('/api/progress?lang=en');
  await after.close();
});

test('Edit-mode: a change applied in place (no reload) is saved too - "Press Apply" ticks', async ({
  page,
}) => {
  await fakeBridge(page, true, 1, false, false, true);
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: 'stone-guardian' } });
  await page.goto('/');
  await enterGame(page);
  const guide = await openGuide(page);
  await expect(guide.getByRole('button', { name: 'Review the changes' })).toBeVisible();
  // The app's version pushed alone is no in-place apply (game 1.0.203).
  await page.evaluate(() => (window as any).__versions());
  await page.waitForTimeout(300);
  expect((await (await page.request.get('/api/progress')).json())?.appliedIn ?? []).toEqual([]);
  // The core applied it in place.
  await page.evaluate(() => (window as any).__appliedInPlace());
  await expect
    .poll(async () => (await (await page.request.get('/api/progress')).json())?.appliedIn)
    .toEqual(['stone-guardian']);
  await expect(guide.getByRole('listitem').filter({ hasText: 'Press Apply' })).toContainText(
    '(done)',
  );
  // A second word (no new change) adds nothing.
  await page.evaluate(() => (window as any).__appliedInPlace());
  await page.waitForTimeout(300);
  expect((await (await page.request.get('/api/progress')).json())?.appliedIn).toEqual([
    'stone-guardian',
  ]);
  await page.request.delete('/api/progress?lang=en');
});

test('an apply that fails is taken back: the change is the room’s again', async ({ page }) => {
  await fakeBridge(page, true, 1);
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', { data: { room: 'stone-guardian' } });
  await page.goto('/');
  await enterGame(page);
  // The core announces an apply, then says it failed: nothing is saved.
  await page.evaluate(() => (window as any).__reloading());
  await page.evaluate(() => (window as any).__applyAborted());
  await page.waitForTimeout(300);
  expect((await (await page.request.get('/api/progress')).json())?.appliedIn ?? []).toEqual([]);
  // The change is the room's again: applied in place later (Edit-mode), it is
  // saved for it.
  await page.evaluate(() => (window as any).__appliedInPlace());
  await expect
    .poll(async () => (await (await page.request.get('/api/progress')).json())?.appliedIn)
    .toEqual(['stone-guardian']);
  await page.request.delete('/api/progress?lang=en');
});

test('room 1: the room guide says what she learns there, and ticks each step as she does it', async ({
  page,
}) => {
  await page.goto('/');
  await enterGame(page);
  // Continue resumes the room an earlier test left (a lesson room): go to the
  // first room, which has none.
  await goToRoom(page, 1);
  await expect(page.getByText('Welcome to Tweak Quest').first()).toBeVisible();
  const guide = await openGuide(page);
  await expect(guide.getByText('What you learn here')).toBeVisible();
  const walk = guide.getByRole('listitem').filter({ hasText: 'Walk with the arrow keys' });
  await expect(walk).not.toContainText('(done)');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowRight');
  await expect(walk).toContainText('(done)');
  // The Assistant's button: the game cannot see it found - the player ticks it.
  const assistant = guide.getByRole('listitem').filter({ hasText: 'Find the Assistant' });
  await assistant.getByRole('button', { name: 'Found it' }).click();
  await expect(assistant).toContainText('(done)');
});

test('a finished room still offers its room guide, closed', async ({ page }) => {
  await page.request.put('/api/progress?lang=en', {
    data: { room: 'stone-guardian', finished: 'stone-guardian' },
  });
  await page.goto('/');
  await enterGame(page);
  const guide = page.getByRole('region', { name: 'Room #2 guide' });
  await expect(guide.getByText('What you learn here')).toHaveCount(0);
  await guide.getByRole('button', { name: 'Room #2 guide' }).click();
  await expect(guide.getByText('What you learn here')).toBeVisible();
  await page.request.delete('/api/progress?lang=en');
});

test('the first lesson: while the Assistant is still working, no review step yet', async ({
  page,
}) => {
  await fakeBridge(page, true, 2, true);
  await toStoneGuardian(page);
  const hints = await openGuide(page);
  await expect(hints.getByText('The Assistant is working on it')).toBeVisible();
  await expect(hints.getByRole('button', { name: 'Review the changes' })).toHaveCount(0);
  // Asked already: the request's step is ticked (no "Ask for me" any more).
  await expect(hints.getByRole('button', { name: 'Ask for me' })).toHaveCount(0);
  await expect(
    hints.getByRole('listitem').filter({ hasText: 'Open the Assistant with this button' }),
  ).toContainText('(done)');
  // The game saves that the Assistant worked on a change in this room.
  await expect
    .poll(async () => (await (await page.request.get('/api/progress')).json())?.askedIn)
    .toContain('stone-guardian');
});

/**
 * From the title screen of a started game: New game, then Start over.
 */
async function startOver(page: Page) {
  await page.goto('/');
  const title = page.getByRole('dialog', { name: 'Tweak Quest' });
  await title.getByRole('button', { name: 'New game' }).click();
  await title.getByRole('button', { name: 'Start over' }).click();
}

test('New game over a changed game explains the History, and opens it', async ({ page }) => {
  await fakeBridge(page, true, 0, false, true);
  await startOver(page);
  const card = page.getByRole('dialog', { name: 'Your game was changed' });
  await expect(card.getByText('First installed version')).toBeVisible();
  // The progress is reset already: after a restore, the game starts from the
  // first room.
  await expect
    .poll(async () => (await (await page.request.get('/api/progress')).json()) ?? null)
    .toBeNull();
  await page.keyboard.press('Enter');
  await expect(card).toBeHidden();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual(['openSettings:history']);
  // The title screen waits, with Start.
  await expect(
    page.getByRole('dialog', { name: 'Tweak Quest' }).getByRole('button', { name: 'Start' }),
  ).toBeVisible();
});

test('New game over a changed, updated game names the official version to restore', async ({
  page,
}) => {
  await fakeBridge(page, true, 0, false, true, false, null, '1.0.199');
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 2);
  await expect(page.getByText('The stone guardian').first()).toBeVisible();
  await startOver(page);
  const card = page.getByRole('dialog', { name: 'Your game was changed' });
  await expect(card.getByText('“Official version 1.0.199”')).toBeVisible();
  await expect(card.getByText('the game without your changes')).toBeVisible();
  await expect(card.getByText('First installed version')).toHaveCount(0);
});

test('New game over a changed game: "Keep my changes" plays on from the first room', async ({
  page,
}) => {
  await fakeBridge(page, true, 0, false, true);
  await page.goto('/');
  await enterGame(page);
  await goToRoom(page, 2);
  await expect(page.getByText('The stone guardian').first()).toBeVisible();
  await startOver(page);
  const card = page.getByRole('dialog', { name: 'Your game was changed' });
  await card.getByRole('button', { name: 'Keep my changes' }).click();
  await expect(card).toBeHidden();
  await expect(page.getByText('Welcome to Tweak Quest').first()).toBeVisible();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual([]);
});

test('New game over an unchanged game starts over right away', async ({ page }) => {
  await fakeBridge(page, true);
  await page.goto('/');
  await enterGame(page);
  await startOver(page);
  await expect(page.getByRole('dialog', { name: 'Your game was changed' })).toHaveCount(0);
  await expect(page.getByText('Welcome to Tweak Quest').first()).toBeVisible();
});

// Room 6 "The mirror guard": the stylist says the hero needs green hair (her
// bubble's button writes the request) and stops her until the Assistant works
// on a change while the player is in the room (saved with the progress) - then
// laughs: a joke. The bouncer lets nobody in while a change is on its way (the
// Assistant working, or a change waiting for review), nor a hero who no longer
// looks as she came in: only "Discard changes" (or taking an applied change
// back) gets her through.

/**
 * Start the game in room 6: the hero's look as she came in = `look` (undefined:
 * none saved), and `asked` = the Assistant already worked on a change there.
 */
async function toMirrorGuard(page: Page, look?: object, asked = false) {
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', {
    data: { room: 'mirror-guard', look, asked: asked || undefined },
  });
  await page.goto('/');
  await enterGame(page);
  await expect(page.getByText('The mirror guard').first()).toBeVisible();
}

/**
 * Run right for a while; true when the "Room finished" card showed.
 */
async function runRight(page: Page, ms: number): Promise<boolean> {
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(ms);
  await page.keyboard.up('ArrowRight');
  return page.getByText('Room finished').isVisible();
}

test('room 6: as shipped, the stylist stops the hero, and her button writes the request', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await toMirrorGuard(page);
  expect(await runRight(page, 3000)).toBe(false);
  const bubble = page.getByRole('status').filter({ hasText: 'You need green hair' });
  await expect(bubble).toBeVisible();
  await bubble.getByRole('button', { name: 'Give my hero green hair.' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual([
    'summon:Give my hero green hair.',
  ]);
  // Her look as she came in was saved with the room.
  const saved = await (await page.request.get('/api/progress')).json();
  expect(saved.entryLook?.rows?.length).toBe(16);
});

test('room 6: once the request is sent, the stylist laughs and steps aside - the bouncer waits for the change', async ({
  page,
}) => {
  // The Assistant is working on the request.
  await fakeBridge(page, true, 0, true);
  await toMirrorGuard(page);
  await expect
    .poll(async () => (await (await page.request.get('/api/progress')).json())?.askedIn)
    .toEqual(['mirror-guard']);
  // Past the stylist ("it was a joke"), stopped by the bouncer.
  await page.keyboard.down('ArrowRight');
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'When the Assistant is done, say no to the change' }),
  ).toBeVisible();
  await page.waitForTimeout(2500);
  await page.keyboard.up('ArrowRight');
  await expect(page.getByText('Room finished')).toBeHidden();
  await expect(
    page.getByRole('status').filter({ hasText: 'When the Assistant is done, say no to it' }),
  ).toBeVisible();
});

test('room 6: a change waiting for review - the bouncer waits; once discarded, he lets her in', async ({
  page,
}) => {
  await fakeBridge(page, true, 1);
  await toMirrorGuard(page);
  const hints = await openGuide(page);
  await expect(hints.getByText('The bouncer never lets a new look in.')).toBeVisible();
  // Past the stylist: now "Discard changes" is there to press.
  await page.keyboard.down('ArrowRight');
  await expect(
    page.getByRole('status').filter({ hasText: 'Say no to it now: press Discard changes' }),
  ).toBeVisible();
  await page.keyboard.up('ArrowRight');
  expect(await runRight(page, 4000)).toBe(false);
  await expect(
    page.getByRole('status').filter({ hasText: 'Not with that change waiting for you' }),
  ).toBeVisible();
  // Discarded: nothing waits any more and nothing changed - a new page (no
  // change waiting) shows the same game.
  const next = await page.context().newPage();
  await next.goto('/');
  await enterGame(next);
  await expect.poll(() => runRight(next, 1500), { timeout: 15_000 }).toBe(true);
});

test('room 6: the change applied - the bouncer does not recognize her, the hints lead to the history', async ({
  page,
}) => {
  await fakeBridge(page, true);
  await toMirrorGuard(page, { rows: ['.a.', 'aaa'], colors: ['#123456'], trail: [] }, true);
  expect(await runRight(page, 4000)).toBe(false);
  await expect(page.getByRole('status').filter({ hasText: 'doesn’t look like you' })).toBeVisible();
  const hints = await openGuide(page);
  await expect(
    hints.getByText('The change is applied: the bouncer does not recognize you'),
  ).toBeVisible();
  await expect(hints.getByRole('button', { name: 'Tell the Assistant' })).toHaveCount(0);
  await hints.getByRole('button', { name: 'Open the Changes history' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual(['openSettings:history']);
});

// Room 7 "The restless platform": made in two requests - once the first change
// is applied and the room is still not finished, the guide offers the next
// request ("Ask for me"), in the same chat.
test('room 7: after the first change, the guide offers the follow-up request', async ({ page }) => {
  await fakeBridge(page, true, 0, false, true);
  // The first change was made and applied in this room (saved with the
  // progress).
  await page.request.delete('/api/progress?lang=en');
  await page.request.put('/api/progress?lang=en', {
    data: { room: 'restless-platform', applied: true },
  });
  await page.goto('/');
  await enterGame(page);
  await expect(page.getByText('The restless platform').first()).toBeVisible();
  const hints = await openGuide(page);
  await expect(
    hints.getByText('Too fast to ride? Tell the Assistant, in the same chat'),
  ).toBeVisible();
  // The first request is ticked: the only "Ask for me" left is the follow-up's.
  await expect(hints.getByRole('button', { name: 'Ask for me' })).toHaveCount(1);
  await hints.getByRole('button', { name: 'Ask for me' }).click();
  expect(await page.evaluate(() => (window as any).__calls)).toEqual([
    'summon:It’s too fast. Make it slower, so I can ride it.',
  ]);
});

/**
 * The room guide, open: open by default in a room not finished yet - else its
 * button opens it.
 */
async function openGuide(page: Page) {
  const guide = page.getByRole('region', { name: /^Room #\d+ guide$/ });
  await expect(guide).toBeVisible();
  const toggle = guide.getByRole('button', { name: /^(Room #\d+ guide|Still stuck\?)$/ });
  if (await toggle.count()) await toggle.click();
  return guide;
}
