<script lang="ts">
  //============================================================================
  // PosterCloseButton.svelte - the round × close button of the concert poster
  // (GiantBanner.svelte, room 5).
  // Shown over the game when the poster has no real window of its own (a
  // plain browser). Given an `onClose`, a click calls it. Without one it is
  // OUT OF ORDER: a click makes it wobble and say "Out of order!" - the poster
  // gives it none while poster-window.ts says `closable: false`, room 5's
  // lesson: the interface of a Tweakable application can be changed too.
  //============================================================================

  import { getAppContext } from '$lib/common/context.svelte';

  interface Props {
    /**
     * What a click does. Not given = the button is out of order.
     */
    onClose?: () => void;
  }
  const { onClose }: Props = $props();

  const context = getAppContext();

  /**
   * The out-of-order button was just clicked: it wobbles, and says it is out of
   * order.
   */
  let jammed = $state(false);
  let jamTimer: ReturnType<typeof setTimeout> | undefined;

  function click() {
    if (onClose) {
      onClose();
      return;
    }
    jammed = false;
    clearTimeout(jamTimer);
    // Next frame, so a second click replays the wobble.
    requestAnimationFrame(() => {
      jammed = true;
      jamTimer = setTimeout(() => (jammed = false), 1800);
    });
  }
  $effect(() => () => clearTimeout(jamTimer));
</script>

<button
  type="button"
  class="close"
  class:jammed
  aria-label={context.t('Close', 'Fermer', 'Schließen', 'Cerrar', '閉じる')}
  onclick={click}
>
  <span aria-hidden="true">×</span>
</button>
{#if jammed}
  <span class="out-of-order" role="status"
    >{context.t(
      'Out of order!',
      'Hors service !',
      'Außer Betrieb!',
      '¡Fuera de servicio!',
      '故障中！',
    )}</span
  >
{/if}

<style>
  /* Sizes in cqmin: the poster around it is a size container. */
  .close {
    position: absolute;
    top: -3cqmin;
    right: -3cqmin;
    width: 11cqmin;
    height: 11cqmin;
    display: grid;
    place-items: center;
    padding: 0;
    font: inherit;
    font-size: 9cqmin;
    font-weight: 900;
    line-height: 1;
    color: #2b2233;
    background: #fff7ec;
    border: 0.9cqmin solid #2b2233;
    border-radius: 50%;
    box-shadow: 0 0.8cqmin 0 rgba(0, 0, 0, 0.35);
    transform: rotate(10deg);
    cursor: pointer;
  }
  .close span {
    margin-top: -0.6cqmin;
  }
  .close.jammed {
    animation: jam 0.5s ease-out;
  }
  @keyframes jam {
    20% {
      transform: rotate(-14deg);
    }
    40% {
      transform: rotate(22deg);
    }
    60% {
      transform: rotate(-6deg);
    }
    80% {
      transform: rotate(14deg);
    }
  }
  .out-of-order {
    position: absolute;
    top: 9cqmin;
    right: -1cqmin;
    padding: 0.4em 0.8em;
    font-size: 3.6cqmin;
    font-weight: 900;
    color: #fff7ec;
    background: #e0412f;
    border: 0.6cqmin solid #2b2233;
    border-radius: 1.4cqmin;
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
