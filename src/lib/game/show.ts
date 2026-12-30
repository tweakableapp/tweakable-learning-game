//==============================================================================
// show.ts - the finale (a room with `show: true`, room 15): the stage seen from
// the front, The Spaggs playing. What the engine draws there that no other
// room has: the arena behind the stage (built once), the stage boards, the
// LED screen and its pixel letters, the moving lights' beams, the disco ball,
// the pyro flames, the footlights, the audience - and the show's confetti and
// fireworks (ShowFx). Before the hero is on her mark the band warms up, slow
// and dim; once she is there, the show is ON.
//==============================================================================

import type { Look } from './looks';
import { ctx2d, makeCanvas, mix } from './pixels';
import { VIEW_H, VIEW_W } from './scenery';

/**
 * The show's tempo: beats per second (128 beats a minute).
 */
export const SHOW_BEAT = 128 / 60;

/**
 * Where the show is in its music: the beat number at time `t` (a fraction
 * between two beats).
 */
export function showBeat(t: number): number {
  return t * SHOW_BEAT;
}

// --- The arena (built once) --------------------------------------------------

/**
 * Behind the stage: the dark arena, a lighting truss across the top, and a
 * column of speakers hanging on each side.
 */
export function buildShowBackdrop(look: Look): HTMLCanvasElement {
  const canvas = makeCanvas(VIEW_W, VIEW_H);
  const ctx = ctx2d(canvas);
  const [top, bottom] = look.showArena;
  const bands = 12;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = mix(top, bottom, i / (bands - 1));
    ctx.fillRect(0, Math.floor((i * VIEW_H) / bands), VIEW_W, Math.ceil(VIEW_H / bands));
  }
  // The truss: two rails, a zigzag between them.
  const metal = look.palette.x;
  const shine = look.palette.S;
  ctx.fillStyle = look.palette.k;
  ctx.fillRect(0, 1, VIEW_W, 10);
  ctx.fillStyle = metal;
  ctx.fillRect(0, 2, VIEW_W, 1);
  ctx.fillRect(0, 9, VIEW_W, 1);
  for (let x = 0; x < VIEW_W; x += 8) {
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(x + i * 0.66, 3 + i, 1, 1);
      ctx.fillRect(x + 4 + i * 0.66, 8 - i, 1, 1);
    }
  }
  ctx.fillStyle = shine;
  for (let x = 4; x < VIEW_W; x += 16) ctx.fillRect(x, 2, 2, 1);
  // A column of speakers hanging on each side.
  for (const x of [2, VIEW_W - 14]) {
    for (let y = 12; y < 92; y += 11) {
      ctx.fillStyle = look.palette.k;
      ctx.fillRect(x, y, 12, 10);
      ctx.fillStyle = look.palette.N;
      ctx.fillRect(x + 1, y + 1, 10, 8);
      ctx.fillStyle = look.palette.n;
      for (let gx = x + 2; gx < x + 11; gx += 2) ctx.fillRect(gx, y + 3, 1, 4);
    }
  }
  return canvas;
}

/**
 * One tile of the stage ('=' tiles of a show room): the deck's boards when
 * nothing solid is above it, else the stage's dark front.
 */
export function drawStageTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: Look,
  deck: boolean,
) {
  const [boards, front] = look.showStage;
  if (deck) {
    ctx.fillStyle = boards;
    ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = mix(boards, '#ffffff', 0.35);
    ctx.fillRect(x, y, 16, 1);
    ctx.fillStyle = mix(boards, '#ffffff', 0.15);
    ctx.fillRect(x, y + 1, 16, 2);
    ctx.fillStyle = mix(boards, look.palette.k, 0.4);
    ctx.fillRect(x, y + 8, 16, 1);
    ctx.fillRect(x + ((x / 16) % 2 ? 4 : 12), y + 3, 1, 5);
    ctx.fillStyle = look.palette.k;
    ctx.fillRect(x, y + 15, 16, 1);
    return;
  }
  ctx.fillStyle = front;
  ctx.fillRect(x, y, 16, 16);
  ctx.fillStyle = mix(front, look.palette.k, 0.5);
  ctx.fillRect(x + 15, y, 1, 16);
}

// --- The LED screen ----------------------------------------------------------

