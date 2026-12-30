<script lang="ts">
  //============================================================================
  // ToBeContinuedCard.svelte - the end of the game, for now: shown when the
  // hero goes through a door that leads past the last room of ROOMS (rooms.ts:
  // no room there yet), after that room's "Room finished" card. The hero stays
  // in that room, finished; "Pick a room" opens the room picker (a click, or
  // Enter after a short while - never Space, the jump key), Escape just closes
  // the card. GameView.svelte decides when it shows.
  //============================================================================

  import { getAppContext } from '$lib/common/context.svelte';
  import './game-card.css';

  interface Props {
    /**
     * Close the card and open the room picker.
     */
    onPickRoom: () => void;
    /**
     * Close the card, the hero still in her room (Escape).
     */
    onClose: () => void;
  }
  const { onPickRoom, onClose }: Props = $props();

  const context = getAppContext();

  /**
   * The button takes the focus, so Enter opens the room picker.
   */
  function focusOnMount(node: HTMLElement) {
    node.focus();
  }

  /**
   * The card can show the moment the hero reaches the door, in the middle of a
   * jump: Space (the jump key) never "clicks" its button, and Enter does only
   * after a short while (as RoomDoneCard.svelte), never a key held down.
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
    onClose();
  }

  function onPick() {
    if (ready) onPickRoom();
  }
</script>

<div
  class="game-card-backdrop"
  role="dialog"
  aria-modal="true"
  aria-labelledby="to-be-continued-title"
  tabindex="-1"
  onkeydown={onKeyDown}
>
  <div class="game-card">
    <h2 id="to-be-continued-title">
      {context.t(
        'To be continued...',
        'À suivre...',
        'Fortsetzung folgt...',
        'Continuará...',
        'つづく...',
      )}
    </h2>
    <p>
      {context.t(
        'The Spaggs’ big show is still being set up: the game ends here for now. Every room stays open - pick one with the Rooms button.',
        'Le grand concert des Spaggs se prépare encore : le jeu s’arrête ici pour l’instant. Toutes les salles restent ouvertes - choisissez-en une avec le bouton Salles.',
        'Die große Show von The Spaggs wird noch aufgebaut: Das Spiel endet vorerst hier. Jeder Raum bleibt offen - wähl einen mit dem Knopf „Räume“.',
        'El gran concierto de The Spaggs todavía se está montando: por ahora, el juego termina aquí. Todas las salas siguen abiertas: elige una con el botón Salas.',
        'The Spaggsの大舞台はまだ準備中です：今のところ、ゲームはここで終わりです。どの部屋にもいつでも入れます：「部屋一覧」ボタンで選んでください。',
      )}
    </p>
    <div class="game-card-actions">
      <button class="game-card-play" type="button" use:focusOnMount onclick={onPick}>
        {context.t(
          'Pick a room',
          'Choisir une salle',
          'Raum wählen',
          'Elige una sala',
          '部屋を選択',
        )}
      </button>
    </div>
  </div>
</div>

<style>
  h2 {
    margin-top: 0;
  }
  p {
    margin: 10px 0 0;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.45;
  }
</style>
