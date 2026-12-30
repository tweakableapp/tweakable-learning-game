//==============================================================================
// sprites.ts - every hand-drawn picture of the game, as text: one character per
// pixel, one string per row.
//
// The characters are the color keys of the active look's palette (looks.ts), so
// the same drawing takes the colors of any look: k outline, g/G grass, d/D/e
// dirt, s/S/x stone, w/W wood, m/M gold, b/B/l the hero's clay, c/C the hero's
// scarf, o/i eyes, f/F foliage, r/y flowers, L lamp glow, h/H skin, p/P pink
// cloth. '.' is transparent.
//
// To change a drawing, edit its rows: every row of a drawing must have the same
// length (a unit test checks it). Trees, bushes, clouds, hills and the sky are
// generated in scenery.ts instead.
//==============================================================================

import type { Label } from '../common/i18n';

export type Grid = readonly string[];

// --- The hero (16 x 16, facing right; flipped when walking left) -------------
// A hero is its head + body (rows 0-11, below) on shared legs (rows 12-15). The
// body box the game collides with is the 8 x 13 block from column 4, row 2
// (HERO_BOX), so every hero keeps that size whatever it wears.
//
// The player plays HERO_ID (the guitar girl); the other HEROES are spare
// outfits. To change how the hero looks: switch HERO_ID to another outfit, edit
// the outfit's rows (hair, dress, guitar...), recolor it in looks.ts (h/H skin,
// p/P dress, W/w hair, m/M guitar - shared with other drawings), or add a new
// outfit and point HERO_ID at it.

export interface HeroVariant {
  id: string;
  name: Label;
  /**
   * Rows 0-11 of the 16 x 16 frame.
   */
  head: Grid;
  /**
   * The color key of the bottom of the body and the legs.
   */
  shade: string;
  /**
   * The color key of the eyes, the frame row the blink closes, and what
   * replaces the eyes then.
   */
  eye: string;
  eyeRow: number;
  blinkTo: string;
  /**
   * Something trailing behind (a scarf end, a tail, long hair): two alternating
   * color keys, the frame column
   * + row of its first pixel (facing right), how much it droops when the hero
   *   is still, how much it rises,
   * and how much it flutters.
   */
  tail: {
    keys: [string, string];
    col: number;
    row: number;
    droop: number;
    rise: number;
    flutter: number;
  } | null;
  /**
   * Playing an instrument (standing on a mushroom - see engine.ts): the hand
   * that strums, as a color key and its two places in the frame, [row, col],
   * down then up. Absent: the hero just sways to the music.
   */
  strum?: { key: string; at: readonly [readonly [number, number], readonly [number, number]] };
  /**
   * The arm the hero points with in the disco pose (when it touches a
   * mushroom - see engine.ts): the frame row of the shoulder, on the body's
   * right edge (column 12, facing right), and the color keys of the sleeve and
   * the hand.
   */
  arm: { row: number; keys: [string, string] };
}

/**
 * The outfit the player plays.
 */
export const HERO_ID = 'guitar';

export const HEROES: readonly HeroVariant[] = [
  {
    id: 'blob',
    name: {
      en: 'Clay blob',
      fr: 'Boule d’argile',
      de: 'Knetklumpen',
      es: 'Bola de plastilina',
      ja: '粘土のかたまり',
    },
    head: [
      '................',
      '................',
      '.....kkkkkk.....',
      '....kllbbbbk....',
      '...kllbbbbbbk...',
      '...klbbbobobk...',
      '...kbbbbobobk...',
      '...kBbbbbbbbk...',
      '...kccccccCck...',
      '..kccCCccccCk...',
      '...kBbbbbbbBk...',
      '...kBBbbbbBBk...',
    ],
    shade: 'B',
    eye: 'o',
    eyeRow: 5,
    blinkTo: 'b',
    tail: { keys: ['c', 'C'], col: 1, row: 9, droop: 0.8, rise: 0, flutter: 1 },
    arm: { row: 8, keys: ['b', 'l'] },
  },
  {
    id: 'sprout',
    name: { en: 'Sprout', fr: 'Pousse', de: 'Keimling', es: 'Brote', ja: '新芽' },
    head: [
      '.....gg..gg.....',
      '....gGGggGGg....',
      '.....kkGGkk.....',
      '....kLLmmmmk....',
      '...kLLmmmmmmk...',
      '...kLmmmomomk...',
      '...kmmmmomomk...',
      '...kMmmmmmrmk...',
      '...kMmmmmmmMk...',
      '...kMmmmmmmMk...',
      '...kMmmmmmmMk...',
      '...kMMmmmmMMk...',
    ],
    shade: 'M',
    eye: 'o',
    eyeRow: 5,
    blinkTo: 'm',
    tail: null,
    arm: { row: 8, keys: ['m', 'g'] },
  },
  {
    id: 'bot',
    name: { en: 'Bot', fr: 'Robot', de: 'Bot', es: 'Bot', ja: 'ロボット' },
    head: [
      '.......r........',
      '.......k........',
      '....kkkkkkkk....',
      '...ksssssssSk...',
      '...kskkkkkkSk...',
      '...kskkckckSk...',
      '...kskkckckSk...',
      '...kskkkkkkSk...',
      '...ksssssssSk...',
      '...kSSScSSSxk...',
      '...kSSSSSSSxk...',
      '...kxSSSSSxxk...',
    ],
    shade: 'x',
    eye: 'c',
    eyeRow: 5,
    blinkTo: 'k',
    tail: null,
    arm: { row: 9, keys: ['S', 's'] },
  },
  {
    id: 'cat',
    name: { en: 'Cat', fr: 'Chat', de: 'Katze', es: 'Gato', ja: 'ネコ' },
    head: [
      '...kk......kk...',
      '...kbk....kbk...',
      '...kbbkkkkbbk...',
      '...kbbbbbbbbk...',
      '...kbbbbbbbbk...',
      '...kbbbbobobk...',
      '...kbbbbobobk...',
      '...kbbbbbbirk...',
      '...kBbbbbbbbk...',
      '...kBbBbbBbbk...',
      '...kBbbbbbbBk...',
      '...kBBbbbbBBk...',
    ],
    shade: 'B',
    eye: 'o',
    eyeRow: 5,
    blinkTo: 'b',
    tail: { keys: ['b', 'B'], col: 2, row: 9, droop: 0, rise: -0.9, flutter: 0.4 },
    arm: { row: 8, keys: ['b', 'b'] },
  },
  {
    // A nod to a certain 1969 album cover: long hair, a pink dress and a
    // sunburst guitar.
    id: 'guitar',
    name: {
      en: 'Guitar girl',
      fr: 'Guitariste',
      de: 'Gitarristin',
      es: 'Chica de la guitarra',
      ja: 'ギターの女の子',
    },
    head: [
      '................',
      '.....kkkkkk.....',
      '....kWWwwwWk....',
      '...kWwwwwwwwk...',
      '..kWWwhhhhhwk...',
      '..kWwwhhohohk...',
      '..kWwwhhohohk...',
      '..kWwWhhhhrhk...',
      '..kWwWWppppPk..m',
      '..kWMmmMWWWWWWWm',
      '..kkmmkmMppPk...',
      '...kMMMMMkpPk...',
    ],
    shade: 'P',
    eye: 'o',
    eyeRow: 5,
    blinkTo: 'h',
    tail: null,
    arm: { row: 8, keys: ['p', 'h'] },
    // The strumming hand, over the guitar's body: down on the strings, then up.
    strum: {
      key: 'h',
      at: [
        [10, 6],
        [9, 6],
      ],
    },
  },
  {
    id: 'wizard',
    name: {
      en: 'Little wizard',
      fr: 'Petit magicien',
      de: 'Kleiner Zauberer',
      es: 'Pequeño mago',
      ja: '小さな魔法使い',
    },
    head: [
      '........kk......',
      '.......kcck.....',
      '......kcccCk....',
      '.....kcyccCk....',
      '....kccccccCk...',
      '..kCCCCCCCCCCCk.',
      '...khhhhhhhhk...',
      '...khhhhohohk...',
      '...kHhhhohohk...',
      '...kccccccCCk...',
      '...kcyccccCCk...',
      '...kCcccccCCk...',
    ],
    shade: 'C',
    eye: 'o',
    eyeRow: 7,
    blinkTo: 'h',
    tail: null,
    arm: { row: 9, keys: ['c', 'h'] },
  },
  {
    id: 'frog',
    name: { en: 'Frog', fr: 'Grenouille', de: 'Frosch', es: 'Rana', ja: 'カエル' },
    head: [
      '................',
      '................',
      '....kkk..kkk....',
      '...kfiokkfiok...',
      '...kffffffffk...',
      '...kfffffffFk...',
      '...kfffffffFk...',
      '...kffkkkkkFk...',
      '...kFfffffFFk...',
      '...kFLLLLLLFk...',
      '...kFLLLLLFFk...',
      '...kFFLLLLFFk...',
    ],
    shade: 'F',
    eye: 'i',
    eyeRow: 3,
    blinkTo: 'k',
    tail: null,
    arm: { row: 8, keys: ['f', 'F'] },
  },
];

/**
 * The shared legs (rows 12-15), drawn with 'B' = the hero's `shade`.
 */
const LEGS_IDLE = ['....kBBBBBBk....', '....kBk..kBk....', '....kkk..kkk....', '................'];
/**
 * Legs apart (walking, falling).
 */
const LEGS_STEP = ['....kBBBBBBk....', '...kBk....kBk...', '...kkk....kkk...', '................'];
/**
 * Legs together (walking, jumping).
 */
const LEGS_TUCK = ['....kBBBBBBk....', '.....kBkkBk.....', '.....kkkkkk.....', '................'];

export interface HeroFrames {
  idle: Grid;
  step: Grid;
  tuck: Grid;
  /**
   * The idle frame with the eyes half closed (a blink every few seconds).
   */
  blink: Grid;
  /**
   * Playing music: the strumming hand down, then up (the idle frame when the
   * hero has no `strum`).
   */
  strumDown: Grid;
  strumUp: Grid;
  /**
   * The disco move (the moment the hero touches a mushroom): the dab - one arm
   * stretched out and up, the other bent across the face, parallel to it. A
   * bigger frame: the 16 x 16 one with DISCO_PAD empty pixels on every side, so
   * the arm can reach out of it.
   */
  discoPose: Grid;
}

