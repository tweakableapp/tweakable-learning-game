<script lang="ts">
  //============================================================================
  // RoomPicker.svelte - the player's list of rooms: every room stands alone, so
  // the player may go to any of them, in any order. Each room shows its number
  // (the one on screen), its title, and whether it is finished or still to
  // solve by asking the Assistant. GameView.svelte opens it (its "Rooms"
  // button) and moves the hero.
  //============================================================================

  import { getAppContext } from '$lib/common/context.svelte';
  import type { Room } from '$lib/game/rooms';

  interface Props {
    rooms: readonly Room[];
    /**
     * The room the player is in (its place in `rooms`).
     */
    current: number;
    /**
     * The rooms finished, by id.
     */
    finished: readonly string[];
    onPick: (index: number) => void;
    onClose: () => void;
  }
  const { rooms, current, finished, onPick, onClose }: Props = $props();

  const context = getAppContext();

  /**
   * The room the player is in takes the focus, so the arrows + Enter work at
   * once.
   */
  function focusIfCurrent(node: HTMLElement, isCurrent: boolean) {
    if (isCurrent) node.focus();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onClose();
  }

  /**
   * Arrow keys move between the rooms (they are a grid of buttons).
   */
  function onArrow(e: KeyboardEvent, i: number) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (i + step + rooms.length) % rooms.length;
    (e.currentTarget as HTMLElement)
      .closest('ol')
      ?.children[next]?.querySelector('button')
      ?.focus();
  }
</script>

<!-- The backdrop: a click outside the card closes it (Escape too, from anywhere
     inside). -->
<div
  class="picker"
  role="presentation"
  onclick={(e) => e.target === e.currentTarget && onClose()}
  onkeydown={onKeyDown}
>
  <div class="card" role="dialog" aria-modal="true" aria-labelledby="room-picker-title">
    <div class="head">
      <h2 id="room-picker-title">{context.t('Rooms', 'Salles', 'Räume', 'Salas', '部屋一覧')}</h2>
      <button
        class="close"
        type="button"
        aria-label={context.t(
          'Close the rooms',
          'Fermer les salles',
          'Räume schließen',
          'Cerrar las salas',
          '部屋の一覧を閉じる',
        )}
        onclick={onClose}>×</button
      >
    </div>
    <p class="intro">
      {context.t(
        'Each room stands on its own: go to any of them, in any order.',
        'Chaque salle se joue seule : allez dans celle que vous voulez, dans l’ordre que vous voulez.',
        'Jeder Raum steht für sich: Betritt sie in beliebiger Reihenfolge.',
        'Cada sala es independiente: ve a la que quieras, en el orden que quieras.',
        'どの部屋も独立しています：好きな部屋に、好きな順番で行けます。',
      )}
    </p>
    <ol class="rooms">
      {#each rooms as r, i (r.id)}
        {@const done = finished.includes(r.id)}
        <li>
          <button
            type="button"
            class="room"
            class:here={i === current}
            class:done
            use:focusIfCurrent={i === current}
            onkeydown={(e) => onArrow(e, i)}
            onclick={() => onPick(i)}
          >
            <span class="number" aria-hidden="true">{i + 1}</span>
            <span class="text">
              <span class="title"
                ><span class="sr-only"
                  >{context.t(
                    `Room ${i + 1}: `,
                    `Salle ${i + 1} : `,
                    `Raum ${i + 1}: `,
                    `Sala ${i + 1}: `,
                    `部屋${i + 1}：`,
                  )}</span
                >{context.t(r.title.en, r.title.fr, r.title.de, r.title.es, r.title.ja)}</span
              >
              <span class="state">
                {#if i === current}
                  {context.t(
                    'You are here',
                    'Vous êtes ici',
                    'Du bist hier',
                    'Estás aquí',
                    '現在地',
                  )}
                {:else if done}
                  {context.t('Finished', 'Terminée', 'Geschafft', 'Superada', 'クリア済み')}
                {:else if r.lesson?.history}
                  {context.t(
                    'To solve in the Changes history',
                    'À résoudre dans l’Historique',
                    'Im Änderungsverlauf zu lösen',
                    'Se resuelve en el Historial de cambios',
                    '変更履歴で解決',
                  )}
                {:else if r.lesson}
                  {context.t(
                    'To solve with the Assistant',
                    'À résoudre avec l’Assistant',
                    'Mit dem Assistenten zu lösen',
                    'Se resuelve con el Asistente',
                    'アシスタントで解決',
                  )}
                {:else}
                  {context.t(
                    'Warm-up',
                    'Échauffement',
                    'Aufwärmen',
                    'Calentamiento',
                    'ウォーミングアップ',
                  )}
                {/if}
              </span>
            </span>
            {#if done}
              <span class="check" aria-hidden="true">✓</span>
            {/if}
          </button>
        </li>
      {/each}
    </ol>
  </div>
</div>

<style>
  .picker {
    position: absolute;
    inset: 0;
    z-index: 6;
    display: flex;
    padding: 16px;
    overflow: auto;
    background: rgba(18, 30, 46, 0.45);
    animation: fade-in 0.2s ease-out;
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
  .card {
    margin: auto;
    width: min(560px, 100%);
    padding: 14px 18px 18px;
    color: #2b2233;
    background: #fff8ee;
    border: 4px solid #2b2233;
    border-radius: 18px;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.3);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h2 {
    margin: 0;
    font-size: clamp(20px, 3vw, 26px);
    font-weight: 900;
  }
  .close {
    width: 32px;
    height: 32px;
    padding: 0;
    font: inherit;
    font-size: 22px;
    font-weight: 800;
    line-height: 1;
    color: #6d5a74;
    background: none;
    border: none;
    border-radius: 8px;
    cursor: pointer;
  }
  .close:hover {
    background: rgba(43, 34, 51, 0.08);
  }
  .intro {
    margin: 6px 0 12px;
    font-size: 14px;
    line-height: 1.4;
    color: #6d5a74;
  }
  .rooms {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .room {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    font: inherit;
    text-align: left;
    color: inherit;
    background: #fff;
    border: 3px solid #2b2233;
    border-radius: 12px;
    box-shadow: 0 3px 0 #2b2233;
    cursor: pointer;
  }
  .room:hover {
    background: #fff3d6;
  }
  .room:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 #2b2233;
  }
  .room:focus-visible {
    outline: 3px solid #3a6ff0;
    outline-offset: 2px;
  }
  .room.here {
    background: #ffe48a;
  }
  .number {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: 32px;
    height: 32px;
    font-size: 16px;
    font-weight: 900;
    color: #fff7ec;
    background: #2b2233;
    border-radius: 50%;
  }
  .room.done .number {
    color: #2b2233;
    background: #86de5c;
    border: 2px solid #2b2233;
  }
  .text {
    flex: 1;
    display: grid;
    min-width: 0;
  }
  .title {
    font-size: 15px;
    font-weight: 800;
  }
  .state {
    font-size: 12px;
    font-weight: 600;
    color: #6d5a74;
  }
  .check {
    flex: none;
    font-size: 18px;
    font-weight: 900;
    color: #3f9a2a;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