/**
 * The screen's letters, 3 x 5 pixels each ('#' = lit). Accents are dropped
 * before (É = E); a letter of another script is written with the system font
 * (drawPixelText); any other character not here is a space.
 */
const FONT: Record<string, string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['.#.', '#.#', '#.#', '##.', '.##'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['##.', '..#', '.#.', '#..', '###'],
  '3': ['##.', '..#', '.#.', '..#', '##.'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '##.', '..#', '##.'],
  '6': ['.##', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '##.'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  '?': ['##.', '..#', '.#.', '...', '.#.'],
  '.': ['...', '...', '...', '...', '.#.'],
  ',': ['...', '...', '...', '.#.', '#..'],
  "'": ['.#.', '.#.', '...', '...', '...'],
  '-': ['...', '...', '###', '...', '...'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  ':': ['...', '.#.', '...', '.#.', '...'],
  '&': ['.#.', '#.#', '.#.', '#.#', '.##'],
  '♥': ['#.#', '###', '###', '.#.', '...'],
};

/**
 * The text as the screen can show it: upper case, no accents, curly
 * apostrophes made straight.
 */
function screenText(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Back together what is not a Latin accent (が = か + ゛).
      .normalize('NFC')
      .replace(/[\u2018\u2019]/g, "'")
      .toUpperCase()
  );
}

/**
 * Whether a character is a letter of another script than the screen's Latin
 * letters (a hero's name in Japanese, Greek...): written with the system font,
 * two letter widths wide, instead of left out.
 */
function isOtherScript(ch: string): boolean {
  return /\p{L}/u.test(ch) && !/\p{Script=Latin}/u.test(ch);
}

/**
 * How many letter widths a character takes on the screen.
 */
function cells(ch: string): number {
  return isOtherScript(ch) ? 2 : 1;
}

/**
 * How wide `text` is in screen letters at `scale` (a pixel of space between
 * two letters).
 */
function textWidth(text: string, scale: number): number {
  const n = [...text].reduce((sum, ch) => sum + cells(ch), 0);
  return n ? (n * 4 - 1) * scale : 0;
}

/**
 * Write `text` in screen letters from (x, y), each pixel `scale` x `scale`
 * (a letter of another script in the system font, as tall as the letters).
 */
function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  scale: number,
) {
  let cell = 0;
  for (const ch of text) {
    const left = x + cell * 4 * scale;
    cell += cells(ch);
    if (isOtherScript(ch)) {
      ctx.font = `bold ${7 * scale}px sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillText(ch, left + 3.5 * scale, y + 2.5 * scale);
      continue;
    }
    const glyph = FONT[ch];
    if (!glyph) continue;
    glyph.forEach((row, ry) => {
      [...row].forEach((c, rx) => {
        if (c === '#') ctx.fillRect(left + rx * scale, y + ry * scale, scale, scale);
      });
    });
  }
}

/**
 * The size of the LED screen, in game pixels.
 */
export const SCREEN = { w: 160, h: 64 };

/**
 * The LED screen, centered on `cx`, its bottom at `bottom`: `text` in big
 * letters - and, once the show is on, wild colors behind it, the letters
 * jumping on the beat, and every other phrase `alt` instead (the hero's name)
 * when there is one. Too long to fit: it scrolls.
 */
export function drawScreen(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottom: number,
  text: string,
  alt: string | null,
  t: number,
  on: boolean,
  look: Look,
) {
  const x0 = Math.round(cx - SCREEN.w / 2);
  const y0 = bottom - SCREEN.h;
  const colors = look.stageLights;
  // The frame.
  ctx.fillStyle = look.palette.k;
  ctx.fillRect(x0 - 3, y0 - 3, SCREEN.w + 6, SCREEN.h + 6);
  ctx.fillStyle = look.palette.n;
  ctx.fillRect(x0 - 2, y0 - 2, SCREEN.w + 4, SCREEN.h + 4);
  ctx.fillStyle = look.showScreen;
  ctx.fillRect(x0, y0, SCREEN.w, SCREEN.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, SCREEN.w, SCREEN.h);
  ctx.clip();
  const beat = showBeat(t);
  if (on) {
    // Wide stripes of color sliding across, a new tilt every phrase.
    const tilt = Math.floor(beat / 8) % 2 ? 1 : -1;
    const shift = Math.floor(t * 40);
    for (let y = 0; y < SCREEN.h; y++) {
      for (let x = 0; x < SCREEN.w; x += 4) {
        const band = Math.floor((x + tilt * y + shift) / 16);
        ctx.fillStyle = colors[((band % colors.length) + colors.length) % colors.length];
        ctx.globalAlpha = 0.55;
        ctx.fillRect(x0 + x, y0 + y, 4, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  // The words: the text, or - once the show is on - the hero's name every
  // other phrase.
  const words = screenText(on && alt && Math.floor(beat / 8) % 2 ? alt : text);
  let scale = 3;
  while (scale > 2 && textWidth(words, scale) > SCREEN.w - 8) scale--;
  const w = textWidth(words, scale);
  const scroll = w > SCREEN.w - 8;
  const x = scroll
    ? x0 + SCREEN.w - ((t * 40) % (w + SCREEN.w))
    : x0 + Math.round((SCREEN.w - w) / 2);
  const jump = on && beat % 1 < 0.25 ? -2 : 0;
  const y = y0 + Math.round((SCREEN.h - 5 * scale) / 2) + jump;
  ctx.fillStyle = look.palette.k;
  drawPixelText(ctx, words, Math.round(x) + scale, y + scale, scale);
  ctx.fillStyle = on ? look.palette.i : colors[Math.floor(t / 2) % colors.length];
  drawPixelText(ctx, words, Math.round(x), y, scale);
  // The LED mesh: a dark line between the rows of lights.
  ctx.fillStyle = look.showScreen;
  ctx.globalAlpha = 0.5;
  for (let y = 1; y < SCREEN.h; y += 2) ctx.fillRect(x0, y0 + y, SCREEN.w, 1);
  ctx.globalAlpha = 1;
  ctx.restore();
}

// --- Lights ------------------------------------------------------------------

/**
 * A beam of light from (x, y), tilted by `angle` (0 = straight down), down to
 * `reachY`: light added to what is behind it, wider as it falls, in whole
 * pixels.
 */
export function drawBeam(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  reachY: number,
  color: string,
  alpha: number,
) {
  const slope = Math.tan(angle);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = color;
  for (let dy = 0; y + dy < reachY; dy++) {
    const half = 1 + Math.floor(dy * 0.12);
    const cx = x + dy * slope;
    ctx.globalAlpha = alpha;
    ctx.fillRect(Math.round(cx - half), y + dy, half * 2, 1);
    ctx.globalAlpha = alpha * 0.7;
    ctx.fillRect(Math.round(cx - half / 2), y + dy, Math.max(1, half), 1);
  }
  ctx.restore();
}

/**
 * The disco ball hanging from the truss, centered on `cx`, its top at `top`:
 * its mirrors turning, glints - and, once the show is on, specks of light
 * sweeping over the whole arena.
 */
export function drawDiscoBall(
  ctx: CanvasRenderingContext2D,
  cx: number,
  top: number,
  t: number,
  on: boolean,
  look: Look,
) {
  const p = look.palette;
  const r = 8;
  const cy = top + r;
  ctx.fillStyle = p.x;
  ctx.fillRect(cx, 10, 1, Math.max(0, cy - r - 10));
  const turn = Math.floor(t * (on ? 8 : 3));
  const mirrors = [p.i, p.a, p.s, p.A, p.S];
  for (let y = -r; y < r; y++) {
    for (let x = -r; x < r; x++) {
      const d = (x + 0.5) ** 2 + (y + 0.5) ** 2;
      if (d > r * r) continue;
      if (d > (r - 1) * (r - 1)) {
        ctx.fillStyle = p.k;
      } else {
        const tile = Math.floor((x + r + turn) / 2) + Math.floor((y + r) / 2) * 3;
        // Darker toward its lower right edge.
        const shade = x + y > r ? 3 : 0;
        ctx.fillStyle = mirrors[(tile + shade) % mirrors.length];
      }
      ctx.fillRect(cx + x, cy + y, 1, 1);
    }
  }
  // A glint, here and there on it.
  const glint = Math.floor(t * 6) % 7;
  ctx.fillStyle = p.i;
  ctx.fillRect(cx - 3 + glint, cy - 4 + (glint % 3) * 2, 1, 3);
  ctx.fillRect(cx - 4 + glint, cy - 3 + (glint % 3) * 2, 3, 1);
  if (!on) return;
  // Specks of light swept around the arena by the turning ball.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 28; i++) {
    const angle = t * 0.6 + (i * Math.PI * 2) / 28;
    const ring = 50 + (i % 4) * 30;
    const x = cx + Math.cos(angle) * ring * 1.6;
    const y = cy + 60 + Math.sin(angle) * ring * 0.55;
    if (x < 0 || x >= VIEW_W || y < 12 || y >= VIEW_H) continue;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = i % 3 ? p.i : look.stageLights[i % look.stageLights.length];
    ctx.fillRect(Math.round(x), Math.round(y), 2, 1);
  }
  ctx.restore();
}

/**
 * The footlights along the front edge of the stage (at `y`): warm and dim
 * before the show; once it is on, chasing in every color.
 */
export function drawFootlights(
  ctx: CanvasRenderingContext2D,
  y: number,
  t: number,
  on: boolean,
  look: Look,
) {
  const colors = look.stageLights;
  const step = Math.floor(t * 8);
  for (let i = 0, x = 3; x < VIEW_W; i++, x += 8) {
    ctx.fillStyle = look.palette.k;
    ctx.fillRect(x - 1, y, 4, 3);
    ctx.fillStyle = on ? colors[(i + step) % colors.length] : look.palette.L;
    ctx.globalAlpha = on ? 1 : 0.7;
    ctx.fillRect(x, y + 1, 2, 2);
    ctx.globalAlpha = 1;
  }
}

/**
 * A pyro jet's flame from (cx, bottom): `power` 0 (none) to 1 (full height),
 * white-hot at the bottom, then yellow, orange, red, flickering.
 */
export function drawFlame(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottom: number,
  power: number,
  t: number,
  look: Look,
) {
  if (power <= 0) return;
  const p = look.palette;
  const height = Math.round(56 * power);
  for (let dy = 0; dy < height; dy++) {
    const k = dy / height;
    const wobble = Math.round(Math.sin(t * 30 + dy * 0.7) * (1 + k * 2));
    const half = Math.max(1, Math.round((1 - k) * 5 * Math.min(1, power * 2) + 1));
    ctx.fillStyle = k < 0.15 ? p.i : k < 0.4 ? p.y : k < 0.7 ? p.b : p.r;
    ctx.fillRect(cx - half + wobble, bottom - dy, half * 2, 1);
  }
}

// --- The audience ------------------------------------------------------------

/**
 * The audience in front of the stage, from x `from` to x `to`, their heads
 * around `bottom`: dark worms seen from behind (`worms`, in a few tints, and
 * the same `flipped`; the front row twice their size), swaying - jumping on the
 * beat once the show is on - and glow sticks waving over some of them.
 */
export function drawAudience(
  ctx: CanvasRenderingContext2D,
  from: number,
  to: number,
  bottom: number,
  t: number,
  on: boolean,
  worms: HTMLCanvasElement[],
  flipped: HTMLCanvasElement[],
  look: Look,
) {
  const beat = showBeat(t);
  const colors = look.stageLights;
  // The back row: smaller, further away.
  for (let i = 0, x = from + 7; x <= to; i++, x += 15) {
    const hop = on ? Math.round(Math.max(0, Math.sin((beat + i * 0.53) * Math.PI)) * 3) : 0;
    const img = (i % 2 ? worms : flipped)[(i * 2) % worms.length];
    ctx.globalAlpha = 0.6;
    ctx.drawImage(img, Math.round(x - img.width / 2), bottom - 30 - hop);
  }
  ctx.globalAlpha = 1;
  for (let i = 0, x = from; x <= to; i++, x += 22) {
    const lean = Math.sin(t * 2 + i) * 1.5;
    const hop = on
      ? Math.round(Math.max(0, Math.sin((beat + i * 0.37) * Math.PI)) * 6)
      : Math.round(Math.abs(Math.sin(t * 1.5 + i)) * 1);
    const img = (i % 2 ? flipped : worms)[i % worms.length];
    const w = img.width * 2;
    const h = img.height * 2;
    const left = Math.round(x - w / 2 + lean);
    const top = bottom - h + 12 - hop;
    ctx.drawImage(img, left, top, w, h);
    // Glow sticks, waving: on every third worm before the show, every other
    // one once it is on.
    if (i % (on ? 2 : 3) === 0) {
      const swing = Math.sin(t * (on ? 6 : 2) + i) * 4;
      const sx = left + w / 2 + (i % 4 < 2 ? -6 : 6);
      ctx.fillStyle = colors[i % colors.length];
      for (let s = 0; s < 6; s++) {
        ctx.fillRect(Math.round(sx + (swing * s) / 6), top - 2 - s, 1, 1);
      }
    }
  }
}

// --- Confetti and fireworks --------------------------------------------------

interface Confetto {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  spin: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
}

interface Shell {
  x: number;
  y: number;
  vy: number;
  burstY: number;
  color: string;
}

/**
 * The show's confetti and fireworks: a blast of confetti and three fireworks
 * when it starts, then confetti drifting down all the time and a firework now
 * and then (the engine calls `firework` on the beat).
 */
export class ShowFx {
  private confetti: Confetto[] = [];
  private shells: Shell[] = [];
  private sparks: Spark[] = [];
  private nextConfetto = 0;

  constructor(private colors: string[]) {}

  /**
   * The show starts: a blast of confetti over the whole stage, and fireworks.
   */
  kickoff() {
    for (let n = 0; n < 90; n++) this.addConfetto(Math.random() * VIEW_W, -Math.random() * 60);
    for (let n = 0; n < 3; n++) this.firework(40 + n * 120 + Math.random() * 40);
  }

  /**
   * A firework shot up from the stage at x (any x when not given), bursting
   * high over the arena.
   */
  firework(x = 30 + Math.random() * (VIEW_W - 60)) {
    this.shells.push({
      x,
      y: 128,
      vy: -150 - Math.random() * 30,
      burstY: 18 + Math.random() * 36,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
    });
  }

  update(dt: number, on: boolean) {
    if (on) {
      this.nextConfetto -= dt;
      while (this.nextConfetto <= 0) {
        this.nextConfetto += 0.06;
        this.addConfetto(Math.random() * VIEW_W, -2);
      }
    }
    for (const c of this.confetti) {
      c.vy = Math.min(c.vy + 40 * dt, 30);
      c.x += (c.vx + Math.sin(c.y * 0.08 + c.spin) * 14) * dt;
      c.y += c.vy * dt;
    }
    this.confetti = this.confetti.filter((c) => c.y < VIEW_H);
    for (const s of this.shells) {
      s.y += s.vy * dt;
      if (s.y > s.burstY) continue;
      for (let n = 0; n < 26; n++) {
        const angle = (n / 26) * Math.PI * 2;
        const speed = 45 + Math.random() * 20;
        this.sparks.push({
          x: s.x,
          y: s.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          max: 0.8 + Math.random() * 0.4,
          color: n % 4 ? s.color : '#ffffff',
        });
      }
    }
    this.shells = this.shells.filter((s) => s.y > s.burstY);
    for (const s of this.sparks) {
      s.life += dt;
      s.vy += 50 * dt;
      s.vx *= 0.98;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    this.sparks = this.sparks.filter((s) => s.life < s.max);
  }

  /**
   * The fireworks (behind the band: drawn before it) - see drawConfetti for
   * the confetti, in front of everything.
   */
  drawFireworks(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.shells) {
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 3);
    }
    for (const s of this.sparks) {
      ctx.globalAlpha = 1 - s.life / s.max;
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
    }
    ctx.restore();
  }

  /**
   * The confetti, in front of everything.
   */
  drawConfetti(ctx: CanvasRenderingContext2D) {
    for (const c of this.confetti) {
      ctx.fillStyle = c.color;
      // Turning as it falls: wide, then thin.
      const wide = Math.floor(c.y * 0.15 + c.spin) % 2 === 0;
      ctx.fillRect(Math.round(c.x), Math.round(c.y), wide ? 2 : 1, wide ? 1 : 2);
    }
  }

  private addConfetto(x: number, y: number) {
    this.confetti.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 20,
      vy: 10 + Math.random() * 15,
      color: this.colors[Math.floor(Math.random() * this.colors.length)],
      spin: Math.random() * 6,
    });
  }
}