/**
 * The empty border around the disco frame (see HeroFrames).
 */
export const DISCO_PAD = 10;

/**
 * The pixels of a straight line from one [row, col] to another, both included.
 */
function line(from: readonly [number, number], to: readonly [number, number]): [number, number][] {
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  const out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const k = steps ? i / steps : 0;
    out.push([
      Math.round(from[0] + (to[0] - from[0]) * k),
      Math.round(from[1] + (to[1] - from[1]) * k),
    ]);
  }
  return out;
}

/**
 * Paint an arm on a padded frame, in rows and columns of the 16 x 16 frame (so
 * it can reach out of it): each pixel of `path`, and the one under it when
 * `thick`; the first `sleeve` pixels in the sleeve color, the rest and the
 * `hand` bare. Outlined where it meets the empty background, and with a dark
 * line under it where it crosses the body or the face, so it shows in front of
 * them.
 */
function paintArm(
  grid: Grid,
  hero: HeroVariant,
  path: readonly (readonly [number, number])[],
  thick: boolean,
  sleeve: number,
  hand: readonly [number, number],
): Grid {
  let out = grid;
  const at = (row: number, col: number) => out[row + DISCO_PAD]?.[col + DISCO_PAD];
  const paint = (row: number, col: number, key: string) => {
    out = withPixel(out, row + DISCO_PAD, col + DISCO_PAD, key);
  };
  const [sleeveKey, skinKey] = hero.arm.keys;
  const pixels: [number, number, string][] = [];
  path.forEach(([row, col], i) => {
    const key = i < sleeve ? sleeveKey : skinKey;
    pixels.push([row, col, key]);
    if (thick) pixels.push([row + 1, col, key]);
  });
  pixels.push([hand[0], hand[1], skinKey]);
  const arm = new Set(pixels.map(([row, col]) => `${row},${col}`));
  const outlines: [number, number][] = [];
  for (const [row, col] of pixels) {
    for (const [r, c] of [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1],
    ] as const) {
      if (arm.has(`${r},${c}`)) continue;
      if (at(r, c) === '.' || (r === row + 1 && at(r, c) !== 'k')) outlines.push([r, c]);
    }
  }
  for (const [row, col] of outlines) paint(row, col, 'k');
  for (const [row, col, key] of pixels) paint(row, col, key);
  return out;
}

/**
 * The disco frame of a hero (see HeroFrames): the dab.
 */
function discoPose(hero: HeroVariant, legs: (rows: string[]) => string[]): Grid {
  const frame = [...hero.head, ...legs(LEGS_STEP)];
  const pad = '.'.repeat(DISCO_PAD);
  const empty = '.'.repeat(frame[0].length + DISCO_PAD * 2);
  let grid: Grid = [
    ...Array<string>(DISCO_PAD).fill(empty),
    ...frame.map((row) => pad + row + pad),
    ...Array<string>(DISCO_PAD).fill(empty),
  ];
  const r = hero.arm.row;
  const eyes = hero.eyeRow;
  // The front arm (facing right: the body's right edge is column 12), stretched
  // out and up.
  grid = paintArm(grid, hero, line([r - 1, 13], [r - 5, 17]), true, 2, [r - 6, 18]);
  // The other arm: from the shoulder out to the elbow behind, then the forearm
  // across the eyes, the hand just past the face.
  const left = frame[r + 1].search(/[^.]/);
  const elbow: [number, number] = [Math.max(r, eyes + 3), left - 1];
  const path = [
    ...line([r + 1, left - 1], elbow),
    ...line([elbow[0] - 1, elbow[1] + 1], [eyes, 12]),
  ];
  grid = paintArm(grid, hero, path, false, path.length, [eyes - 1, 13]);
  return grid;
}

/**
 * Paint one pixel of a frame.
 */
function withPixel(grid: Grid, row: number, col: number, key: string): Grid {
  return grid.map((r, y) => (y === row ? r.slice(0, col) + key + r.slice(col + 1) : r));
}

/**
 * The frames of a hero.
 */
export function heroFrames(hero: HeroVariant): HeroFrames {
  const legs = (rows: string[]) => rows.map((row) => row.replace(/B/g, hero.shade));
  const idle = [...hero.head, ...legs(LEGS_IDLE)];
  return {
    idle,
    step: [...hero.head, ...legs(LEGS_STEP)],
    tuck: [...hero.head, ...legs(LEGS_TUCK)],
    blink: idle.map((row, y) => (y === hero.eyeRow ? row.split(hero.eye).join(hero.blinkTo) : row)),
    strumDown: hero.strum ? withPixel(idle, ...hero.strum.at[0], hero.strum.key) : idle,
    strumUp: hero.strum ? withPixel(idle, ...hero.strum.at[1], hero.strum.key) : idle,
    discoPose: discoPose(hero, legs),
  };
}

/**
 * Where the hero's body sits inside its 16 x 16 frame.
 */
export const HERO_BOX = { x: 4, y: 2, w: 8, h: 13 };

// --- Things standing on the ground (their bottom row touches the ground) -----

/**
 * The stone guardian, a statue on its pedestal with glowing eyes (16 x 32, two
 * tiles high).
 */
export const STATUE: Grid = [
  '................',
  '.....kkkkkk.....',
  '....ksssssSk....',
  '...ksssssssSk...',
  '...kssSSSSSSk...',
  '..ksSxxxxxxSSk..',
  '..ksSxLxxLxSSk..',
  '..ksSxxxxxxSSk..',
  '..kssSxxxxSSSk..',
  '..kssssSSSSSSk..',
  '.kssssssSSSSSSk.',
  '.ksssssssSSSSSk.',
  '.ksssssssSSSSSk.',
  '.ksssssssSSSSxk.',
  '.kssSSSSSSSSSxk.',
  '.kssSSSSSSSSxxk.',
  '.kssSSSSSSSSxxk.',
  '.kssSSSSSSSSxxk.',
  '.kssSSSSSSSSxxk.',
  '.kssSSSSSSSSxxk.',
  '..ksSSSSSSSSxk..',
  '..ksSSSSSSSSxk..',
  '..ksSSSSSSSxxk..',
  '..ksSSSSSSSxxk..',
  '.ksssSSSSSSSxxk.',
  'kkkkkkkkkkkkkkkk',
  'ksssssssssssSSxk',
  'kSSSSSSSSSSSSxxk',
  'kSxSSSxSSSSxSxxk',
  'kxxxxxxxxxxxxxxk',
  'kkkkkkkkkkkkkkkk',
  '................',
];

/**
 * A wooden door in a stone arch (16 x 24) - walking into it leads on.
 */
export const DOOR: Grid = [
  '....kkkkkkkk....',
  '..kksssssssskk..',
  '.ksssskkkksssSk.',
  '.kssskWwwwkssSk.',
  'kssskWwwwwwkssSk',
  'ksskWwwWwwWwkSSk',
  'ksskWwwWwwWwkSxk',
  'ksskWwwWwwWwkSxk',
  'ksSkWwwWwwWwkSxk',
  'ksSkWwwWwwWwkSxk',
  'ksSkWwwWwwWmkSxk',
  'ksSkWwwWwwWMkSxk',
  'ksSkWwwWwwWwkSxk',
  'ksSkMMMMMMMMkSxk',
  'ksSkWwwWwwWwkSxk',
  'ksSkWwwWwwWwkSxk',
  'kSSkWwwWwwWwkSxk',
  'kSSkWwwWwwWwkSxk',
  'kSSkMMMMMMMMkSxk',
  'kSxkWwwWwwWwkxxk',
  'kSxkWwwWwwWwkxxk',
  'kSxkWwwWwwWwkxxk',
  'kxxkWWWWWWWWkxxk',
  'kkkkkkkkkkkkkkkk',
];

/**
 * A padlock (7 x 8) on a door the page keeps shut (room 5's poster, room 13's
 * keypad).
 */
export const PADLOCK: Grid = [
  '..kkk..',
  '.kSSSk.',
  '.kS.Sk.',
  'kkkkkkk',
  'kmmmmMk',
  'kmmkmMk',
  'kMMkMMk',
  'kkkkkkk',
];

/**
 * A wooden sign post (16 x 16) - standing next to it shows its text.
 */
export const SIGN: Grid = [
  '................',
  '................',
  '.kkkkkkkkkkkkkk.',
  '.kwwwwwwwwwwwwk.',
  '.kwWWWwWWwWWWwk.',
  '.kwwwwwwwwwwwwk.',
  '.kwWWwWWWWwWWwk.',
  '.kwwwwwwwwwwwwk.',
  '.kWWWWWWWWWWWWk.',
  '.kkkkkkWWkkkkkk.',
  '......kWWk......',
  '......kWwk......',
  '......kWwk......',
  '......kWwk......',
  '......kWwk......',
  '.....kkkkkk.....',
];

/**
 * The concert's entrance (a door with `look: 'concert'`): the door's stone arch
 * with red stage curtains, tied back in gold (16 x 24), under a LIVE marquee
 * ringed with bulbs (24 x 9; the engine makes the bulbs blink).
 */
export const CONCERT_DOOR: Grid = [
  '....kkkkkkkk....',
  '..kksssssssskk..',
  '.ksssskkkksssSk.',
  '.kssskrPPrkssSk.',
  'kssskrPrrPrkssSk',
  'ksskrPrrrrPrkSSk',
  'ksskrPrrrrPrkSxk',
  'ksskrPrrrrPrkSxk',
  'ksSkrPrrrrPrkSxk',
  'ksSkrPrkkrPrkSxk',
  'ksSkrPrkkrPrkSxk',
  'ksSkrPrkkrPrkSxk',
  'ksSkrPrkkrPrkSxk',
  'ksSkrPrkkrPrkSxk',
  'ksSkmPrkkrPmkSxk',
  'ksSkrPrkkrPrkSxk',
  'kSSkrPrkkrPrkSxk',
  'kSSkrPkkkkPrkSxk',
  'kSSkrPkkkkPrkSxk',
  'kSxkrPkkkkPrkxxk',
  'kSxkrPkkkkPrkxxk',
  'kSxkrPkkkkPrkxxk',
  'kxxkrPkkkkPrkxxk',
  'kkkkkkkkkkkkkkkk',
];
export const MARQUEE: Grid = [
  'kkkkkkkkkkkkkkkkkkkkkkkk',
  'kyMyMyMyMyMyMyMyMyMyMyMk',
  'kMrrirrriiiriririiirrryk',
  'kyrrirrrrirriririrrrrrMk',
  'kMrrirrrrirriririirrrryk',
  'kyrrirrrrirriririrrrrrMk',
  'kMrriiiriiirrirriiirrryk',
  'kMyMyMyMyMyMyMyMyMyMyMyk',
  'kkkkkkkkkkkkkkkkkkkkkkkk',
];

