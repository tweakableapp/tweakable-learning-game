//==============================================================================
// looks.ts - the game's look: one palette for every sprite + tile, and the
// scenery around them (sky, hills, clouds, pollen in the air, light). Every
// sprite is drawn with the single-letter color keys below, so changing a color
// here recolors the whole world at once.
//==============================================================================

/**
 * The color keys sprites + tiles use (see sprites.ts). '.' = transparent and
 * has no entry.
 */
export interface Palette {
  /**
   * Outline (darkest).
   */
  k: string;
  /**
   * Grass light / dark.
   */
  g: string;
  G: string;
  /**
   * Dirt / dirt dark / dirt light (pebbles).
   */
  d: string;
  D: string;
  e: string;
  /**
   * Stone light / mid / dark.
   */
  s: string;
  S: string;
  x: string;
  /**
   * Wood / wood dark.
   */
  w: string;
  W: string;
  /**
   * Gold / gold dark (keys, hinges, lantern frame).
   */
  m: string;
  M: string;
  /**
   * The hero's body: base / shade / light.
   */
  b: string;
  B: string;
  l: string;
  /**
   * The hero's scarf / its shade (also the robot's screen eyes).
   */
  c: string;
  C: string;
  /**
   * Eyes + their highlight (and anything white).
   */
  o: string;
  i: string;
  /**
   * Foliage light / dark.
   */
  f: string;
  F: string;
  /**
   * Flowers: red / yellow.
   */
  r: string;
  y: string;
  /**
   * Lamp glow (lantern flame, glowing eyes).
   */
  L: string;
  /**
   * Skin / its shade.
   */
  h: string;
  H: string;
  /**
   * Pink cloth / its shade.
   */
  p: string;
  P: string;
  /**
   * Dark cloth (the backstage crew's shirts, the amps, the backstage door) /
   * its shade.
   */
  n: string;
  N: string;
  /**
   * Brown skin / its shade (the bouncer).
   */
  u: string;
  U: string;
  /**
   * Mirror glass / its shade.
   */
  a: string;
  A: string;
  /**
   * Purple hair / its shade (the stylist).
   */
  v: string;
  V: string;
}

/**
 * The paints a room's walls can have (a room's `wall`): its brick wall and its
 * stone in other colors than the usual grey.
 */
export const WALL_PAINTS = ['teal', 'brick', 'rose', 'crimson', 'navy'] as const;
export type WallPaint = (typeof WALL_PAINTS)[number];

export interface Look {
  palette: Palette;
  /**
   * Sky gradient, top to bottom, drawn as flat bands.
   */
  sky: string[];
  sun: { color: string; x: number; y: number; r: number };
  /**
   * Distant + near hill silhouettes.
   */
  hills: [string, string];
  clouds: { light: string; shade: string };
  /**
   * The background wall inside buildings (non-solid ':' tiles).
   */
  backWall: string;
  /**
   * The striped wallpaper of a costume workshop (a room with `workshop: true`):
   * its two stripes.
   */
  wallpaper: [string, string];
  /**
   * The dark bricks of a graffiti room's wall (a room with `graffiti: true`):
   * the brick, its mortar.
   */
  graffitiWall: [string, string];
  /**
   * The velvet drapes of the stage wings (a room with `wings: true`): the
   * velvet, the shade of its folds.
   */
  wingsDrape: [string, string];
  /**
   * The colored stage lights shining down in the stage wings (a room with
   * `wings: true`), one beam per color, left to right.
   */
  stageLights: string[];
  /**
   * The finale (a room with `show: true`): the arena behind the stage, top and
   * bottom; the stage's boards and its front; the LED screen when dark.
   */
  showArena: [string, string];
  showStage: [string, string];
  showScreen: string;
  /**
   * Each wall paint (a room's `wall`): the color of its brick wall, and its
   * stone - light, shaded, the lines between the stones.
   */
  walls: Record<WallPaint, { wall: string; stone: [string, string, string] }>;
  /**
   * Around the play area when the window is not the game's exact ratio.
   */
  frame: string;
}

/**
 * Bright meadow: classic, saturated, cheerful platformer colors.
 */
export const LOOK: Look = {
  palette: {
    k: '#2b2233',
    g: '#86de5c',
    G: '#4fa83a',
    d: '#c47a3f',
    D: '#96582a',
    e: '#e09a5a',
    s: '#d3d3db',
    S: '#9f9fad',
    x: '#6d6d7a',
    w: '#b5733a',
    W: '#7f4e25',
    m: '#ffd23f',
    M: '#e0a414',
    b: '#ff8a4c',
    B: '#d9622b',
    l: '#ffb684',
    c: '#3a6ff0',
    C: '#2a4fb5',
    o: '#2b2233',
    i: '#ffffff',
    f: '#5cc24a',
    F: '#3a8f30',
    r: '#ff4f6d',
    y: '#ffd23f',
    L: '#fff2b0',
    h: '#ffd3b0',
    H: '#e9a57e',
    p: '#ff6fae',
    P: '#c9437f',
    n: '#4a4361',
    N: '#332d44',
    u: '#b07650',
    U: '#875235',
    a: '#c9ecff',
    A: '#9fd0f0',
    v: '#a65ee6',
    V: '#7638b0',
  },
  sky: ['#58b6f0', '#78c6f5', '#9dd7f9', '#c6ebff'],
  sun: { color: '#fffbe0', x: 268, y: 30, r: 13 },
  hills: ['#a6dca4', '#6cc06e'],
  clouds: { light: '#ffffff', shade: '#dcefff' },
  backWall: '#7d7d8c',
  wallpaper: ['#f2e2c4', '#e7cfa6'],
  graffitiWall: ['#3b3150', '#2a2338'],
  wingsDrape: ['#2e2142', '#1f1630'],
  stageLights: ['#ff5fb8', '#4fd4ff', '#ffc23f', '#7cf26b'],
  showArena: ['#0c0718', '#2b1240'],
  showStage: ['#3a2f52', '#150f21'],
  showScreen: '#07040d',
  walls: {
    teal: { wall: '#4a8a8c', stone: ['#cfe3df', '#a3c4bf', '#6f9590'] },
    brick: { wall: '#a5523f', stone: ['#e8cfa8', '#c9a77c', '#94744f'] },
    rose: { wall: '#c77a9a', stone: ['#f3dbe4', '#dcb3c3', '#a87d8f'] },
    crimson: { wall: '#7a2335', stone: ['#f0d58a', '#d6b25a', '#9e7c2e'] },
    navy: { wall: '#34407a', stone: ['#c9d0ec', '#9ea9d6', '#6a76a8'] },
  },
  frame: '#1d2a3a',
};
