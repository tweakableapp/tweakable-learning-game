<script lang="ts">
  //============================================================================
  // PixelSprite.svelte - one of the game's text drawings (sprites.ts) shown on
  // the page, scaled up with every game pixel kept a crisp square (CSS
  // pixelated scaling). `width` is any CSS width; the height follows.
  //============================================================================

  import { onMount } from 'svelte';
  import type { Grid } from '$lib/game/sprites';
  import { LOOK } from '$lib/game/looks';
  import { gridToCanvas } from '$lib/game/pixels';

  interface Props {
    grid: Grid;
    /**
     * The drawn width, in any CSS unit.
     */
    width: string;
    /**
     * Mirror it left to right.
     */
    flip?: boolean;
    /**
     * What it shows, for screen readers (none = decorative).
     */
    label?: string;
  }
  const { grid, width, flip = false, label }: Props = $props();

  let canvas: HTMLCanvasElement;

  onMount(() => {
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.drawImage(gridToCanvas(grid, LOOK.palette, flip), 0, 0);
  });
</script>

<canvas
  bind:this={canvas}
  width={grid[0]?.length ?? 0}
  height={grid.length}
  style:width
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : true}
></canvas>

<style>
  canvas {
    display: block;
    height: auto;
    image-rendering: pixelated;
  }
</style>