/**
 * The door to the stage, backstage (a door with `look: 'backstage'`): the
 * door's stone arch, a dark door with a gold star (16 x 24).
 */
export const BACKSTAGE_DOOR: Grid = [
  '....kkkkkkkk....',
  '..kksssssssskk..',
  '.ksssskkkksssSk.',
  '.kssskNnnNkssSk.',
  'kssskNnnnnNkssSk',
  'ksskNnnnnnnNkSSk',
  'ksskNnnnmnnNkSxk',
  'ksskNnmmmmmNkSxk',
  'ksSkNnnmmmnNkSxk',
  'ksSkNnnmnmnNkSxk',
  'ksSkNnnnnnnNkSxk',
  'ksSkNnnnnnnNkSxk',
  'ksSkNnnnnnnNkSxk',
  'ksSkNnnnnnmNkSxk',
  'ksSkNnnnnnMNkSxk',
  'ksSkNnnnnnnNkSxk',
  'kSSkNnnnnnnNkSxk',
  'kSSkNnnnnnnNkSxk',
  'kSSkNnnnnnnNkSxk',
  'kSxkNnnnnnnNkxxk',
  'kSxkNnnnnnnNkxxk',
  'kSxkNnnnnnnNkxxk',
  'kxxkNNNNNNNNkxxk',
  'kkkkkkkkkkkkkkkk',
];

/**
 * A lantern on a post (8 x 16).
 */
export const LANTERN: Grid = [
  '..kkkk..',
  '.kMMMMk.',
  'kMmmmmMk',
  '.kLLLLk.',
  '.kLyyLk.',
  '.kLyyLk.',
  '.kLLLLk.',
  'kMmmmmMk',
  '.kkWWkk.',
  '...kWk..',
  '...kWk..',
  '...kWk..',
  '...kWk..',
  '...kWk..',
  '..kkWkk.',
  '.kkkkkk.',
];

/**
 * Our worm (14 x 15) - THE worm shape of Tweakable's running joke (the kit
 * builder's assets/worm/): standing up, head tilted right with two eyes and a
 * smile, the neck curving right, the ringed body coming down, the tail curling
 * up. On the giant banner's concert poster (room 5), and on the crest.
 */
export const WORM: Grid = [
  '.kkkkk........',
  'kpppppk.......',
  'kpopopk.......',
  'kpppppPk......',
  'kpoppoPk......',
  'kppooPPk......',
  '.kkkppPk......',
  '...kpPPk......',
  '..kppPk.......',
  '..kPPpk.......',
  '..kppPk.....k.',
  '..kpPppkk..kpk',
  '...kppPPpkkpPk',
  '....kkppPPpPk.',
  '......kkkkkk..',
];

/**
 * The worm crest (20 x 20): our worm - head up, smiling, its tail curling - on
 * a round gold medallion. It hangs on a wall.
 */
export const CREST: Grid = [
  '.........kk.........',
  '......kkmmmmkk......',
  '....kkkkkkmmmmkk....',
  '...kkpppppkLLLmmk...',
  '..kmkpopopkLLLLmMk..',
  '..kmkpppppPkLLLLMk..',
  '.kmLkpoppoPkLLLLLMk.',
  '.kmLkppooPPkLLLLLMk.',
  '.mmLLkkkppPkLLLLLMM.',
  'kmmLLLLkpPPkLLLLLMMk',
  'kmmLLLkppPkLLLLLLMMk',
  '.mmLLLkPPpkLLLLLLMM.',
  '.kmLLLkppPkLLLLLkMk.',
  '.kmLLLkpPppkkLLkpkk.',
  '..kmLLLkppPPpkkpPk..',
  '..kmmLLLkkppPPpPkk..',
  '...kMMLLLLkkkkkkk...',
  '....kkMMMMMMMMkk....',
  '......kkMMMMkk......',
  '.........kk.........',
];

// --- Backstage (room 6) ------------------------------------------------------

/**
 * The backstage bouncer (16 x 32, two tiles high, facing left): sunglasses, the
 * crew's dark shirt with a gold badge, arms crossed. He holds a copy of the
 * band's poster (engine.ts draws it from the hero's look as she came into his
 * room) and lets in only the guitarist on it.
 */
export const BOUNCER: Grid = [
  '................',
  '................',
  '.....kkkkkk.....',
  '....kuuuuuuk....',
  '...kuuuuuuuuk...',
  '...kuuuuuuuUk...',
  '..kkkkkkkuuUUk..',
  '..kikkkkkkuUUk..',
  '...kkkkkuuuUk...',
  '...kuuuuuuuUk...',
  '...kukkkuuuUk...',
  '....kuuuuuUk....',
  '....kkUuuUkk....',
  '..kknnnnnnnnkk..',
  '.knnnnnnnnnnnNk.',
  'knnnnnnnnnnnnnNk',
  'knNnnnyynnnnnNNk',
  'kuknnnyynnnnnkUk',
  'kukkkkkkkkkkkkUk',
  'kuuuuuuuuuuuuuUk',
  'kUuuuuuuuuuuuUUk',
  'kkknnnnnnnnnnkkk',
  '.knnnnnnnnnnnNk.',
  '.knnnnnnnnnnnNk.',
  '.kkkkkkkkkkkkkk.',
  '.kxxxxxxxxxxxxk.',
  '.kxxxxxkkxxxxxk.',
  '.kxxxxk..kxxxxk.',
  '.kxxxxk..kxxxxk.',
  '.kxxxxk..kxxxxk.',
  'kkkkkkk..kkkkkkk',
  'kkkkkkk..kkkkkkk',
];

/**
 * The backstage stylist (16 x 32, two tiles high, facing left): a hairdresser
 * with a tall purple quiff (a pink streak), a blue smock with a tape measure
 * and a comb in its pocket, a red hair dryer in her hand. She lets nobody
 * through before she has given them a new look (engine.ts: she steps aside once
 * the Assistant has worked on a change in her room).
 */
export const STYLIST: Grid = [
  '....kkkk........',
  '...kvvvvkk......',
  '..kvivvvvvkk....',
  '..kviivvvvvVk...',
  '...kvvvvvvvVVk..',
  '..kvvvpvvvvvVVk.',
  '..kvvpvvvvvvVVk.',
  '..kvvvvkkkvvVVk.',
  '..kvvkkhhhkvVVk.',
  '...kkhhhhhhkVVk.',
  '...khohhhhhkVVk.',
  '..khhhhhhhhkVk..',
  '...khrrhhhhkVk..',
  '....khhhhhkkk...',
  '.....kkhhk......',
  '....kcyyyyck....',
  '..kkkccccyccCk..',
  'krrrrkcccycccCk.',
  'kkrrrhkcccyccCk.',
  '.kkrkkccccyccCk.',
  '...k.kcccccyCCk.',
  '.....kciiiiicCk.',
  '.....kcissicCCk.',
  '.....kciiiiicCk.',
  '.....kccccccCCk.',
  '.....kkkkkkkkkk.',
  '......kxk..kxk..',
  '......kxk..kxk..',
  '......kxk..kxk..',
  '......kxk..kxk..',
  '.....kkkk.kkkk..',
  '.....kkkk.kkkk..',
];

// --- The show (room 15, the finale): the band, the lights, the pyro ---------

/**
 * The Spaggs' singer (16 x 17), the finale: pink hair, a gold crown, a
 * purple sequin dress and a feather boa, at her mic. Her mouth closed
 * (SINGER_B: open - she sings). She faces right; the engine turns her to
 * the hero.
 */
export const SINGER_A: Grid = [
  '.....kmkmkmk....',
  '.....kmmmmmk....',
  '....kPPpppPk....',
  '...kPpppppppk...',
  '..kPPphhhhhpk...',
  '..kPpphhohohkkk.',
  '..kPpphhohohkssk',
  '..kPpPhhhhrhkssk',
  '..kPrbrbrbrbkhxk',
  '..kPpvvvvvvVkkxk',
  '..kPvvyvvvyVkkxk',
  '..kkvvvvvvvVkkxk',
  '...kVvvyvvVVkkxk',
  '....kVVVVVVk.kxk',
  '....kVk..kVk.kxk',
  '....kkk..kkkkxxx',
  '............kkkk',
];

/**
 * The singer, singing: her mouth open (see SINGER_A).
 */
export const SINGER_B: Grid = [
  '.....kmkmkmk....',
  '.....kmmmmmk....',
  '....kPPpppPk....',
  '...kPpppppppk...',
  '..kPPphhhhhpk...',
  '..kPpphhohohkkk.',
  '..kPpphhohohkssk',
  '..kPpPhhhhohkssk',
  '..kPrbrbrbrbkhxk',
  '..kPpvvvvvvVkkxk',
  '..kPvvyvvvyVkkxk',
  '..kkvvvvvvvVkkxk',
  '...kVvvyvvVVkkxk',
  '....kVVVVVVk.kxk',
  '....kVk..kVk.kxk',
  '....kkk..kkkkxxx',
  '............kkkk',
];

/**
 * The Spaggs' bassist (16 x 17), the finale: blue punk hair, shades, a dark
 * jacket and a red bass. She faces right; the engine turns her to the hero.
 */
export const BASSIST: Grid = [
  '.....kckckck....',
  '.....kCcCcCk....',
  '....kCCcccCk....',
  '...kCccccccck...',
  '..kCCchhhhhck...',
  '..kCcchhhhhhk...',
  '..kCcckkkkkkk...',
  '..kCcChkikihk...',
  '..kCcChhhhrhk...',
  '..kCcCCnnnnNkkkk',
  '..kCrrrruuuuuuuk',
  '..kkrrkrrnnNkkk.',
  '...krrrrrknNk...',
  '....kNNNNNNk....',
  '....kNk..kNk....',
  '....kkk..kkk....',
  '................',
];

