<script lang="ts">
  //============================================================================
  // RoomDoneCard.svelte - shown once, when the player finishes a room with a
  // lesson (rooms.ts) for the first time: what they just learned, and the other
  // ways it could have been solved (there was no single right answer).
  // The game waits behind it, the hero at the room's door; Continue (a click,
  // Enter after a short while, or Escape) goes through - never Space, the jump
  // key (see READY_AFTER_MS). GameView.svelte decides when it shows. A lesson's
  // `tip` adds one more line (room 13: the other Containment settings), maybe
  // with a button to a section of the Assistant's Settings.
  //============================================================================

  import { getAppContext } from '$lib/common/context.svelte';
  import type { Room, Text } from '$lib/game/rooms';
  import RichText from './RichText.svelte';
  import './game-card.css';

  interface Props {
    /**
     * The room just finished (it has a lesson).
     */
    room: Room;
    onContinue: () => void;
  }
  const { room, onContinue }: Props = $props();

  const context = getAppContext();
  const t = (text: Text) => context.t(text.en, text.fr, text.de, text.es, text.ja);
  const tw = () => (typeof window !== 'undefined' ? window.tweakable : undefined);

  function openTip() {
    const section = room.lesson?.tip?.section;
    if (section) void tw()?.assistant?.openSettings?.(section);
  }

  /**
   * The button takes the focus, so Enter goes on.
   */
  function focusOnMount(node: HTMLElement) {
    node.focus();
  }

  /**
   * The card shows the moment the hero reaches the door - often in the middle
   * of a jump. Space is the jump key, so it never "clicks" Continue here (a
   * player still jumping would skip the card unread); Enter does, but only
   * after a short while, and a key held down (repeating) never counts.
   */
  const READY_AFTER_MS = 600;
  let ready = $state(false);
  $effect(() => {
    const timer = setTimeout(() => (ready = true), READY_AFTER_MS);
    return () => clearTimeout(timer);
  });

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === ' ' || (e.key === 'Enter' && (!ready || e.repeat))) {
      e.preventDefault();
      return;
    }
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onContinue();
  }

  function onPlay() {
    if (ready) onContinue();
  }
</script>

<div
  class="game-card-backdrop"
  role="dialog"
  aria-modal="true"
  aria-labelledby="room-done-title"
  tabindex="-1"
  onkeydown={onKeyDown}
>
  <div class="game-card">
    <p class="game-card-badge">
      {context.t(
        'Room finished',
        'Salle terminée',
        'Raum geschafft',
        'Sala superada',
        '部屋クリア',
      )}
    </p>
    <h2 id="room-done-title">{t(room.title)}</h2>
    {#if room.lesson}
      <p class="learned"><RichText text={t(room.lesson.learned)} /></p>
      <p class="other"><RichText text={t(room.lesson.otherWays)} /></p>
      {#if room.lesson.tip}
        <p class="tip">
          <RichText text={t(room.lesson.tip.text)} />
          {#if room.lesson.tip.button && room.lesson.tip.section && tw()?.assistant?.openSettings}
            <button class="tip-open" type="button" onclick={openTip}
              >{t(room.lesson.tip.button)}</button
            >
          {/if}
        </p>
      {/if}
    {/if}
    <div class="game-card-actions">
      <button class="game-card-play" type="button" use:focusOnMount onclick={onPlay}>
        {context.t('Continue', 'Continuer', 'Weiter', 'Continuar', '続ける')}
      </button>
    </div>
  </div>
</div>

<style>
  .learned {
    margin: 10px 0 0;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.45;
  }
  .other {
    margin: 10px 0 0;
    font-size: 13px;
    line-height: 1.45;
    color: #6d5a74;
  }
  .tip {
    margin: 12px 0 0;
    padding: 8px 12px;
    font-size: 13px;
    line-height: 1.45;
    background: #fff1d6;
    border: 2px dashed #e0a414;
    border-radius: 10px;
  }
  .tip-open {
    display: inline-block;
    margin-left: 4px;
    padding: 2px 10px;
    font: inherit;
    font-size: 13px;
    font-weight: 800;
    color: #2b2233;
    background: #ffd23f;
    border: 2px solid #2b2233;
    border-radius: 999px;
    cursor: pointer;
  }
  .tip-open:hover {
    background: #ffe07a;
  }
  .tip-open:focus-visible {
    outline: 3px solid #3a6ff0;
    outline-offset: 2px;
  }
</style>
