//==============================================================================
// scenery.ts - the generated parts of the world: the sky, the hills, the
// clouds, the trees and bushes. They are drawn from a few numbers (not by hand
// like sprites.ts), in the active look's colors, once per look.
//==============================================================================

import type { Look, Palette } from './looks';
import { bayer, ctx2d, makeCanvas, mix, seeded } from './pixels';

export const VIEW_W = 320;
export const VIEW_H = 192;

/**
 * Light comes from the top left: a surface facing that way is lit.
 */
const LIGHT = { x: -0.6, y: -0.8 };

interface Circle {
  x: number;
  y: number;
  r: number;
}

function setPixel(image: ImageData, x: number, y: number, hex: string) {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return;
  const n = parseInt(hex.slice(1), 16);
  const at = (y * image.width + x) * 4;
  image.data[at] = (n >> 16) & 255;
  image.data[at + 1] = (n >> 8) & 255;
  image.data[at + 2] = n & 255;
  image.data[at + 3] = 255;
}

/**
 * The sky, the sun and the two rows of hills - the room's backdrop (VIEW_W x
 * VIEW_H).
 */
export function buildBackdrop(look: Look): HTMLCanvasElement {
  const canvas = makeCanvas(VIEW_W, VIEW_H);
  const ctx = ctx2d(canvas);
  const image = ctx.createImageData(VIEW_W, VIEW_H);
  const rand = seeded(7);

  // Sky: flat bands with a dithered seam between two bands.
  const skyH = 150;
  const bands = look.sky;
  for (let y = 0; y < VIEW_H; y++) {
    const t = Math.min(0.999, y / skyH) * (bands.length - 1);
    const i = Math.floor(t);
    const f = t - i;
    for (let x = 0; x < VIEW_W; x++) {
      const next = Math.min(i + 1, bands.length - 1);
      const seam = f < 0.86 ? 0 : (f - 0.86) / 0.14;
      setPixel(image, x, y, seam > bayer(x, y) ? bands[next] : bands[i]);
    }
  }

  ctx.putImageData(image, 0, 0);

  // The sun: the disc inside two flat rings of light.
  {
    const sun = look.sun;
    const halo = ctx.getImageData(0, 0, VIEW_W, VIEW_H);
    const reach = sun.r + 6;
    for (let y = sun.y - reach; y <= sun.y + reach; y++) {
      for (let x = sun.x - reach; x <= sun.x + reach; x++) {
        const d = Math.hypot(x - sun.x, y - sun.y);
        if (d > sun.r + 5.5) continue;
        if (d <= sun.r) {
          setPixel(halo, x, y, sun.color);
          continue;
        }
        const at = (y * VIEW_W + x) * 4;
        const under =
          '#' + [0, 1, 2].map((k) => halo.data[at + k].toString(16).padStart(2, '0')).join('');
        setPixel(halo, x, y, mix(under, sun.color, d <= sun.r + 2.5 ? 0.4 : 0.16));
      }
    }
    ctx.putImageData(halo, 0, 0);
  }

  // Far hills, then near hills with tiny trees on them.
  const farTop = (x: number) =>
    108 + 9 * Math.sin(x * 0.028 + 1.3) + 5 * Math.sin(x * 0.067 + 0.4) + 2 * Math.sin(x * 0.19);
  const nearTop = (x: number) => 132 + 8 * Math.sin(x * 0.04 + 2.1) + 4 * Math.sin(x * 0.093 + 1);
  const farEdge = mix(look.hills[0], bands[bands.length - 1], 0.35);
  const nearEdge = mix(look.hills[1], look.hills[0], 0.45);
  for (let x = 0; x < VIEW_W; x++) {
    const f = Math.round(farTop(x));
    ctx.fillStyle = look.hills[0];
    ctx.fillRect(x, f, 1, VIEW_H - f);
    ctx.fillStyle = farEdge;
    ctx.fillRect(x, f, 1, 1);
  }
  const treeColor = mix(look.hills[1], look.palette.k, 0.22);
  for (let n = 0; n < 14; n++) {
    const x = Math.floor(rand() * VIEW_W);
    const base = Math.round(nearTop(x)) + 1;
    const r = 2 + Math.floor(rand() * 2);
    ctx.fillStyle = treeColor;
    ctx.fillRect(x, base - 3, 1, 3);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 1) ctx.fillRect(x + dx, base - 3 - r + dy, 1, 1);
      }
    }
  }
  for (let x = 0; x < VIEW_W; x++) {
    const n = Math.round(nearTop(x));
    ctx.fillStyle = look.hills[1];
    ctx.fillRect(x, n, 1, VIEW_H - n);
    ctx.fillStyle = nearEdge;
    ctx.fillRect(x, n, 1, 1);
  }
  return canvas;
}

