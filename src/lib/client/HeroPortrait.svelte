<script lang="ts">
  //============================================================================
  // HeroPortrait.svelte - the hero, drawn big from its sprite (HERO_ID in
  // sprites.ts), blinking now and then.
  // Used on the title screen. Every game pixel stays a crisp square (CSS
  // pixelated scaling).
  //============================================================================

  import { onMount } from 'svelte';
  import { HERO_ID, HEROES, heroFrames } from '$lib/game/sprites';
  import { LOOK } from '$lib/game/looks';
  import { gridToCanvas } from '$lib/game/pixels';

  interface Props {
    /**
     * The drawn size in CSS pixels (a multiple of 16 keeps the pixels even).
     */
    size?: number;
  }
  const { size = 128 }: Props = $props();

  let canvas: HTMLCanvasElement;

  onMount(() => {
    const hero = HEROES.find((h) => h.id === HERO_ID) ?? HEROES[0];
    const frames = heroFrames(hero);
    const idle = gridToCanvas(frames.idle, LOOK.palette);
    const blink = gridToCanvas(frames.blink, LOOK.palette);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const show = (img: HTMLCanvasElement) => {
      ctx.clearRect(0, 0, 16, 16);
      ctx.drawImage(img, 0, 0);
    };
    show(idle);
    // A blink every few seconds, like in the game.
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      show(blink);
      timer = setTimeout(() => {
        show(idle);
        timer = setTimeout(loop, 3400);
      }, 130);
    };
    timer = setTimeout(loop, 2200);
    return () => clearTimeout(timer);
  });
</script>

<canvas bind:this={canvas} width="16" height="16" style:width="{size}px" style:height="{size}px"
></canvas>

<style>
  canvas {
    display: block;
    image-rendering: pixelated;
  }
</style>