/**
 * The Spaggs' drum kit (32 x 22), the finale: cymbals, toms, a snare, a floor
 * tom and the bass drum with a heart - the drummer, orange pigtails, peeks
 * over it (her sticks are drawn by the engine).
 */
export const DRUM_KIT: Grid = [
  '.............kkkkkk.............',
  '............kbbBbbBk........k...',
  '...........kBbbbbbbbk...kkkkmkkk',
  '..........kBBbhhhhhbkk.kmmmmMmmm',
  '...k.....kBbbbhhohohkBk.kkkkmkkk',
  'kkkmkkk..kbkbbhhohohkbk....kxk..',
  'mmmMmmmk..kkkbhhhhrhkkk....kxk..',
  'kkkmkkk..kiiiiihhhiiiiik...kxk..',
  '..kxk....kiiiiiyyyiiiiik...kxk..',
  '..kxk....krrrrrrrrrrrrrk...kxk..',
  '..kxk....krrrrriiirrrrrk...kxk..',
  '..kxk.kkkkkriiiiiiiirkk....kxk..',
  '..kxkkssssriiiiiiiiiirkkkkkkxk..',
  '..kxksssssriiippippiiriiiiikxk..',
  '..kxkSSSSSriipppppppiriiiiikxk..',
  '..kxkSSSSSriiipppppiirrrrrrkxk..',
  '..kxkkkxkkriiiipppiiirrrrrrkxk..',
  '..kxk.kxkkriiiiipiiiirrrrrrkxk..',
  '..kxk.kxk.kriiiiiiiirkrrrrrkxk..',
  '..kxk.kxk.krriiiiiirrkrrrrrkxk..',
  '.kkxkkkxk..kkrrrrrrkk.kxkkxkxkk.',
  'kxxxxxkk.....kkkkkk...kxkkxxxxxk',
];

/**
 * A moving stage light (8 x 8), hanging from the truss: its colored beam is
 * drawn by the engine.
 */
export const MOVING_HEAD: Grid = [
  'xxxxxxxx',
  'kxkkkkxk',
  'kxnnnnxk',
  'kxnNNnxk',
  '.knnnnk.',
  '.knnnnk.',
  '.kiiiik.',
  '..kkkk..',
];

/**
 * A pyro jet (10 x 6) at the front of the stage: its flames are drawn by the
 * engine.
 */
export const PYRO_NOZZLE: Grid = [
  '..kxxxxk..',
  '.kkxxxxkk.',
  'knnnnnnnnk',
  'kykykykyk.',
  'knnnnnnnnk',
  'knnnnnnnnk',
];

// --- The stage wings (room 14): road cases, sandbags ------------------------

/**
 * A road case (16 x 16), the '%' tiles: a black flight case with aluminium
 * edges, corner caps and a latch - solid, like stone.
 */
export const TILE_CASE: Grid = [
  'kkkkkkkkkkkkkkkk',
  'ksssSSSSSSSSsssk',
  'ksxsNNNNNNNNsxsk',
  'ksssNNNNNNNNsssk',
  'kSnnnnnnnnnnnnSk',
  'kSNNNNNNNNNNNNSk',
  'kSNNNNssssNNNNSk',
  'kSNNNNskksNNNNSk',
  'kSNNNNssssNNNNSk',
  'kSNNNNNNNNNNNNSk',
  'kSNNNNNNNNNNNNSk',
  'kSNNNNNNNNNNNNSk',
  'ksssNNNNNNNNsssk',
  'ksxsNNNNNNNNsxsk',
  'ksssSSSSSSSSsssk',
  'kkkkkkkkkkkkkkkk',
];

/**
 * A sandbag on its rope (16 x 32), from the stage's fly system: it hangs from
 * the top of its tile, the bag a tile and a half lower.
 */
export const SANDBAG: Grid = [
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '.......Ww.......',
  '......kWWk......',
  '......kWWk......',
  '.....keeedk.....',
  '....keeeeedk....',
  '...keeeeeeedk...',
  '...keeeDeeedk...',
  '...keeeeeeedk...',
  '...keeeeeDedk...',
  '...keeeeeeedk...',
  '....keeeeedk....',
  '....kkkkkkkk....',
  '................',
  '................',
  '................',
];

// --- The stage door (room 13): the graffiti corridor -------------------------

/**
 * The cleaning robot (16 x 16): a round blue robot with googly eyes and a
 * worm-pink antenna, foam at its wheels; two frames (ROBOT_A, ROBOT_B: its
 * light blinks, its eyes look around).
 */
export const ROBOT_A: Grid = [
  '..........k.....',
  '.........kPk....',
  '..........k.....',
  '..........k.....',
  '....kkkkkkkk....',
  '...aakkkakkka...',
  '..kckiiikiiikk..',
  '..kcckiickiick..',
  '.kccciiiciiicck.',
  '.kccckkkckkkcck.',
  '.kCCCCCCCCCCCCk.',
  '.kCCCCCrrCCCCCk.',
  '..kkkkkkkkkkkk..',
  'a..kSk....kSk...',
  'a..kkk....kkk...',
  '................',
];

/**
 * The cleaning robot, its other frame.
 */
export const ROBOT_B: Grid = [
  '..........k.....',
  '.........kpk....',
  '..........k.....',
  '..........k.....',
  '....kkkkkkkk....',
  '...aakkkakkka...',
  '..kckiiikiiikk..',
  '..kccikicikick..',
  '.kccciiiciiicck.',
  '.kccckkkckkkcck.',
  '.kCCCCCCCCCCCCk.',
  '.kCCCCCmmCCCCCk.',
  '..kkkkkkkkkkkk..',
  '...kxk....kxk...',
  'a..kkk....kkk..a',
  '................',
];

/**
 * A vending machine (16 x 32): red, its window full of colorful drinks.
 */
export const VENDING: Grid = [
  '.kkkkkkkkkkkkkk.',
  '.krrrrrrrrrrrrk.',
  '.krkkkkkkkkrrrk.',
  '.krkaaaaaakrrrk.',
  '.krkkakakakNNrk.',
  '.krkmafapakfNrk.',
  '.krkmafapakNNrk.',
  '.krkSSSSSSkNmrk.',
  '.krkkakakakNNrk.',
  '.krkfapacakNNrk.',
  '.krkfapacakrrrk.',
  '.krkSSSSSSkrrrk.',
  '.krkkakakakkkrk.',
  '.krkpacavakrrrk.',
  '.krkpacavakrrrk.',
  '.krkSSSSSSkrrrk.',
  '.krkkakakakrrrk.',
  '.krkcavabakrrrk.',
  '.krkcavabakrrrk.',
  '.krkSSSSSSkrrrk.',
  '.krkkakakakrrrk.',
  '.krkvabamakrrrk.',
  '.krkvabamakrrrk.',
  '.krkSSSSSSkrrrk.',
  '.krrrrrrrrrrrrk.',
  '.krkkkkkkkkkkrk.',
  '.krkNNNNNNNNkrk.',
  '.krkkkkkkkkkkrk.',
  '.krrrrrrrrrrrrk.',
  '.kBBBBBBBBBBBBk.',
  '.krrrrrrrrrrrrk.',
  '.kkkkkkkkkkkkkk.',
];

/**
 * The security guard (16 x 32), asleep on his chair: cap over his eyes, mouth
 * open, legs stretched out.
 */
export const GUARD: Grid = [
  '................',
  '................',
  '................',
  '................',
  '.....kkkkkkk....',
  '.....kCCCCCk....',
  '....kCCCCCCkk...',
  '....khhhhhhk....',
  '....khkkhhhk....',
  '....khhhhhhk....',
  '....khhhkkhk....',
  '.....hhhhhh.....',
  '.....kkkkkk.....',
  '....kkkkkkkk....',
  '...kcccccccck...',
  '...kcccmmccck...',
  '...kcccccccck...',
  '...kcccccccck...',
  '...kcccccccck...',
  '...kcccccccck...',
  '.WWkcccccccck...',
  '.WWkcccccccck...',
  '.WWkkkkkkkkkkkkk',
  '.WWkCCCCCCCCCCCk',
  '.WWkCCCCCCCCCCC.',
  '.WWWWWWWWWW..kkk',
  '.WW......W......',
  '.WW......W......',
  '.WW......W......',
  '..W......W......',
  '..W......W......',
  '..W......W......',
];

/**
 * A neon sign (32 x 16): a guitar drawn in one glowing tube; the engine swaps
 * its color ('p') as it flickers.
 */
export const NEON_GUITAR: Grid = [
  '................................',
  '................................',
  '................................',
  '................................',
  '....ppppp.......................',
  '...p....ppppppp.................',
  '..p......pp...pp................',
  '.p......pp.p...pp...........ppp.',
  '.p....ppp..p....pppppppppppp..p.',
  '.p....pip..p....p.............p.',
  '.p....ppp..p....pppppppppppp..p.',
  '.p......pp.p...pp...........ppp.',
  '..p......pp...pp................',
  '...pp...ppppppp.................',
  '....ppppp.......................',
  '................................',
];

/**
 * Graffiti (8 x 8 each), painted on a graffiti room's wall: a heart.
 */
export const TAG_HEART: Grid = [
  '........',
  '.pp..pp.',
  'pppppppp',
  'pppppppp',
  '.pppppp.',
  '..pppp..',
  '...pp...',
  '........',
];

/**
 * Graffiti: a star.
 */
export const TAG_STAR: Grid = [
  '...m....',
  '...m....',
  '.mmmmmm.',
  '..mmmm..',
  '..m..m..',
  '.m....m.',
  '........',
  '........',
];

/**
 * Graffiti: a lightning bolt.
 */
export const TAG_BOLT: Grid = [
  '....cc..',
  '...cc...',
  '..cc....',
  '.cccccc.',
  '....cc..',
  '...cc...',
  '..c.....',
  '........',
];

/**
 * Graffiti: our worm.
 */
export const TAG_WORM: Grid = [
  '........',
  '.f......',
  'fff.....',
  '.ff..ff.',
  '..ffffff',
  '.....ff.',
  '........',
  '........',
];

// --- The stage door (room 13) -----------------------------------------------