/**
 * A blob made of circles, lit from the top left, with an outline - the shape of
 * trees, bushes and clouds.
 */
function blob(
  w: number,
  h: number,
  circles: Circle[],
  floor: number,
  shade: (lit: number, x: number, y: number) => string | null,
  outline: string | null,
  /**
   * How much the shading is speckled (leaves are; clouds are not).
   */
  texture = 0.22,
): HTMLCanvasElement {
  const canvas = makeCanvas(w, h);
  const ctx = ctx2d(canvas);
  const image = ctx.createImageData(w, h);
  const inside = (x: number, y: number) =>
    y <= floor && circles.some((c) => (x - c.x) ** 2 + (y - c.y) ** 2 <= c.r * c.r);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      if (edge && outline) {
        setPixel(image, x, y, outline);
        continue;
      }
      // The circle this pixel is deepest in decides which way its surface
      // faces.
      let best = circles[0];
      let depth = -Infinity;
      for (const c of circles) {
        const d = 1 - Math.hypot(x - c.x, y - c.y) / c.r;
        if (d > depth) {
          depth = d;
          best = c;
        }
      }
      const nx = (x - best.x) / best.r;
      const ny = (y - best.y) / best.r;
      const lit = nx * LIGHT.x + ny * LIGHT.y + (bayer(x, y) - 0.5) * texture;
      const color = shade(lit, x, y);
      if (color) setPixel(image, x, y, color);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function foliage(p: Palette) {
  const hi = mix(p.f, '#ffffff', 0.22);
  const deep = mix(p.F, p.k, 0.35);
  return (lit: number) => (lit > 0.55 ? hi : lit > 0.02 ? p.f : lit > -0.45 ? p.F : deep);
}

/**
 * A round tree (48 x 64), its trunk's foot at the bottom center.
 */
export function buildTree(p: Palette, seed: number): HTMLCanvasElement {
  const rand = seeded(seed);
  const j = () => Math.round((rand() - 0.5) * 3);
  const circles: Circle[] = [
    { x: 24 + j(), y: 22 + j(), r: 15 },
    { x: 12 + j(), y: 30 + j(), r: 10 },
    { x: 36 + j(), y: 29 + j(), r: 10 },
    { x: 21 + j(), y: 11 + j(), r: 10 },
    { x: 31 + j(), y: 14 + j(), r: 9 },
  ];
  const canvas = makeCanvas(48, 64);
  const ctx = ctx2d(canvas);

  // The trunk, behind the leaves: dark sides, a light stripe, a flared foot.
  for (let y = 30; y < 64; y++) {
    const flare = y > 59 ? 2 : y > 56 ? 1 : 0;
    const left = 21 - flare;
    const right = 26 + flare;
    ctx.fillStyle = p.k;
    ctx.fillRect(left, y, 1, 1);
    ctx.fillRect(right, y, 1, 1);
    ctx.fillStyle = p.W;
    ctx.fillRect(left + 1, y, right - left - 1, 1);
    ctx.fillStyle = p.w;
    ctx.fillRect(23, y, 1, 1);
    if (y % 9 === 4) {
      ctx.fillStyle = p.k;
      ctx.fillRect(24, y, 1, 1);
    }
  }
  ctx.fillStyle = p.k;
  ctx.fillRect(19, 63, 10, 1);

  // The leaves, with a few flowers or fruits.
  const leaves = blob(48, 46, circles, 44, foliage(p), p.k);
  const lctx = ctx2d(leaves);
  // Read the leaves once (reading a canvas pixel by pixel is slow, and the
  // browser warns about it).
  const pixels = lctx.getImageData(0, 0, leaves.width, leaves.height).data;
  const filled = (x: number, y: number) => pixels[(y * leaves.width + x) * 4 + 3] > 0;
  for (let n = 0; n < 5; n++) {
    const x = 8 + Math.floor(rand() * 32);
    const y = 6 + Math.floor(rand() * 30);
    // Only well inside the leaves, never on the outline.
    if (filled(x, y - 2) && filled(x, y + 2) && filled(x - 2, y) && filled(x + 2, y)) {
      lctx.fillStyle = p.r;
      lctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.drawImage(leaves, 0, 0);
  return canvas;
}

/**
 * A bush (24 x 14), its bottom on the ground.
 */
export function buildBush(p: Palette): HTMLCanvasElement {
  return blob(
    24,
    14,
    [
      { x: 7, y: 9, r: 6 },
      { x: 13, y: 6, r: 7 },
      { x: 18, y: 9, r: 5 },
    ],
    13,
    foliage(p),
    p.k,
  );
}

/**
 * The big clock's face (size x size, room 4): a dark outline, a brass
 * rim lit from the top left, a white face shaded toward the bottom right, and
 * the 12 hour marks - longer at 12, 3, 6 and 9. Its hands are drawn over it at
 * every frame (engine.ts drawClock).
 */
export function buildClockFace(p: Palette, size: number): HTMLCanvasElement {
  const canvas = makeCanvas(size, size);
  const ctx = ctx2d(canvas);
  const r = size / 2;
  const c = r - 0.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - c, y - c);
      if (d > r) continue;
      // Light from the top left: -1 (lit) .. 1 (shaded).
      const shade = (x - c + (y - c)) / (2 * r);
      let color: string;
      if (d > r - 1.5) color = p.k;
      else if (d > r - 5) color = shade + 0.15 * (bayer(x, y) - 0.5) > 0.1 ? p.M : p.m;
      else if (d > r - 6) color = p.k;
      else color = shade + 0.2 * (bayer(x, y) - 0.5) > 0.35 ? p.L : p.i;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // The hour marks.
  ctx.fillStyle = p.k;
  for (let hour = 0; hour < 12; hour++) {
    const a = (hour / 12) * Math.PI * 2;
    const big = hour % 3 === 0;
    for (let d = r - 10; d <= r - 7.5; d += 0.5) {
      const x = Math.round(c + Math.sin(a) * d - (big ? 0.5 : 0));
      const y = Math.round(c - Math.cos(a) * d - (big ? 0.5 : 0));
      ctx.fillRect(x, y, big ? 2 : 1, big ? 2 : 1);
    }
    if (big) {
      const x = Math.round(c + Math.sin(a) * (r - 12) - 0.5);
      const y = Math.round(c - Math.cos(a) * (r - 12) - 0.5);
      ctx.fillRect(x, y, 2, 2);
    }
  }
  return canvas;
}

/**
 * A cloud (56 x 20): lit on top, shaded underneath, a flat bottom, no outline.
 */
export function buildCloud(look: Look, seed: number): HTMLCanvasElement {
  const rand = seeded(seed);
  const circles: Circle[] = [];
  const count = 4 + Math.floor(rand() * 2);
  for (let n = 0; n < count; n++) {
    circles.push({
      x: 10 + (n / (count - 1)) * 36 + (rand() - 0.5) * 4,
      y: 12 + rand() * 2,
      r: 5 + rand() * 5,
    });
  }
  return blob(
    56,
    20,
    circles,
    16,
    (lit, _x, y) => (y >= 15 || lit < -0.35 ? look.clouds.shade : look.clouds.light),
    null,
    0,
  );
}

/**
 * One tile of a graffiti room's wall (the ':' tiles of a room with `graffiti:
 * true`): dark bricks - the graffiti is painted over them afterwards (the
 * engine) - and the shadow of the stone above or on the left.
 */
export function drawGraffitiWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: Look,
  stoneAbove: boolean,
  stoneLeft: boolean,
) {
  const [brick, mortar] = look.graffitiWall;
  ctx.fillStyle = brick;
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = mortar;
  for (let row = 0; row < 4; row++) {
    ctx.fillRect(x, y + row * 4 + 3, 16, 1);
    ctx.fillRect(x + (row % 2 ? 3 : 11), y + row * 4, 1, 3);
  }
  ctx.fillStyle = mix(brick, look.palette.k, 0.5);
  if (stoneAbove) ctx.fillRect(x, y, 16, 4);
  if (stoneLeft) ctx.fillRect(x, y, 3, 16);
}

/**
 * One tile of the stage wings' velvet drapes (the ':' tiles of a room with
 * `wings: true`): deep folds hanging straight down - a shaded crease and a soft
 * sheen in each half - and the shadow of the boards above or on the left. The
 * stage lights shine on them afterwards (the engine).
 */
export function drawWingsDrape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: Look,
  boardsAbove: boolean,
  boardsLeft: boolean,
) {
  const [velvet, fold] = look.wingsDrape;
  ctx.fillStyle = velvet;
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = fold;
  ctx.fillRect(x, y, 2, 16);
  ctx.fillRect(x + 8, y, 2, 16);
  ctx.fillStyle = mix(velvet, '#ffffff', 0.1);
  ctx.fillRect(x + 4, y, 1, 16);
  ctx.fillRect(x + 12, y, 1, 16);
  ctx.fillStyle = mix(fold, look.palette.k, 0.5);
  if (boardsAbove) ctx.fillRect(x, y, 16, 3);
  if (boardsLeft) ctx.fillRect(x, y, 2, 16);
}

