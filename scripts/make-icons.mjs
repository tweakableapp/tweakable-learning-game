//==============================================================================
// make-icons.mjs - draw the app's icons from the hero itself (HERO_ID in
// src/lib/game/sprites.ts, colored with src/lib/game/looks.ts), so they always
// show the hero the player plays. Run it after changing the hero:
//
//   npm run icons
//
// It writes, in assets/:
// - taskbar-icon.png (1024 x 1024) - the manifest icon: the window, the
//   taskbar, the Dock, the launchers. The hero on a rounded sky tile with a
//   strip of grass, every game pixel a crisp square.
// - icon.png (256 x 256) - the same, smaller.
// - trayTemplate.png (18 x 18) + trayTemplate@2x.png (36 x 36) - the macOS
//   menu-bar icon: the hero's silhouette in black, which macOS tints for a
//   light or dark menu bar.
// - titlebar-glyph.png (288 x 288) - the same silhouette, large, for the
//   app's titlebar, which paints it in the titlebar's text color (a CSS mask).
//
// Needs a Node that runs TypeScript files directly (Node 23.6 or later), and
// nothing else (the PNG writer is below).
//==============================================================================

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { HERO_ID, HEROES, heroFrames } from '../src/lib/game/sprites.ts';
import { LOOK } from '../src/lib/game/looks.ts';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ASSETS = path.join(ROOT, 'assets');

const hero = HEROES.find((h) => h.id === HERO_ID);
if (!hero) throw new Error(`No hero "${HERO_ID}" in HEROES`);
const frame = heroFrames(hero).idle;

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
};
const CLEAR = [0, 0, 0, 0];

// --- The icon as a 16 x 16 picture: sky, grass, then the hero on top ---------

/**
 * The hero's columns that hold something, to center it on the tile.
 */
function bounds(grid) {
  let min = Infinity;
  let max = -Infinity;
  for (const row of grid) {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '.') {
        min = Math.min(min, x);
        max = Math.max(max, x);
      }
    }
  }
  return { min, max };
}

function tilePicture() {
  const size = 16;
  const sky = LOOK.sky;
  const pixels = [];
  const { min, max } = bounds(frame);
  const shift = Math.floor((size - (max - min + 1)) / 2) - min;
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      // Rounded corners: the corner pixel of each corner stays clear.
      const corner = (x === 0 || x === size - 1) && (y === 0 || y === size - 1);
      if (corner) {
        row.push(CLEAR);
        continue;
      }
      let color = rgb(y < 6 ? sky[1] : y < 11 ? sky[2] : sky[3]);
      if (y === size - 1) color = rgb(LOOK.palette.G);
      if (y === size - 2) color = rgb(LOOK.palette.g);
      const key = frame[y]?.[x - shift];
      if (key && key !== '.') color = rgb(LOOK.palette[key]);
      row.push(color);
    }
    pixels.push(row);
  }
  return pixels;
}

/**
 * The menu-bar template: the outline, hair, eyes and guitar solid, the dress
 * half, the face left clear.
 */
function templatePicture() {
  const size = 18;
  const offset = 1;
  const { min, max } = bounds(frame);
  const shift = Math.floor((16 - (max - min + 1)) / 2) - min;
  const solid = new Set(['k', 'o', 'W', 'w', 'm', 'M']);
  const half = new Set(['p', 'P']);
  const pixels = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      const key = frame[y - offset]?.[x - offset - shift];
      if (key && solid.has(key)) row.push([0, 0, 0, 255]);
      else if (key && half.has(key)) row.push([0, 0, 0, 140]);
      else row.push(CLEAR);
    }
    pixels.push(row);
  }
  return pixels;
}

/**
 * Scale a picture up by a whole number, inside a clear margin.
 */
function scale(picture, factor, margin = 0) {
  const inner = picture.length * factor;
  const size = inner + margin * 2;
  const out = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      const py = Math.floor((y - margin) / factor);
      const px = Math.floor((x - margin) / factor);
      const inside = y >= margin && x >= margin && y < margin + inner && x < margin + inner;
      row.push(inside ? picture[py][px] : CLEAR);
    }
    out.push(row);
  }
  return out;
}

// --- A minimal PNG writer (RGBA, 8 bits) -------------------------------------

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])) >>> 0, 0);
  return Buffer.concat([head, data, crc]);
}

function png(pixels) {
  const h = pixels.length;
  const w = pixels[0].length;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header[8] = 8; // bits per channel
  header[9] = 6; // RGBA
  const raw = Buffer.alloc(h * (w * 4 + 1));
  let at = 0;
  for (const row of pixels) {
    raw[at++] = 0; // no filter
    for (const [r, g, b, a] of row) {
      raw[at++] = r;
      raw[at++] = g;
      raw[at++] = b;
      raw[at++] = a;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function write(name, pixels) {
  fs.writeFileSync(path.join(ASSETS, name), png(pixels));
  console.log(`>> assets/${name} (${pixels[0].length} x ${pixels.length})`);
}

/**
 * A clear margin around the tile, like our other app icons (16 x 60 = 960 + 32
 * on each side = 1024).
 */
const tile = tilePicture();
write('taskbar-icon.png', scale(tile, 60, 32));
write('icon.png', scale(tile, 15, 8));
const template = templatePicture();
write('trayTemplate.png', scale(template, 1));
write('trayTemplate@2x.png', scale(template, 2));
write('titlebar-glyph.png', scale(template, 16));
