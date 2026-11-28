<script lang="ts">
  //============================================================================
  // ChangedGameCard.svelte - shown by New game when the game's code was changed
  // (the core says so: window.tweakable.game.getChanged: its code differs from
  // the version installed). Starting over only resets the progress; the changes
  // stay. So this card explains the way back to the game as installed: the
  // change history ("History" in the Assistant's Settings), the way any
  // Tweakable application goes back to an earlier state - nothing is lost
  // there. The game cannot restore itself: only the player's click on Restore
  // in the History does. GameView.svelte decides when it shows.
  //============================================================================

  import { getAppContext } from '$lib/common/context.svelte';
  import RichText from './RichText.svelte';
  import './game-card.css';

  interface Props {
    /**
     * The History row that brings the installed game back, as the History names
     * it in English (null = the base row, at the very bottom).
     */
    row: string | null;
    /**
     * X when that row is the History's "Official version X" (the game without
     * the player's changes): named in the player's language. Null otherwise.
     */
    official: string | null;
    /**
     * Open the History (the Assistant's Settings), where the player restores
     * the original.
     */
    onOpenHistory: () => void;
    /**
     * Play on from the first room, with the changes.
     */
    onKeep: () => void;
    /**
     * Back to the title screen (Escape).
     */
    onClose: () => void;
  }
  const { row, official, onOpenHistory, onKeep, onClose }: Props = $props();

  const context = getAppContext();

  /**
   * The main button takes the focus, so Enter opens the History right away
   * (after the title screen's own button, which mounts in the same update and
   * takes it too).
   */
  function focusOnMount(node: HTMLElement) {
    setTimeout(() => node.focus());
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onClose();
  }
</script>

<div
  class="game-card-backdrop changed"
  role="dialog"
  aria-modal="true"
  aria-labelledby="changed-title"
  tabindex="-1"
  onkeydown={onKeyDown}
>
  <div class="game-card card">
    <p class="game-card-badge badge">{context.t('Changed game', 'Jeu modifié')}</p>
    <h2 id="changed-title">{context.t('Your game was changed', 'Votre jeu a été modifié')}</h2>
    <p class="lead">
      {context.t(
        'Since you asked the Assistant to change something, the game itself was changed - its code, not just your progress. Starting over brings you back to the first room, but it does not undo those changes.',
        'Comme vous avez demandé à l’Assistant de modifier quelque chose, c’est le jeu lui-même qui a été modifié - son code, pas seulement votre progression. Recommencer vous ramène à la première salle, mais n’annule pas ces modifications.',
      )}
    </p>
    <p>
      {context.t(
        'This game is a Tweakable application, like any other. To get it back as you installed it, use the History: it is how any Tweakable application goes back to an earlier state. Nothing is lost - your changes stay in it, ready to come back.',
        'Ce jeu est une application Tweakable, comme toutes les autres. Pour le retrouver tel que vous l’avez installé, utilisez l’historique : c’est ainsi que toute application Tweakable revient à un état antérieur. Rien n’est perdu - vos modifications y restent, prêtes à revenir.',
      )}
    </p>
    <ol class="steps">
      <li>
        <RichText
          text={context.t(
            'Open the History with the button below. You can also reach it at any time: open the Assistant, then its `Settings`, then `Changes history`.',
            'Ouvrez l’historique avec le bouton ci-dessous. Vous pouvez aussi y accéder à tout moment : ouvrez l’Assistant, puis ses `Paramètres`, puis `Historique des modifications`.',
          )}
        />
      </li>
      <li>
        {#if official}
          <RichText
            text={context.t(
              `Near the bottom, on “Official version ${official}” (the game without your changes), click \`Restore this version\`, then \`Restore\`.`,
              `Près du bas, sur « Version officielle ${official} » (le jeu sans vos modifications), cliquez sur \`Restaurer cette version\`, puis \`Restaurer\`.`,
            )}
          />
        {:else if row}
          <RichText
            text={context.t(
              `On “${row}” (the game as you installed it), click \`Restore this version\`, then \`Restore\`.`,
              `Sur « ${row} » (le jeu tel que vous l’avez installé), cliquez sur \`Restaurer cette version\`, puis \`Restaurer\`.`,
            )}
          />
        {:else}
          <RichText
            text={context.t(
              'At the very bottom, on `First installed version`, click `Restore this version`, then `Restore`.',
              'Tout en bas, sur `Première version installée`, cliquez sur `Restaurer cette version`, puis `Restaurer`.',
            )}
          />
        {/if}
      </li>
      <li>
        {context.t(
          'The game restarts as you installed it.',
          'Le jeu redémarre tel que vous l’avez installé.',
        )}
      </li>
    </ol>
    <div class="game-card-actions">
      <button class="game-card-play" type="button" use:focusOnMount onclick={onOpenHistory}>
        {context.t('Open the History', 'Ouvrir l’historique')}
      </button>
      <button class="game-card-secondary" type="button" onclick={onKeep}>
        {context.t('Keep my changes', 'Garder mes modifications')}
      </button>
    </div>
  </div>
</div>

<style>
  /* Over the title screen and the other cards. */
  .changed {
    z-index: 7;
  }
  .card {
    width: min(500px, 100%);
  }
  .badge {
    background: #ffc65c;
  }
  p:not(.badge) {
    margin: 10px 0 0;
    font-size: 14px;
    line-height: 1.45;
  }
  .lead {
    font-size: 15px;
    font-weight: 600;
  }
  .steps {
    margin: 10px 0 0;
    padding-left: 1.4em;
    font-size: 14px;
    line-height: 1.5;
  }
</style>
