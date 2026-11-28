//==============================================================================
// pixels.ts - turning the text drawings (sprites.ts) into images, and small
// color helpers.
//==============================================================================

import type { Palette } from './looks';
import type { Grid } from './sprites';

export type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/**
 * a -> b by t (0..1), as a hex color.
 */
export function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => Math.round(x[i] + (y[i] - x[i]) * t)) as Rgb);
}

/**
 * A canvas of the given size (the game draws everything at 1 canvas pixel = 1
 * game pixel).
 */
export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function ctx2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No 2D canvas');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

/**
 * Paint a text drawing with a palette ('.' and unknown keys stay transparent).
 * `flip` mirrors it.
 */
export function gridToCanvas(grid: Grid, palette: Palette, flip = false): HTMLCanvasElement {
  const h = grid.length;
  const w = grid[0]?.length ?? 0;
  const canvas = makeCanvas(w, h);
  const ctx = ctx2d(canvas);
  const image = ctx.createImageData(w, h);
  const colors = palette as unknown as Record<string, string>;
  const cache = new Map<string, Rgb>();
  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const key = row[flip ? w - 1 - x : x];
      const hex = colors[key];
      if (!hex) continue;
      let rgb = cache.get(key);
      if (!rgb) {
        rgb = hexToRgb(hex);
        cache.set(key, rgb);
      }
      const at = (y * w + x) * 4;
      image.data[at] = rgb[0];
      image.data[at + 1] = rgb[1];
      image.data[at + 2] = rgb[2];
      image.data[at + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/**
 * The 4 x 4 ordered-dither threshold (0..1) of a pixel - for pixel-art
 * gradients.
 */
export function bayer(x: number, y: number): number {
  const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}

/**
 * A small deterministic random generator (the same seed gives the same world).
 */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}
