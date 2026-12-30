//==============================================================================
// Unit test for the hero's name read from the app's instructions (heroName.ts):
// the "Hero name:" line of AGENTS.md, however the Assistant wrote it - and the
// shipped AGENTS.md, which holds no name yet.
//==============================================================================

import { afterAll, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { HERO_NAME_MAX, parseHeroName, readHeroName } from './heroName';

const tmpDirs: string[] = [];
afterAll(() => {
  for (const dir of tmpDirs) rmSync(dir, { recursive: true, force: true });
});

describe('parseHeroName', () => {
  it('reads the name on the "Hero name:" line', () => {
    expect(parseHeroName('THE PLAYER\n\nHero name: Dottie\n')).toBe('Dottie');
  });

  it('reads it however the line is written', () => {
    expect(parseHeroName('- **Hero name:** Dottie')).toBe('Dottie');
    expect(parseHeroName("* Hero's name: “Dottie”.")).toBe('Dottie');
    expect(parseHeroName('Hero name = `Dottie the Great`')).toBe('Dottie the Great');
    expect(parseHeroName('- hero name:   Dottie  ')).toBe('Dottie');
    expect(parseHeroName('- Nom de l’héroïne : Zoé')).toBe('Zoé');
    expect(parseHeroName('- Nom du héros : Léo')).toBe('Léo');
    expect(parseHeroName('Hero name：Dottie')).toBe('Dottie');
  });

  it("reads the line an Assistant wrote in the player's language", () => {
    expect(parseHeroName('- Name der Heldin: Zoe')).toBe('Zoe');
    expect(parseHeroName('- **Name des Helden:** „Leo“')).toBe('Leo');
    expect(parseHeroName('Heldenname: Leo')).toBe('Leo');
    expect(parseHeroName('- Nombre de la heroína: Lucía')).toBe('Lucía');
    expect(parseHeroName('- Nombre del héroe: “Mateo”.')).toBe('Mateo');
    expect(parseHeroName('主人公の名前：ドッティ')).toBe('ドッティ');
    expect(parseHeroName('- ヒロインの名前：「さくら」。')).toBe('さくら');
  });

  it('skips a line with no name yet for the next one', () => {
    expect(parseHeroName('Hero name: (none yet)\n主人公の名前：ドッティ')).toBe('ドッティ');
  });

  it('has no name before the player gives one', () => {
    expect(parseHeroName('- Hero name: (none yet)')).toBeNull();
    expect(parseHeroName('- Hero name:')).toBeNull();
    expect(parseHeroName('- Hero name: none')).toBeNull();
    expect(parseHeroName('- Nom de l’héroïne : aucun')).toBeNull();
    expect(parseHeroName('- Name der Heldin: noch keiner')).toBeNull();
    expect(parseHeroName('- Nombre del héroe: todavía ninguno')).toBeNull();
    expect(parseHeroName('主人公の名前：（まだありません）')).toBeNull();
    expect(parseHeroName('主人公の名前：未定')).toBeNull();
    expect(parseHeroName('- Hero name:\nNot a name')).toBeNull();
    expect(parseHeroName('# App instructions\n\nNothing about the hero.')).toBeNull();
  });

  it('cuts a long name', () => {
    const name = parseHeroName(`- Hero name: ${'A'.repeat(50)}`);
    expect(name).toHaveLength(HERO_NAME_MAX);
  });

  it('keeps the name as text (the page shows it as text, never as markup)', () => {
    expect(parseHeroName('- Hero name: <b>Dottie</b>')).toBe('<b>Dottie</b>');
  });
});

describe('readHeroName', () => {
  it('reads AGENTS.md in the app folder (TWEAKABLE_APP_SOURCE_DIR), never in the data folder', () => {
    const before = [process.env.TWEAKABLE_APP_SOURCE_DIR, process.env.TWEAKABLE_APP_DIR];
    const appFolder = mkdtempSync(join(tmpdir(), 'tweakable-app-unit-'));
    const dataFolder = mkdtempSync(join(tmpdir(), 'tweakable-data-unit-'));
    tmpDirs.push(appFolder, dataFolder);
    process.env.TWEAKABLE_APP_SOURCE_DIR = appFolder;
    process.env.TWEAKABLE_APP_DIR = dataFolder;
    try {
      writeFileSync(join(dataFolder, 'AGENTS.md'), 'Hero name: Planted\n');
      expect(readHeroName()).toBeNull();
      writeFileSync(join(appFolder, 'AGENTS.md'), 'THE PLAYER\n\nHero name: Dottie\n');
      expect(readHeroName()).toBe('Dottie');
    } finally {
      if (before[0] === undefined) delete process.env.TWEAKABLE_APP_SOURCE_DIR;
      else process.env.TWEAKABLE_APP_SOURCE_DIR = before[0];
      if (before[1] === undefined) delete process.env.TWEAKABLE_APP_DIR;
      else process.env.TWEAKABLE_APP_DIR = before[1];
    }
  });

  it('on a core before 1.7 (no TWEAKABLE_APP_SOURCE_DIR): AGENTS.md in TWEAKABLE_APP_DIR', () => {
    const before = process.env.TWEAKABLE_APP_DIR;
    const beforeSource = process.env.TWEAKABLE_APP_SOURCE_DIR;
    delete process.env.TWEAKABLE_APP_SOURCE_DIR;
    const dir = mkdtempSync(join(tmpdir(), 'tweakable-app-unit-'));
    tmpDirs.push(dir);
    process.env.TWEAKABLE_APP_DIR = dir;
    try {
      expect(readHeroName()).toBeNull();
      writeFileSync(join(dir, 'AGENTS.md'), 'THE PLAYER\n\nHero name: Dottie\n');
      expect(readHeroName()).toBe('Dottie');
    } finally {
      if (before === undefined) delete process.env.TWEAKABLE_APP_DIR;
      else process.env.TWEAKABLE_APP_DIR = before;
      if (beforeSource !== undefined) process.env.TWEAKABLE_APP_SOURCE_DIR = beforeSource;
    }
  });

  it('as shipped, AGENTS.md has the line - and no name yet', () => {
    const shipped = readFileSync(new URL('../../../AGENTS.md', import.meta.url), 'utf8');
    expect(shipped).toMatch(/^Hero name: \(none yet\)$/m);
    expect(parseHeroName(shipped)).toBeNull();
  });
});
