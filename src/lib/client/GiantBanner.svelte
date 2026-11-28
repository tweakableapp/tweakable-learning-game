<script lang="ts">
  //============================================================================
  // GiantBanner.svelte - the giant concert poster of room 5, "The giant
  // banner": The Spaggs play tonight!
  // While the player is in that room, the poster opens in its OWN window - a
  // real window of the operating system, over the game (the app's main
  // process opens it: electron/game.cjs; it shows src/routes/poster). Without
  // one (a plain browser: the tests), it hangs over the middle of the game
  // picture instead. Either way the room's door stays shut while it is open
  // (this tells GameView through `onOpen`) - the hero walks freely.
  // How it opens is in poster-window.ts: as shipped `closable: false`, so its ×
  // close button is OUT OF ORDER on purpose and NOTHING closes the poster -
  // that is the room's lesson: the interface of a Tweakable application can be
  // changed too, not only its world (a working close button, a smaller poster,
  // no poster...). Once closed, it stays closed until the hero comes back into
  // the room.
  //============================================================================

  import { onMount } from 'svelte';
  import { getAppContext } from '$lib/common/context.svelte';
  import PosterArt from './PosterArt.svelte';
  import PosterCloseButton from './PosterCloseButton.svelte';
  import { POSTER_WINDOW } from './poster-window';

  interface Props {
    /**
     * The room the player is in (its id in rooms.ts).
     */
    roomId: string;
    /**
     * Called with true while the poster is open (the room's door stays shut),
     * false once it is not.
     */
    onOpen: (open: boolean) => void;
    /**
     * The player met the out-of-order close button (the real window opened,
     * or refused to close): a room guide's step.
     */
    onTried: () => void;
  }
  const { roomId, onOpen, onTried }: Props = $props();

  const context = getAppContext();
  const tw = () => (typeof window !== 'undefined' ? window.tweakable : undefined);

  /**
   * The room the poster hangs in.
   */
  const POSTER_ROOM = 'giant-banner';
  /**
   * The app can open the poster in a real window of its own.
   */
  const ownWindow = !!tw()?.game?.openPoster;
  /**
   * Closed (only a working close button does it), until the hero leaves the
   * room.
   */
  let closed = $state(false);
  $effect(() => {
    if (roomId !== POSTER_ROOM) closed = false;
  });
  const shown = $derived(roomId === POSTER_ROOM && !closed);

  $effect(() => {
    onOpen(shown);
    return () => onOpen(false);
  });

  // The real window: opened while the poster is shown (again after a reload:
  // the app's main process keeps the window, and takes the rules as they are
  // now), closed when the hero leaves the room or the game.
  $effect(() => {
    if (!ownWindow) return;
    if (!shown) {
      void tw()?.game?.closePoster?.();
      return;
    }
    void tw()?.game?.openPoster?.({ ...POSTER_WINDOW });
    onTried();
  });
  onMount(() => {
    if (!ownWindow) return;
    tw()?.game?.onPosterClosed?.(() => {
      closed = true;
    });
    tw()?.game?.onPosterJammed?.(() => {
      onTried();
    });
    return () => void tw()?.game?.closePoster?.();
  });

  function close() {
    closed = true;
  }
</script>

{#if shown && !ownWindow}
  <div class="banner" role="dialog" aria-label="The Spaggs - Philosophy of the Worm">
    <div class="poster">
      <PosterArt framed>
        <PosterCloseButton onClose={POSTER_WINDOW.closable ? close : undefined} />
      </PosterArt>
    </div>
  </div>
{/if}

<style>
  /*
   * Over the middle of the game picture (GameView places this component on it),
   * so the room shows around it - under the hints panel, the title screen and
   * the cards.
   */
  .banner {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
    animation: drop 0.45s cubic-bezier(0.3, 1.4, 0.5, 1);
  }
  @keyframes drop {
    from {
      transform: translateY(-60%);
      opacity: 0;
    }
  }
  .poster {
    width: 70%;
    height: 80%;
    pointer-events: auto;
  }
</style>
