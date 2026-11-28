//==============================================================================
// drawing-picture.svelte.ts - the costume designer's drawing of the hero's
// stage outfit (room 12, sprites.ts STAGE_DRAWING) as a real picture: big, on
// a sheet of paper, in the game's colors. "Save the drawing" (her speech
// bubble, the room guide) saves it as a FILE on the player's computer - their
// system's own Save dialog, in their Downloads folder; the player then gives
// that file to the Assistant (its paperclip button) - the room's lesson: a
// file from your own computer.
//==============================================================================

import { LOOK } from '$lib/game/looks';
import { ctx2d, gridToCanvas, makeCanvas } from '$lib/game/pixels';
import { STAGE_DRAWING } from '$lib/game/sprites';

/**
 * Pixels of the picture per pixel of the drawing, and the paper around it.
 */
const SCALE = 14;
const MARGIN = 32;
const PAPER = '#fbf8ef';
const PENCIL = '#d8d0c0';

/**
 * The drawing on its sheet of paper.
 */
function drawingCanvas(): HTMLCanvasElement {
  const w = (STAGE_DRAWING[0]?.length ?? 16) * SCALE + MARGIN * 2;
  const h = STAGE_DRAWING.length * SCALE + MARGIN * 2;
  const canvas = makeCanvas(w, h);
  const ctx = ctx2d(canvas);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = PENCIL;
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    gridToCanvas(STAGE_DRAWING, LOOK.palette),
    MARGIN,
    MARGIN,
    w - MARGIN * 2,
    h - MARGIN * 2,
  );
  return canvas;
}

/**
 * The picture as a PNG data URL (the room guide shows it small).
 */
export function drawingDataUrl(): string {
  return drawingCanvas().toDataURL('image/png');
}

/**
 * The file's name, as the Save dialog offers it.
 */
const FILE_NAME = 'stage-outfit.png';

/**
 * Where the drawing was saved (the speech bubble and the room guide show the
 * same): a full path in Tweakable, the file's name in a browser (its own
 * downloads); null = not saved yet, or the save failed (`failed`).
 */
export const drawingFile = $state<{ saved: string | null; failed: boolean }>({
  saved: null,
  failed: false,
});

/**
 * Save the picture as a file: through the app's main process when the game
 * runs in Tweakable (the system's Save dialog), else a browser download. A
 * cancelled dialog changes nothing.
 */
export async function saveDrawing(title: string): Promise<void> {
  const tw = typeof window !== 'undefined' ? window.tweakable : undefined;
  if (tw?.game?.saveImage) {
    try {
      const file: unknown = await tw.game.saveImage(drawingDataUrl(), FILE_NAME, title);
      if (typeof file === 'string' && file) {
        drawingFile.saved = file;
        drawingFile.failed = false;
      }
    } catch {
      drawingFile.failed = true;
    }
    return;
  }
  try {
    const link = document.createElement('a');
    link.href = drawingDataUrl();
    link.download = FILE_NAME;
    link.click();
    drawingFile.saved = FILE_NAME;
    drawingFile.failed = false;
  } catch {
    drawingFile.failed = true;
  }
}

/**
 * The saved file, shown in the player's file manager (Tweakable only).
 */
export function showSavedDrawing(): void {
  void window.tweakable?.game?.showSavedImage?.();
}

/**
 * Whether "Show in folder" can work here.
 */
export function canShowSavedDrawing(): boolean {
  return typeof window !== 'undefined' && !!window.tweakable?.game?.showSavedImage;
}
