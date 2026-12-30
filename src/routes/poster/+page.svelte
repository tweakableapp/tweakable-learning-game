<script lang="ts">
  //============================================================================
  // The concert poster's own window (room 5): the page the app's main process
  // shows in it (electron/game.cjs openPoster) - only the poster, nothing of
  // the game around it (the root layout leaves this page bare). When its
  // window refuses to close (poster-window.ts: `closable: false`), the main
  // process says so here, and the poster says "Out of order!".
  //============================================================================

  import { onMount } from 'svelte';
  import { getAppContext } from '$lib/common/context.svelte';
  import PosterArt from '$lib/client/PosterArt.svelte';

  const context = getAppContext();

  let jammed = $state(false);
  let jamTimer: ReturnType<typeof setTimeout> | undefined;

  onMount(() => {
    window.tweakable?.game?.onPosterJammed?.(() => {
      jammed = false;
      clearTimeout(jamTimer);
      // Next frame, so a second try replays the tag.
      requestAnimationFrame(() => {
        jammed = true;
        jamTimer = setTimeout(() => (jammed = false), 1800);
      });
    });
    return () => clearTimeout(jamTimer);
  });
</script>

<svelte:head>
  <title>The Spaggs - Philosophy of the Worm</title>
</svelte:head>

<main class="window">
  <PosterArt />
  {#if jammed}
    <span class="out-of-order" role="status">
      {context.t(
        'Out of order!',
        'Hors service !',
        'Außer Betrieb!',
        '¡Fuera de servicio!',
        '故障中！',
      )}
    </span>
  {/if}
</main>

<style>
  .window {
    position: fixed;
    inset: 0;
    overflow: hidden;
    /* The game's own font (GameView.svelte). */
    font-family: ui-rounded, 'SF Pro Rounded', 'Nunito', 'Segoe UI', system-ui, sans-serif;
  }
  .out-of-order {
    position: absolute;
    top: 14px;
    right: 14px;
    padding: 0.4em 0.8em;
    font-size: 18px;
    font-weight: 900;
    color: #fff7ec;
    background: #e0412f;
    border: 3px solid #2b2233;
    border-radius: 8px;
    transform: rotate(-4deg);
    animation: tag-in 0.2s ease-out;
  }
  @keyframes tag-in {
    from {
      opacity: 0;
      transform: rotate(-4deg) scale(0.6);
    }
  }
</style>