/**
 * The stage door's keypad (16 x 16), on the wall beside it: a dark panel,
 * twelve keys, its light red - the door locked.
 */
export const KEYPAD_LOCKED: Grid = [
  '................',
  '...kkkkkkkkkk...',
  '...knrrrrrrnk...',
  '...knNNNNNNnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knnnnnnnnk...',
  '...kkkkkkkkkk...',
  '................',
];

/**
 * The keypad with tonight's code typed in: its light green.
 */
export const KEYPAD_OPEN: Grid = [
  '................',
  '...kkkkkkkkkk...',
  '...knffffffnk...',
  '...knNNNNNNnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knsnsnsnnk...',
  '...knnnnnnnnk...',
  '...knnnnnnnnk...',
  '...kkkkkkkkkk...',
  '................',
];

/**
 * The steel stage door (16 x 24, a door's look 'steel'): brushed steel, a
 * small window, a push bar, hazard stripes at its foot.
 */
export const STEEL_DOOR: Grid = [
  '.kkkkkkkkkkkkkk.',
  '.kSSSSsSSSSSSsk.',
  '.kSSSsSSSSSSsSk.',
  '.kSSskkkkkksSSk.',
  '.kSsSkAAAAkSSSk.',
  '.ksSSkaaaakSSSk.',
  '.kSSSkaaaakSSSk.',
  '.kSSSkkkkkkSSSk.',
  '.kSSSSsSSSSSSsk.',
  '.kSSSsSSSSSSsSk.',
  '.kSSsSSSSSSsSSk.',
  '.kSsSSSSSSsSSSk.',
  '.kkxxxxxxxxxxkk.',
  '.kkkkkkkkkkkkkk.',
  '.kSSSSSsSSSSSSk.',
  '.kSSSSsSSSSSSsk.',
  '.kSSSsSSSSSSsSk.',
  '.kSSsSSSSSSsSSk.',
  '.kSsSSSSSSsSSSk.',
  '.ksSSSSSSsSSSSk.',
  '.kkkmmkkmmkkmmk.',
  '.kmmkkmmkkmmkkk.',
  '.kSSSSsSSSSSSsk.',
  '.kkkkkkkkkkkkkk.',
];

/**
 * The security desk (32 x 32): two CCTV screens on a wooden desk, a yellow
 * sticky note.
 */
export const SECURITY_DESK: Grid = [
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '...kkkkkkkkkkkk..kkkkkkkkkkkk...',
  '...kAAAAAAAAAAk..kFFFFFFFFFFk...',
  '...kaaaaaaaaaak..kffffffffffk...',
  '...kAAAkkAAAAAk..kFFFFFFFFFFk...',
  '...kaaaaaaaaaak..kfffkkfffffk...',
  '...kAAAAAAAAAAk..kFFFFFFFFFFk...',
  '...kaaaaaaaaaak..kffffffffffk...',
  '...kAAAAAAAAAAk..kFFFFFFFFFFk...',
  '...kaaaaaaaaaak..kffffffffffk...',
  '...kkkkkkkkkkkkkkkkkkkkkkkkkk...',
  '........xx....kmmmk...xx........',
  '........xx....kmmmk...xx........',
  '......kkkkkk..kkkkk.kkkkkk......',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  'kuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuk',
  'kuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuk',
  'UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kUk.......................kUk.',
  '..kUk.......................kUk.',
  '..kUk.......................kUk.',
  '..kUk.......................kUk.',
  '..kUk.......................kUk.',
];

/**
 * The network cabinet (16 x 32): a dark cabinet full of network boxes, their
 * lights blinking (two frames: CABINET_A, CABINET_B), cables out of its top.
 */
export const CABINET_A: Grid = [
  '.....k..c..k....',
  '.....k..c..k....',
  '.....k..c..k....',
  '..kkkkkkkkkkkk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknfnmnnnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknnnfnmnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknnnnnfnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknmnnnnnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknfnmnnnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknnnfnmnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kkkkkkkkkkkk..',
];

/**
 * The network cabinet, its lights' other frame.
 */
export const CABINET_B: Grid = [
  '.....k..c..k....',
  '.....k..c..k....',
  '.....k..c..k....',
  '..kkkkkkkkkkkk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknnnnnfnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknmnnnnnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknfnmnnnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknnnfnmnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknnnnnfnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNknmnnnnnNk..',
  '..kNnnnnnnnnNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kNNNNNNNNNNk..',
  '..kkkkkkkkkkkk..',
];

// --- The costume workshop (room 12) -----------------------------------------

/**
 * Wood (16 x 16), for the '=' tiles of a costume workshop (a room with
 * `workshop: true`): long floorboards, a light edge on each.
 */
export const TILE_WOOD: Grid = [
  'eeeeeeeeeeeeeeee',
  'wwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwww',
  'WWWWWWWWWWWWWWWW',
  'eeeeeeeeeeeWeeee',
  'wwwwwwwwwwwWwwww',
  'wwwwwwwwwwwWwwww',
  'WWWWWWWWWWWWWWWW',
  'eeeeeeeeeeeeeeee',
  'wwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwww',
  'WWWWWWWWWWWWWWWW',
  'eeeWeeeeeeeeeeee',
  'wwwWwwwwwwwwwwww',
  'wwwWwwwwwwwwwwww',
  'WWWWWWWWWWWWWWWW',
];

/**
 * A warm lamp (16 x 16) hanging from the ceiling on its cord: a yellow
 * shade, the bulb glowing under it.
 */
export const LAMP: Grid = [
  '.......kk.......',
  '.......kk.......',
  '.......kk.......',
  '.......kk.......',
  '......kkkk......',
  '.....kMMMMk.....',
  '....kMmmmmMk....',
  '...kMmmmmmmMk...',
  '..kMmmmmmmmmMk..',
  '..kkkkkkkkkkkk..',
  '.....kLLLLk.....',
  '......kLLk......',
  '.......kk.......',
  '................',
  '................',
  '................',
];

/**
 * A clothes rack (32 x 32) full of stage costumes on hangers: a red dress, a
 * blue jacket, a yellow shirt, a pink gown.
 */
export const RACK: Grid = [
  '................................',
  '................................',
  '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
  '.kssssssssssssssssssssssssssssk.',
  '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
  '.kxk...k.....k.....k....k...kxk.',
  '.kxk.kkkkk.kkkkk.kkkkkkkkkk.kxk.',
  '.kxk..krk.kccccCkmmmmMkkpk..kxk.',
  '.kxk.krrBkcccccckmmmmMkppPk.kxk.',
  '.kxk.krmBkccckcckmmkmMkpmPk.kxk.',
  '.kxk.krrBkcickcikmmmmMkppPk.kxk.',
  '.kxk.krrBkccckcckmmmmMkppPk.kxk.',
  '.kxk.kirBkccckcckmmkmMkipPk.kxk.',
  '.kxk.krrBkccckcckmmmmkppppPkkxk.',
  '.kxkkrrrrkccckcckmmmmkppppPkkxk.',
  '.kxkkrrrikccckcckmmkmkpppiPkkxk.',
  '.kxkkrrrrkccckcckmmmmkppppPkkxk.',
  '.kxkrrrrrkccckcckmmmkppppppPkxk.',
  '.kxkrrrrrkccckcckkkkkppppppPkxk.',
  '.kxkrrrrrkccckccCk..kppppppPkxk.',
  '.kxkrrrrrrkcckcCk...kppppppPkxk.',
  '.kxkrrrrrrkkkkkkk...kppppppPkxk.',
  '.kxkrrrrrrBk........kppppppPkxk.',
  '.kxkrrrrrrBk........kppppppPkxk.',
  '.kxkkkkkkkkk........kppppppPkxk.',
  '.kxk................kppppppPkxk.',
  '.kxk................kppppppPkxk.',
  '.kxk................kkkkkkkkkxk.',
  '.kxk........................kxk.',
  '.kxk........................kxk.',
  'kkkkk......................kkkkk',
  '.k.k........................k.k.',
];

/**
 * A dressmaker's dummy (16 x 32) on its stand, wearing a purple sequined
 * costume being made, a gold belt.
 */
export const DRESS_FORM: Grid = [
  '................',
  '.......kk.......',
  '......kwwk......',
  '.......kk.......',
  '.....kkkkkk.....',
  '....kvvvvvvk....',
  '...kvvvvvvvvk...',
  '...kvVvvvvVvk...',
  '...kvvvivvvvk...',
  '....kvvvvvvk....',
  '....kvvvvvik....',
  '.....kvvvvk.....',
  '....kmmmmmmk....',
  '....kvvvvvvk....',
  '...kvvvivvvvk...',
  '...kvvvvvvVvk...',
  '..kvvVvvvvvvvk..',
  '..kvvvvvvivvvk..',
  '.kvvvvvvvvvVvvk.',
  '.kkkkkkkkkkkkkk.',
  '......kxk.......',
  '......kxk.......',
  '......kxk.......',
  '......kxk.......',
  '......kxk.......',
  '......kxk.......',
  '......kxk.......',
  '......kxk.......',
  '......kxk.......',
  '...kWWWWWWWWk...',
  '..kWWkkkkkkWWk..',
  '..kkk......kkk..',
];

/**
 * A sewing table (32 x 16): a white sewing machine on a wooden table, blue
 * fabric under its needle, a pink spool.
 */
export const SEWING: Grid = [
  '.....................k..........',
  '.......kkkkkkkkkkkkk.kk.........',
  '.......kaaaaaaaaaaik.pP.........',
  '.......kiiiiiiiiiiik.kk.........',
  '.......kkkkkkkkkkiik............',
  '........kS......kiik............',
  '........kS......kiik............',
  '......k.kx......kiik..k.........',
  '...ccckkkkkkkkkkkkkkkkcccccc....',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  'kwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwk',
  'kWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kWk.......................kWk.',
  '..kWk.......................kWk.',
  '..kWk.......................kWk.',
];

/**
 * Rolls of fabric (32 x 16), seen from their ends, piled on a shelf: pink,
 * blue, green, and yellow and purple on top.
 */
