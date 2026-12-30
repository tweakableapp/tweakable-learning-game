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
    <p class="game-card-badge badge">
      {context.t(
        'Changed game',
        'Jeu modifié',
        'Geändertes Spiel',
        'Juego modificado',
        '変更されたゲーム',
      )}
    </p>
    <h2 id="changed-title">
      {context.t(
        'Your game was changed',
        'Votre jeu a été modifié',
        'Dein Spiel wurde geändert',
        'Tu juego cambió',
        'ゲームが変更されました',
      )}
    </h2>
    <p class="lead">
      {context.t(
        'Since you asked the Assistant to change something, the game itself was changed - its code, not just your progress. Starting over brings you back to the first room, but it does not undo those changes.',
        'Comme vous avez demandé à l’Assistant de modifier quelque chose, c’est le jeu lui-même qui a été modifié - son code, pas seulement votre progression. Recommencer vous ramène à la première salle, mais n’annule pas ces modifications.',
        'Da du den Assistenten gebeten hast, etwas zu ändern, wurde das Spiel selbst geändert - sein Code, nicht nur dein Fortschritt. Ein Neuanfang bringt dich zurück in den ersten Raum, macht diese Änderungen aber nicht rückgängig.',
        'Como le pediste al Asistente que cambiara algo, el propio juego cambió: su código, no solo tu progreso. Empezar de nuevo te lleva a la primera sala, pero no deshace esos cambios.',
        'アシスタントに変更を頼んだので、ゲームそのもの（進行状況だけでなく、そのコード）が変わっています。最初からやり直すと最初の部屋に戻りますが、それらの変更は元に戻りません。',
      )}
    </p>
    <p>
      {context.t(
        'This game is a Tweakable application, like any other. To get it back as you installed it, use the History: it is how any Tweakable application goes back to an earlier state. Nothing is lost - your changes stay in it, ready to come back.',
        'Ce jeu est une application Tweakable, comme toutes les autres. Pour le retrouver tel que vous l’avez installé, utilisez l’historique : c’est ainsi que toute application Tweakable revient à un état antérieur. Rien n’est perdu - vos modifications y restent, prêtes à revenir.',
        'Dieses Spiel ist eine Tweakable-App wie jede andere. Um es so zurückzubekommen, wie du es installiert hast, nimm den Verlauf: So kehrt jede Tweakable-App zu einem früheren Stand zurück. Nichts geht verloren - deine Änderungen bleiben darin, bereit, zurückzukommen.',
        'Este juego es una app de Tweakable, como cualquier otra. Para dejarlo como lo instalaste, usa el Historial: así vuelve cualquier app de Tweakable a un estado anterior. No se pierde nada: tus cambios se quedan en él, listos para volver.',
        'このゲームは、ほかと同じTweakableアプリです。インストールしたときの状態に戻すには、履歴を使ってください：どのTweakableアプリも、履歴で以前の状態に戻ります。何も失われません：変更は履歴に残り、いつでも戻せます。',
      )}
    </p>
    <ol class="steps">
      <li>
        <RichText
          text={context.t(
            'Open the History with the button below. You can also reach it at any time: open the Assistant, then its `Settings`, then `Changes history`.',
            'Ouvrez l’historique avec le bouton ci-dessous. Vous pouvez aussi y accéder à tout moment : ouvrez l’Assistant, puis ses `Paramètres`, puis `Historique des modifications`.',
            'Öffne den Verlauf mit dem Knopf unten. Du erreichst ihn auch jederzeit: Öffne den Assistenten, dann seine `Einstellungen`, dann `Änderungsverlauf`.',
            'Abre el Historial con el botón de abajo. También puedes llegar a él en cualquier momento: abre el Asistente, luego sus `Ajustes` y luego `Historial de cambios`.',
            '下のボタンで履歴を開いてください。いつでも開けます：アシスタントを開き、`設定`から`変更履歴`を開いてください。',
          )}
        />
      </li>
      <li>
        {#if official}
          <RichText
            text={context.t(
              `Near the bottom, on “Official version ${official}” (the game without your changes), click \`Restore this version\`, then \`Restore\`.`,
              `Près du bas, sur « Version officielle ${official} » (le jeu sans vos modifications), cliquez sur \`Restaurer cette version\`, puis \`Restaurer\`.`,
              `Klicke weiter unten bei „Offizielle Version ${official}“ (das Spiel ohne deine Änderungen) auf \`Diese Version wiederherstellen\`, dann auf \`Wiederherstellen\`.`,
              `Cerca del final, en “Versión oficial ${official}” (el juego sin tus cambios), haz clic en \`Restaurar esta versión\` y luego en \`Restaurar\`.`,
              `下のほうにある「公式バージョン${official}」（変更なしのゲーム）で\`このバージョンを復元\`をクリックし、続けて\`復元\`をクリックしてください。`,
            )}
          />
        {:else if row}
          <RichText
            text={context.t(
              `On “${row}” (the game as you installed it), click \`Restore this version\`, then \`Restore\`.`,
              `Sur « ${row} » (le jeu tel que vous l’avez installé), cliquez sur \`Restaurer cette version\`, puis \`Restaurer\`.`,
              `Klicke bei „${row}“ (das Spiel, wie du es installiert hast) auf \`Diese Version wiederherstellen\`, dann auf \`Wiederherstellen\`.`,
              `En “${row}” (el juego tal como lo instalaste), haz clic en \`Restaurar esta versión\` y luego en \`Restaurar\`.`,
              `「${row}」（インストールしたときのゲーム）で\`このバージョンを復元\`をクリックし、続けて\`復元\`をクリックしてください。`,
            )}
          />
        {:else}
          <RichText
            text={context.t(
              'At the very bottom, on `First installed version`, click `Restore this version`, then `Restore`.',
              'Tout en bas, sur `Première version installée`, cliquez sur `Restaurer cette version`, puis `Restaurer`.',
              'Klicke ganz unten bei `Erste installierte Version` auf `Diese Version wiederherstellen`, dann auf `Wiederherstellen`.',
              'Abajo del todo, en `Primera versión instalada`, haz clic en `Restaurar esta versión` y luego en `Restaurar`.',
              'いちばん下の`最初にインストールしたバージョン`で`このバージョンを復元`をクリックし、次に`復元`をクリックしてください。',
            )}
          />
        {/if}
      </li>
      <li>
        {context.t(
          'The game restarts as you installed it.',
          'Le jeu redémarre tel que vous l’avez installé.',
          'Das Spiel startet neu, so wie du es installiert hast.',
          'El juego vuelve a empezar tal como lo instalaste.',
          'ゲームはインストールしたときの状態からやり直しになります。',
        )}
      </li>
    </ol>
    <div class="game-card-actions">
      <button class="game-card-play" type="button" use:focusOnMount onclick={onOpenHistory}>
        {context.t(
          'Open the History',
          'Ouvrir l’historique',
          'Verlauf öffnen',
          'Abrir el Historial',
          '履歴を開く',
        )}
      </button>
      <button class="game-card-secondary" type="button" onclick={onKeep}>
        {context.t(
          'Keep my changes',
          'Garder mes modifications',
          'Meine Änderungen behalten',
          'Conservar mis cambios',
          '変更を保持',
        )}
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