/**
 * One tile of a costume workshop's wallpaper (the ':' tiles of a room with
 * `workshop: true`): wide stripes in two warm tones, a thin line between them,
 * and the shadow of the wood above or on the left.
 */
export function drawWallpaper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: Look,
  woodAbove: boolean,
  woodLeft: boolean,
) {
  const [light, dark] = look.wallpaper;
  const line = mix(dark, look.palette.k, 0.25);
  ctx.fillStyle = light;
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = dark;
  ctx.fillRect(x + 8, y, 8, 16);
  ctx.fillStyle = line;
  ctx.fillRect(x + 8, y, 1, 16);
  // A small flower on the light stripe, every other row.
  if ((y / 16) % 2 === 0) {
    ctx.fillStyle = mix(light, look.palette.p, 0.45);
    ctx.fillRect(x + 3, y + 6, 2, 2);
  }
  ctx.fillStyle = mix(light, look.palette.k, 0.35);
  if (woodAbove) ctx.fillRect(x, y, 16, 3);
  if (woodLeft) ctx.fillRect(x, y, 2, 16);
}

/**
 * A wall in the background, inside buildings: darker bricks, and a shadow under
 * the stone above.
 */
export function drawBackWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: Look,
  stoneAbove: boolean,
  stoneLeft: boolean,
  base = look.backWall,
) {
  const line = mix(base, look.palette.k, 0.4);
  const shadow = mix(base, look.palette.k, 0.55);
  ctx.fillStyle = base;
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = line;
  for (let row = 0; row < 4; row++) {
    ctx.fillRect(x, y + row * 4 + 3, 16, 1);
    const offset = row % 2 ? 4 : 12;
    ctx.fillRect(x + offset, y + row * 4, 1, 3);
  }
  ctx.fillStyle = shadow;
  if (stoneAbove) ctx.fillRect(x, y, 16, 4);
  if (stoneLeft) ctx.fillRect(x, y, 3, 16);
}