export const FABRIC: Grid = [
  '........kkkkk....kkkkk..........',
  '.......kkmmmkk..kkvvvkk.........',
  '......kkmmmmmkkkkvvvvvkk........',
  '......kmmmmmmmkkvvvvvvvk........',
  '......kmMmkmMmkkvVvkvVvk........',
  '......kmMmmmMmkkvVvvvVvk........',
  '......kkmMMMmkkkkvVVVvkk........',
  '....kkkkkmmmkkkkkkvvvkkkkkk.....',
  '...kkpppkkkkkkccckkkkkkfffkk....',
  '..kkpppppkkkkccccckkkkfffffkk...',
  '..kpppppppkkccccccckkfffffffk...',
  '..kpPpkpPpkkcCckcCckkfFfkfFfk...',
  '..kpPpppPpkkcCcccCckkfFfffFfk...',
  '..kkpPPPpkkkkcCCCckkkkfFFFfkk...',
  '...kkpppkk..kkccckk..kkfffkk....',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
];

/**
 * The dress check at the stage door (16 x 32), shut: a red light over a
 * turnstile, its red-and-white barrier arm across the way.
 */
export const TURNSTILE_SHUT: Grid = [
  '................',
  '....kkkkkkkk....',
  '...kSSSSSSSSk...',
  '...kSrLrrrrSk...',
  '...kSrrrrrrSk...',
  '...kSrrrrBBSk...',
  '...kSSSSSSSSk...',
  '....kkkkkkkk....',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '.....kkkkkk.....',
  'kkkkkkSSSSk.....',
  'kriirrSSSSk.....',
  'kkkkkkkkkkk.....',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '...kkkkkkkkkk...',
  '...kxxxxxxxxk...',
  '...kxxxxxxxxk...',
  '...kkkkkkkkkk...',
];

/**
 * The dress check, open: its light green, the barrier arm down.
 */
export const TURNSTILE_OPEN: Grid = [
  '................',
  '....kkkkkkkk....',
  '...kSSSSSSSSk...',
  '...kSfLffffSk...',
  '...kSffffffSk...',
  '...kSffffFFSk...',
  '...kSSSSSSSSk...',
  '....kkkkkkkk....',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '......kxsk......',
  '.....kkkkkk.....',
  '.....kSSSSk.....',
  '.....kSSSSk.....',
  '.....kkkkkk.....',
  '......kxskrk....',
  '......kxskrk....',
  '......kxskik....',
  '......kxskik....',
  '......kxskrk....',
  '......kxskrk....',
  '......kxskik....',
  '......kxskik....',
  '......kxskrk....',
  '......kxskkk....',
  '...kkkkkkkkkk...',
  '...kxxxxxxxxk...',
  '...kxxxxxxxxk...',
  '...kkkkkkkkkk...',
];

/**
 * The costume designer's drawing of the hero's stage outfit (16 x 16, the size
 * of a hero frame, facing right): the guitar girl with green hair and a long
 * pink stage dress, flared down to her feet, with white sparkles, her gold
 * guitar as always. It is NOT an
 * outfit the hero wears (that is HEROES + HERO_ID above): it is the picture on
 * the designer's easel, and the one the room's "Save the drawing" button saves
 * as a file for the player to give the Assistant
 * (src/lib/client/drawing-picture.svelte.ts).
 */
export const STAGE_DRAWING: Grid = [
  '................',
  '.....kkkkkk.....',
  '....kGGgggGk....',
  '...kGgggggggk...',
  '..kGGghhhhhgk...',
  '..kGgghhohohk...',
  '..kGgghhohohk...',
  '..kGgGhhhhrhk...',
  '..kGgGGpippPk..m',
  '..kGMmmMWWWWWWWm',
  '..kkmmkmMppPk...',
  '...kMMMMMkpPk...',
  '...kppppppPPk...',
  '..kppppipppPPk..',
  '..kkkkkkkkkkkk..',
  '....kk....kk....',
];

/**
 * The costume designer's easel (24 x 32): a sheet of paper on a wooden easel,
 * the drawing of the stage outfit on it (STAGE_DRAWING, at the paper's middle).
 */
export const EASEL: Grid = (() => {
  const paper = ['kkkkkkkkkkkkkkkkkkkkkkkk'];
  for (let y = 0; y < 18; y++) {
    const row = STAGE_DRAWING[y - 1] ?? '................';
    const inner = y === 0 || y === 17 ? '................' : row;
    paper.push('k' + 'iii' + inner.replace(/\./g, 'i') + 'iii' + 'k');
  }
  paper.push('kkkkkkkkkkkkkkkkkkkkkkkk');
  const legs = [
    '...kWWkkkkkkkkkkkkkWWk..',
    '...kwWk....kwk....kwWk..',
    '..kwWk.....kwk.....kwWk.',
    '..kwWk.....kwk.....kwWk.',
    '..kwWk.....kwk.....kwWk.',
    '..kwWk.....kwk.....kwWk.',
    '.kwWk......kwk......kwWk',
    '.kwWk......kwk......kwWk',
    '.kwWk......kwk......kwWk',
    'kwWk.......kwk.......kwW',
    'kWWk.......kWk.......kWW',
    'kkk........kkk........kk',
  ];
  return [...paper, ...legs];
})();

/**
 * The costume designer (16 x 32, two tiles high, facing left): dark hair in a
 * bun with a pencil through it, a black turtleneck, a yellow tape measure
 * around her neck, a pencil in her hand. She drew the hero's stage outfit (the
 * EASEL beside her) and offers it as a file, to give the Assistant.
 */
export const DESIGNER: Grid = [
  '................',
  '.......kkkk.....',
  '......knnnNk.m..',
  '......knnNNkmk..',
  '.......kkkkmk...',
  '.....kkknnnkk...',
  '....knnnnnnnNk..',
  '...knnnkkkknNNk.',
  '...knkkhhhhknNk.',
  '...kkhhhhhhhkNk.',
  '...khohhhhhhkNk.',
  '..khhhhhhhhhkk..',
  '...khrrhhhhhk...',
  '....khhhhhhk....',
  '.....kkhhkk.....',
  '....knnnnnk.....',
  '..kkknmnnnnmNk..',
  '.kyyyhknnmnnmNk.',
  '..kkkkknnmnnmNk.',
  '.....knnnmnnmNk.',
  '.....knnnnnnmNk.',
  '.....knnnnnnnNk.',
  '.....knrirnnnNk.',
  '.....knnnnnnnNk.',
  '.....kNNNNNNNNk.',
  '.....kkkkkkkkkk.',
  '......kxk..kxk..',
  '......kxk..kxk..',
  '......kxk..kxk..',
  '......kxk..kxk..',
  '.....kkkk.kkkk..',
  '.....kkkk.kkkk..',
];

// --- The stage wings (room 14) -----------------------------------------------

/**
 * The band's sound engineer (16 x 32, two tiles high, facing left): a green
 * beanie, a beard, his headphones around his neck, the crew's dark shirt with
 * our worm on it, jeans. He announces the band, and the hero by her name - the
 * "Hero name:" line of AGENTS.md (engine.ts: the stage curtain rises once he
 * has announced her).
 */
export const SOUND_ENGINEER: Grid = [
  '................',
  '................',
  '.....kkkkkk.....',
  '....kffffffk....',
  '...kfFfFfFfFk...',
  '...kfFfFfFfFk...',
  '...kkkkkkkkkk...',
  '...kuuuuuuuuk...',
  '...kouuuuuuuk...',
  '..kuuuuuuuuUk...',
  '...kuuuuuuuUk...',
  '...kWWWuuuWWk...',
  '...kWrrWWWWWk...',
  '....kWWWWWWk....',
  '.....kWWWWk.....',
  '..knnkkuuUkknnk.',
  '..knxnkkkkknxnk.',
  '..kkkxxxxxxxkkk.',
  '.knnnnnnnnnnnnNk',
  'knnnnnpppnnnnnNk',
  'knnnnpiopnnnnnNk',
  'kuknnpppppnnnkuk',
  'kuknnnppnnnnnkuk',
  'kUknnnnnnnnnnkUk',
  'kkknnnnnnnnnnkkk',
  '...kCCCCCCCCCk..',
  '...kCCCCCCCCCk..',
  '...kCCCk.kCCCk..',
  '...kCCCk.kCCCk..',
  '...kCCCk.kCCCk..',
  '..kkkkkk.kkkkkk.',
  '..kkkkkk.kkkkkk.',
];

/**
 * The sound engineer's mixing desk (32 x 16, two tiles wide, on two legs): a
 * sloped panel of faders under a row of knobs and colored lights.
 */
export const MIXING_DESK: Grid = [
  '................................',
  '................................',
  '................................',
  '..........kkkkkkkkkkkkkkkkkkkkkk',
  '.......kkkxxxxxxxxxxxxxxxxxxxxxk',
  '....kkkxxxkfkikrkykfkikrkykfkxxk',
  '..kkxxxxxxxxxxxxxxxxxxxxxxxxxxxk',
  'kkxkkxkkxkkxkkxkkxkkxkkxkkxkkxSk',
  'kxxkkxkixkkxkkxkixkkxkkxkkxkixSk',
  'kxxkixkkxkixkkxkkxkkxkixkkxkkxSk',
  'kxxkkxkkxkkxkixkkxkixkkxkixkkxSk',
  'kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..knk......................knk..',
  '..knk......................knk..',
  '.kkkkk....................kkkkk.',
];

// --- The orchestra pit (room 9) ---------------------------------------------

/**
 * The worm orchestra down in the orchestra pit (16 x 16 each): our worms, only
 * their heads and instruments poking up from the bottom of the room - a gold
 * tuba, a violin with its bow, a red drum with its sticks. Drawn by engine.ts
 * for an 'orchestra' thing, bobbing on the beat, music notes rising.
 */
