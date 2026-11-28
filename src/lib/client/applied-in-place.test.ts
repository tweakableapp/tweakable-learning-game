//==============================================================================
// Unit tests: an apply is counted once. The page saves a change applied in
// place (Edit-mode, no page reload) only when the core says it applied one
// (`tweakable:refresh-identity`, relayed as `game:applied-in-place`) - never on
// the app's versions, which the core pushes after EVERY apply: right after a
// reload the page could still see the change pending, and counted it twice.
//==============================================================================

import Module, { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..', '..', '..');

/**
 * Node's module loader. The app has no `electron` package (the core runs it):
 * game.cjs gets a stub, enough to create the game and hand it core commands.
 */
const loader = Module as unknown as { _load: (...a: unknown[]) => unknown };
const load = loader._load;
loader._load = (request: unknown, ...rest: unknown[]) =>
  request === 'electron' ? { app: { on: () => {} } } : load(request, ...rest);

/**
 * game.cjs's createGame, with a fake window that records what the page is
 * sent.
 */
function gameWithPage() {
  const sent: string[] = [];
  const win = { isDestroyed: () => false, webContents: { send: (c: string) => sent.push(c) } };
  const { createGame } = require(path.join(ROOT, 'electron', 'game.cjs'));
  const game = createGame({
    dataDir: ROOT,
    getMainWindow: () => win,
    getServingKind: () => null,
  });
  return { game, sent };
}

describe('an apply made in place', () => {
  it('is told to the page on the core’s refresh-identity, which main.cjs still handles', () => {
    const { game, sent } = gameWithPage();
    expect(game.handleCoreCommand('tweakable:refresh-identity')).toBe(false);
    expect(sent).toEqual(['game:applied-in-place']);
  });

  it('is not told for the official version the core pushes after every apply', () => {
    const { game, sent } = gameWithPage();
    game.handleCoreCommand('tweakable:official 1.0.201');
    expect(sent).not.toContain('game:applied-in-place');
  });

  it('is what the page saves - not the versions push', () => {
    const view = fs.readFileSync(
      path.join(ROOT, 'src', 'lib', 'client', 'GameView.svelte'),
      'utf8',
    );
    expect(view).toContain('tw()?.game?.onAppliedInPlace?.(() => {');
    expect(view).not.toContain('onVersions');
    const preload = fs.readFileSync(path.join(ROOT, 'electron', 'preload.cjs'), 'utf8');
    expect(preload).toMatch(
      /onAppliedInPlace: \(cb\) => ipcRenderer\.on\('game:applied-in-place', \(\) => cb\(\)\)/,
    );
  });
});