export const PIT_TUBA: Grid = [
  '.kkkkk..........',
  'kpppppk...kkkkk.',
  'kpopopk..kmmmmMk',
  'kpppppPk.kmkkkMk',
  'kpoppoPk.kmmmmMk',
  'kppooPPk..kmmMk.',
  '.kkppPPk...kmk..',
  '..kpPPkkkkkmmk..',
  '..kpPkmmmmmmMk..',
  '..kppkmMMMMMMk..',
  '..kpPkkmmmmMk...',
  '..kppPkkkkkk....',
  '..kpPPk.........',
  '..kppPk.........',
  '..kpPPk.........',
  '..kppPk.........',
];
export const PIT_VIOLIN: Grid = [
  '.kkkkk......k...',
  'kpppppk....k....',
  'kpopopk...k.....',
  'kpppppPk.k......',
  'kpoppoPkk.......',
  'kppooPkWWk......',
  '.kkkpkWwwWk.....',
  '...kkWwkkwWk....',
  '..kpkWwwwwWk....',
  '..kpPkWwwWk.....',
  '..kppPkWWk......',
  '..kpPPkkk.......',
  '..kppPk.........',
  '..kpPPk.........',
  '..kppPk.........',
  '..kpPPk.........',
];
export const PIT_DRUM: Grid = [
  '.k..........k...',
  '..k..kkkkk.k....',
  '...kkpppppk.....',
  '...kpopopk......',
  '...kpppppPk.....',
  '...kpoppoPk.....',
  '..kkpooPPkkk....',
  '.kiiiiiiiiiik...',
  'kiiiiiiiiiiiik..',
  'krriiiiiiiirrk..',
  'krrrrrrrrrrrrk..',
  'kryryryryryrrk..',
  'krrrrrrrrrrrrk..',
  'krrrrrrrrrrrrk..',
  '.kkkkkkkkkkkk...',
  '..kpPPk.........',
];

// --- The dressing room (room 8) ----------------------------------------------

/**
 * The band's tour manager (16 x 32, two tiles high, facing left): a red cap, a
 * headset with its microphone, the crew's dark shirt with a pass on a lanyard,
 * a clipboard. Nobody goes on stage before a save point is on the photo wall
 * (engine.ts: solid until the player has bookmarked a version in the Changes
 * history).
 */
export const MANAGER: Grid = [
  '................',
  '................',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krrrrrrrrk...',
  '.kkkkkkkrrrrrk..',
  '...khhhhhkkWWk..',
  '...khhhhhhhkWk..',
  '...kohhhhhhkcck.',
  '..kchhhhhhhhkck.',
  '..kchhhhhhhHkk..',
  '..kcrrhhhhhHk...',
  '...kkkhhhhHk....',
  '.....kkhhHkk....',
  '..kknnnnnnnnkk..',
  '.knnnnnnnnnnnNk.',
  'knnkkkkkkknnnnNk',
  'knkWWmmWWkynnnNk',
  'knkWiiiiWkynnnNk',
  'khkWikkiWkiinnNk',
  'khkWiiiiWkiinnNk',
  'khkWikkiWknnnnNk',
  'kHkWiiiiWknnnNNk',
  'kkkWWWWWWknnnnkk',
  '.kkkkkkkkknnnNk.',
  '.kkkkkkkkkkkkkk.',
  '.kxxxxxxxxxxxxk.',
  '.kxxxxxkkxxxxxk.',
  '.kxxxxk..kxxxxk.',
  '.kxxxxk..kxxxxk.',
  'kkkkkkk..kkkkkkk',
  'kkkkkkk..kkkkkkk',
];

/**
 * The band's photo wall (48 x 20): a cork board in a wooden frame, three photos
 * pinned on it (the band before other shows: the guitarist, our worm on stage,
 * the guitarist with the bouncer) and an empty slot, dashed (columns 36-44,
 * rows 5-15) - where engine.ts pins PHOTO_NEW once the player has bookmarked a
 * version (a save point).
 */
export const PHOTO_WALL: Grid = [
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  'kWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWk',
  'kWeeeeeedeeeeeeeeeedeeeeeeeeeedeeeeeeeeeedeeeeWk',
  'kWedeeeeeeeeeedeeeeeeeeeedeeeeeeeeeedeeeeeeeeeWk',
  'kWeeeeeredeeeeeeeeredeeeeeeeeredeeeeeeeeredeeeWk',
  'kWekkkkkkkkkeekkkkkkkkkeekkkkkkkkkeekdkekekekeWk',
  'kWekaaaaaaakeekNmNNNmNkeekAAAAAAAkeeeeeeeeedeeWk',
  'kWekaaWWWaakeekNNiNiNNkeekAWWAuuAkeekedeeeeekeWk',
  'kWekaWhhhWakeekNNNNppNkeekWhhAuuAkeeeeeeeeeedeWk',
  'kWekaWohhWakeekNNNpopNkeekWohAuoAkeekeedeeeekeWk',
  'kWekaWhhhWakdekNNNNpPNkdekAhhAuuAkdeeeeeeeeeedWk',
  'kWekaapppaakeekNNNppNNkeekppAnnnAkeekeeedeeekeWk',
  'kWdkampppmakedkNNpPNNNkedkppAnnnAkedeeeeeeeeeeWk',
  'kWekaPpppPakeekxxxxxxxkeekPPAnNnAkeekeeeedeekeWk',
  'kWekiiiiiiikeekiiiiiiikeekiiiiiiikeedeeeeeeeeeWk',
  'kWekkkkkkkkkeekkkkkkkkkeekkkkkkkkkeekekekekekeWk',
  'kWeedeeeeeeeeeedeeeeeeeeeedeeeeeeeeeedeeeeeeeeWk',
  'kWeeeeeeeedeeeeeeeeeedeeeeeeeeeedeeeeeeeeeedeeWk',
  'kWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
];

/**
 * The photo pinned in the photo wall's empty slot (9 x 11): the guitarist
 * tonight, and a gold star - the bookmark.
 */
export const PHOTO_NEW: Grid = [
  'kkkkkkkkk',
  'kvvvvvmvk',
  'kvvWWWmmk',
  'kvWhhhWvk',
  'kvWohhWvk',
  'kvWhhhWvk',
  'kvvpppvvk',
  'kvmpppmvk',
  'kvPpppPvk',
  'kiiiiiiik',
  'kkkkkkkkk',
];

/**
 * A dressing-room mirror on its stand (20 x 30): a gold frame ringed with
 * bulbs, the glass in the middle (columns 4-15, rows 4-21). The hero standing
 * in front of it shows in the glass (engine.ts).
 */
export const MIRROR: Grid = [
  '.kkkkkkkkkkkkkkkkkk.',
  'kmimmmimmmmimmmimmMk',
  'kmmmmmmmmmmmmmmmmmMk',
  'kmmkkkkkkkkkkkkkkmMk',
  'kmmkaaaaaaaaaaaakmMk',
  'kimkaaaaiaaaaaaakmik',
  'kmmkaaaiaaiaaaaakmMk',
  'kmmkaaiaaiaaaaaakmMk',
  'kmmkaiaaiaaaaaaakmMk',
  'kimkaaaiaaaaaaaakmik',
  'kmmkaaaaaaaaaaaakmMk',
  'kmmkaaaaaaaaaaaakmMk',
  'kmmkaaaaaaaaaaaakmMk',
  'kimkaaaaaaaaaaaakmik',
  'kmmkaaaaaaaaaaaakmMk',
  'kmmkaaaaaaaaaaaakmMk',
  'kmmkaaaaaaaaaaaakmMk',
  'kimkaaaaaaaaaaaakmik',
  'kmmkaaaaaaaaaaaAkmMk',
  'kmmkaaaaaaaaaaAAkmMk',
  'kmmkaaaaaaaaaAAAkmMk',
  'kimkaaaaaaaaAAAAkmik',
  'kmmkkkkkkkkkkkkkkmMk',
  'kmmmmmmmmmmmmmmmmmMk',
  'kMiMMMiMMMMiMMMiMMMk',
  '.kkkkkkkkkkkkkkkkkk.',
  '.....kWk....kWk.....',
  '.....kWk....kWk.....',
  '.....kWk....kWk.....',
  '....kkkkk..kkkkk....',
];

/**
 * A string of bulbs (48 x 8) hanging under a ceiling - a sagging wire, a bulb
 * every 6 pixels, red, yellow, blue, green and pink in turn (engine.ts makes
 * them twinkle).
 */
export const GARLAND: Grid = [
  'kkk..........................................kkk',
  '...kkkkk................................kkkkkk..',
  '...k....kkkkkkk..................kkkkkkk....kck.',
  '..krk....k.....kkkkkkkkkkkkkkkkkkk.....k....kck.',
  '..krk...kyk....k.....k.....k....krk...kyk....k..',
  '...k....kyk...kck...kfk...kpk...krk...kyk.......',
  '.........k....kck...kfk...kpk....k.....k........',
  '...............k.....k.....k....................',
];

/**
 * The Spaggs' tour poster (16 x 22), hung on a wall: a pink title band and
 * the drummer, orange pigtails, on yellow.
 */
export const BAND_POSTER: Grid = [
  'kkkkkkkkkkkkkkkk',
  'kPPPPPPPPPPPPPPk',
  'kPiPiPiPiPiPiPPk',
  'kPPPPPPPPPPPPPPk',
  'kyyyyyyyyyyyyyyk',
  'kyyyyyyyyyyyyyyk',
  'kyyyyyyyyyyyyyyk',
  'kyyyykkkkkkyyyyk',
  'kyyykbbBbbBkyyyk',
  'kyykBbbbbbbbkyyk',
  'kykBBbhhhhhbkyyk',
  'kkBbbbhhohohkBkk',
  'kkbkbbhhohohkbkk',
  'kykykbhhhhrhkyyk',
  'kyyykbhhhhhhkyyk',
  'kyykkcccccckkyyk',
  'kykcccccccccckyk',
  'kykccciccccccckk',
  'kykccccccicccckk',
  'kyyyyyyyyyyyyyyk',
  'kyyyyyyyyyyyyyyk',
  'kkkkkkkkkkkkkkkk',
];

/**
 * The tour poster of the singer (16 x 22): pink hair and her gold crown,
 * on blue.
 */
export const BAND_POSTER_SINGER: Grid = [
  'kkkkkkkkkkkkkkkk',
  'kCCCCCCCCCCCCCCk',
  'kCiCiCiCiCiCiCCk',
  'kCCCCCCCCCCCCCCk',
  'kcccccccccccccck',
  'kcccccccccccccck',
  'kccccckmkmkmkcck',
  'kccccckmmmmmkcck',
  'kcccckPPpppPkcck',
  'kccckPpppppppkck',
  'kcckPPphhhhhpkck',
  'kcckPpphhohohkck',
  'kcckPpphhohohkck',
  'kcckPpPhhhhrhkck',
  'kcckPrbrbrbrbkck',
  'kcckPpvvvvvvVkck',
  'kcckPvvyvvvyVkck',
  'kcckkvvvvvvvVkck',
  'kccckVvvyvvVVkck',
  'kcccccccccccccck',
  'kcccccccccccccck',
  'kkkkkkkkkkkkkkkk',
];

/**
 * The tour poster of the bassist (16 x 22): blue punk hair, shades and
 * her red bass, on orange.
 */
export const BAND_POSTER_SHADES: Grid = [
  'kkkkkkkkkkkkkkkk',
  'krrrrrrrrrrrrrrk',
  'kryryryryryryrrk',
  'krrrrrrrrrrrrrrk',
  'kbbbbbbbbbbbbbbk',
  'kbbbbbbbbbbbbbbk',
  'kbbbbkckckckbbbk',
  'kbbbbkCcCcCkbbbk',
  'kbbbkCCcccCkbbbk',
  'kbbkCccccccckbbk',
  'kbkCCchhhhhckbbk',
  'kbkCcchhhhhhkbbk',
  'kbkCcckkkkkkkbbk',
  'kbkCcChkikihkbbk',
  'kbkCcChhhhrhkbbk',
  'kbkCcCCnnnnNkkkk',
  'kbkCrrrruuuuuuuk',
  'kbkkrrkrrnnNkkkk',
  'kbbkrrrrrknNkbbk',
  'kbbbbbbbbbbbbbbk',
  'kbbbbbbbbbbbbbbk',
  'kkkkkkkkkkkkkkkk',
];

/**
 * The roadies' gear lift (32 x 6, two tiles wide): a steel platform with hazard
 * stripes on top. engine.ts hangs it on two chains and moves it.
 */
export const LIFT: Grid = [
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  'kyykkyykkyykkyykkyykkyykkyykkyyk',
  'kykkyykkyykkyykkyykkyykkyykkyykk',
  'ksssssssssssssssssssssssssssssSk',
  'kSSSSSSSSSSSSSSSSSSSSSSSSSSSSSxk',
  'kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
];

/**
 * A speaker cabinet (16 x 16) - the band's amps, backstage.
 */
export const AMP: Grid = [
  'kkkkkkkkkkkkkkkk',
  'knnnnnnnnnnnnnnk',
  'knmnnnnnnnnnnmnk',
  'knnnnkkkkkknnnnk',
  'knnnkxxxxxxknnnk',
  'knnkxxSSSSxxknnk',
  'knkxxSkkkkSxxknk',
  'knkxSkxxxxkSxknk',
  'knkxSkxiixkSxknk',
  'knkxSkxxxxkSxknk',
  'knkxxSkkkkSxxknk',
  'knnkxxSSSSxxknnk',
  'knnnkxxxxxxknnnk',
  'knnnnkkkkkknnnnk',
  'knmnnnnnnnnnnmnk',
  'kkkkkkkkkkkkkkkk',
];

/**
 * A stage spotlight (10 x 12), hanging straight down from the rig: its clamp,
 * the can, and the hot lens at the bottom. engine.ts hangs two on a truss per
 * 'spotlight' thing, with the heat shimmering under them.
 */
export const SPOTLIGHT: Grid = [
  '...kkkk...',
  '...kxxk...',
  '..kkkkkk..',
  '.knnnnnNk.',
  '.knSnnnNk.',
  '.knSnnnNk.',
  '.knnnnnNk.',
  '.knSnnnNk.',
  'kkkkkkkkkk',
  'kmyLLLLymk',
  '.kyLiiLyk.',
  '..kkkkkk..',
];

/**
 * A tuft of grass (8 x 4).
 */
export const TUFT: Grid = ['..g...g.', 'g.gG.gG.', 'gGgGgGgg', 'GGgGGgGG'];

/**
 * Two flowers (8 x 8).
 */
export const FLOWERS: Grid = [
  '...r....',
  '..ryr...',
  '...r....',
  '...G..r.',
  '..GG.ryr',
  '...G..r.',
  '...G..G.',
  '..gGgGG.',
];

/**
 * A rock (12 x 6).
 */
export const ROCK: Grid = [
  '....kkkk....',
  '..kkssSSkk..',
  '.ksssSSSSxk.',
  'kssSSSSSSxxk',
  'kSSSSSSSxxxk',
  'kkkkkkkkkkkk',
];

// --- Music notes (floating up while the hero plays on a mushroom) ------------
// Drawn in one color: 'i' is replaced by the note's color, and the engine adds
// a dark shadow under it.

export const NOTE: Grid = ['..ii.', '..i.i', '..i..', '.ii..', 'iii..', '.i...'];
export const NOTE_PAIR: Grid = ['..iiiii', '..i...i', '..i...i', '.ii..ii', 'iii.iii', '.i...i.'];

/**
 * A mushroom (8 x 8).
 */
export const MUSHROOM: Grid = [
  '..kkkk..',
  '.krrirk.',
  'krirrrik',
  'kkkkkkkk',
  '..kiik..',
  '..kiik..',
  '..kiik..',
  '..kkkk..',
];

/**
 * Phil the glow-worm (16 x 8): a pink worm, his head up and his tail bulb
 * shining (L / y).
 */
export const GLOWWORM: Grid = [
  '............kkk.',
  '...........kpppk',
  '...........kpiok',
  '.kkk.......kpppk',
  'kLLLk..kkkkkpPpk',
  'kLyLkkkpppppPpk.',
  '.kkkpPpPpPpPpk..',
  '...kkkkkkkkkk...',
];
/**
 * A "z" floating up from a sleeper (5 x 5).
 */
export const SNORE_Z: Grid = ['iiiii', '...i.', '..i..', '.i...', 'iiiii'];

/**
 * The little speech bubble floating over a sign you have not read yet (9 x 6).
 */
export const BUBBLE: Grid = [
  '.kkkkkkk.',
  'kiiiiiiik',
  'kioioioik',
  'kiiiiiiik',
  '.kkiikkk.',
  '...kk....',
];

// --- Terrain tiles (16 x 16) -------------------------------------------------
// The edges (a dark line where a tile meets the air) are added when the room is
// drawn.

/**
 * Ground whose top is in the open air: grass over dirt.
 */
export const TILE_GRASS: Grid = [
  '.g...g..g...g..g',
  'gg.gggg.gg.ggggg',
  'gggggggggggggggg',
  'gGggGgggGggGggGg',
  'GGgGGGgGGGGgGGGG',
  'DGGDGGGDGDGGGDGD',
  'dDdddDdddDddDddd',
  'dddeddddddddddde',
  'dddddddDdddddddd',
  'ddDdddddddeddddd',
  'dddddedddddddDdd',
  'dddddddddddddddd',
  'deddddDdddddeddd',
  'ddddddddddDddddd',
  'dddDdddeddddddDd',
  'dddddddddddddddd',
];

/**
 * Ground under other ground: dirt only.
 */
export const TILE_DIRT: Grid = [
  'dddddddddddddddd',
  'dddeddddddDddddd',
  'ddddddDddddddedd',
  'dDdddddddddddddd',
  'ddddeddddddDdddd',
  'dddddddddddddddd',
  'ddDdddddeddddDdd',
  'dddddddddddddddd',
  'ddddddDddddddddd',
  'deddddddddeddddd',
  'ddddDddddddddDdd',
  'dddddddddddddddd',
  'dddddeddddDddddd',
  'ddDdddddddddddde',
  'dddddddddDdddddd',
  'dddddddddddddddd',
];

/**
 * Stone bricks (walls, roofs, floating blocks).
 */
export const TILE_STONE: Grid = [
  'ssssssSxssssssSx',
  'sSSSSSSxsSSSSSSx',
  'sSSSSSSxsSSSSSSx',
  'xxxxxxxxxxxxxxxx',
  'sssSxssssssSxsss',
  'SSSSxsSSSSSSxsSS',
  'SSSSxsSSSSSSxsSS',
  'xxxxxxxxxxxxxxxx',
  'ssssssSxssssssSx',
  'sSSSSSSxsSSSSSSx',
  'sSSSSSSxsSSSSSSx',
  'xxxxxxxxxxxxxxxx',
  'sssSxssssssSxsss',
  'SSSSxsSSSSSSxsSS',
  'SSSSxsSSSSSSxsSS',
  'xxxxxxxxxxxxxxxx',
];

/**
 * Every drawing by name (the unit test walks them all).
 */
export const ALL_SPRITES: Record<string, Grid> = {
  ...Object.fromEntries(
    HEROES.flatMap((hero) =>
      Object.entries(heroFrames(hero)).map(([frame, grid]) => [`HERO_${hero.id}_${frame}`, grid]),
    ),
  ),
  STATUE,
  DOOR,
  CONCERT_DOOR,
  BACKSTAGE_DOOR,
  MARQUEE,
  SIGN,
  LANTERN,
  WORM,
  CREST,
  BOUNCER,
  STYLIST,
  PIT_TUBA,
  PIT_VIOLIN,
  PIT_DRUM,
  MANAGER,
  PHOTO_WALL,
  PHOTO_NEW,
  MIRROR,
  AMP,
  SPOTLIGHT,
  LIFT,
  GARLAND,
  BAND_POSTER,
  BAND_POSTER_SINGER,
  BAND_POSTER_SHADES,
  TUFT,
  FLOWERS,
  ROCK,
  MUSHROOM,
  GLOWWORM,
  SNORE_Z,
  NOTE,
  NOTE_PAIR,
  BUBBLE,
  TILE_GRASS,
  TILE_DIRT,
  TILE_STONE,
  TILE_WOOD,
  LAMP,
  RACK,
  DRESS_FORM,
  SEWING,
  FABRIC,
  TURNSTILE_SHUT,
  TURNSTILE_OPEN,
  KEYPAD_LOCKED,
  KEYPAD_OPEN,
  STEEL_DOOR,
  SECURITY_DESK,
  CABINET_A,
  CABINET_B,
  TILE_CASE,
  SANDBAG,
  ROBOT_A,
  ROBOT_B,
  VENDING,
  GUARD,
  NEON_GUITAR,
  TAG_HEART,
  TAG_STAR,
  TAG_BOLT,
  TAG_WORM,
  SINGER_A,
  SINGER_B,
  BASSIST,
  DRUM_KIT,
  MOVING_HEAD,
  PYRO_NOZZLE,
};
