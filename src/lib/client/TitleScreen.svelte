<script lang="ts">
  //============================================================================
  // TitleScreen.svelte - the screen over the game at launch: the title with the
  // hero, what the game is about, the controls, and Start (or Continue / New
  // game when a game was already started). Escape in the game brings it back.
  // GameView.svelte decides when it shows.
  //============================================================================

  import { getAppContext } from '$lib/common/context.svelte';
  import AssistantMark from './AssistantMark.svelte';
  import HeroPortrait from './HeroPortrait.svelte';

  interface Props {
    /**
     * A game was already started: offer Continue + New game rather than Start.
     */
    canContinue: boolean;
    /**
     * Whether an AI is connected (the Assistant can change the game); null
     * while unknown.
     */
    aiConnected: boolean | null;
    onStart: () => void;
    onContinue: () => void;
    onNewGame: () => void;
  }
  const { canContinue, aiConnected, onStart, onContinue, onNewGame }: Props = $props();

  const context = getAppContext();
  const tw = () => (typeof window !== 'undefined' ? window.tweakable : undefined);

  /**
   * New game over a started one asks first (it forgets the rooms finished).
   */
  let confirmingNew = $state(false);

  /**
   * No AI yet: the Assistant's guided "Connect an AI" screen. Connected: its
   * Settings > AI, to change it.
   */
  function connectAi() {
    void tw()?.assistant?.openSettings?.('connect');
  }

  function changeAi() {
    void tw()?.assistant?.openSettings?.('ai');
  }

  /**
   * The main button takes the focus, so Enter (or Space) starts right away.
   */
  function focusOnMount(node: HTMLElement) {
    node.focus();
  }
</script>

<div class="title-screen" role="dialog" aria-modal="false" aria-labelledby="game-title">
  <div class="card">
    <div class="head">
      <div class="portrait"><HeroPortrait size={112} /></div>
      <div>
        <h1 id="game-title">Tweak Quest</h1>
        <p class="tagline">
          {context.t(
            'A little world that changes when you ask.',
            'Un petit monde qui change quand vous le demandez.',
            'Eine kleine Welt, die sich ändert, wenn du darum bittest.',
            'Un pequeño mundo que cambia cuando se lo pides.',
            '頼めば変わる、小さな世界。',
          )}
        </p>
      </div>
    </div>

    <p class="premise">
      {context.t(
        'Tonight your band, The Spaggs, plays its big show - and you, its guitarist, are late! Some doors on the way will not open by playing alone: to get through, you will ask the Assistant to change the game itself - and you will learn how Tweakable works along the way.',
        'Ce soir, votre groupe, The Spaggs, donne son grand concert - et vous, sa guitariste, êtes en retard ! Certaines portes sur la route ne s’ouvriront pas en jouant seulement : pour passer, vous demanderez à l’Assistant de modifier le jeu lui-même - et vous apprendrez au passage comment fonctionne Tweakable.',
        'Heute Abend spielt deine Band, The Spaggs, ihre große Show - und du, ihre Gitarristin, kommst zu spät! Manche Türen auf dem Weg gehen durch bloßes Spielen nicht auf: Um durchzukommen, bittest du den Assistenten, das Spiel selbst zu ändern - und lernst nebenbei, wie Tweakable funktioniert.',
        'Esta noche tu banda, The Spaggs, da su gran concierto, ¡y tú, su guitarrista, llegas tarde! Algunas puertas del camino no se abrirán solo jugando: para pasar, le pedirás al Asistente que cambie el propio juego, y de paso aprenderás cómo funciona Tweakable.',
        '今夜はあなたのバンド、The Spaggsの大事なライブです。なのに、ギタリストのあなたが遅刻しています！途中には、プレイするだけでは開かないドアがあります：通り抜けるには、アシスタントにゲームそのものを変えるよう頼むことになります。そうしながら、Tweakableの仕組みを学べます。',
      )}
    </p>

    <ul
      class="controls"
      aria-label={context.t('Controls', 'Commandes', 'Steuerung', 'Controles', '操作方法')}
    >
      <li>
        <span class="keys"><kbd>←</kbd><kbd>→</kbd></span>
        {context.t('Walk', 'Marcher', 'Gehen', 'Caminar', '歩く')}
      </li>
      <li>
        <span class="keys"
          ><kbd class="wide">{context.t('Space', 'Espace', 'Space', 'Space', 'Space')}</kbd></span
        >
        {context.t(
          'Jump (hold it to jump higher)',
          'Sauter (maintenir pour sauter plus haut)',
          'Springen (gedrückt halten, um höher zu springen)',
          'Saltar (mantenlo pulsado para saltar más alto)',
          'ジャンプ（長押しで高くジャンプ）',
        )}
      </li>
      <li>
        <span class="keys"><kbd>Esc</kbd></span>
        {context.t(
          'Back to this screen',
          'Revenir à cet écran',
          'Zurück zu diesem Bildschirm',
          'Volver a esta pantalla',
          'この画面に戻る',
        )}
      </li>
      <li class="hint">
        {context.t(
          'Walk up to a sign to read it, and into a door to go on.',
          'Approchez-vous d’un panneau pour le lire, et entrez dans une porte pour continuer.',
          'Geh zu einem Schild, um es zu lesen, und durch eine Tür, um weiterzukommen.',
          'Acércate a un cartel para leerlo, y entra por una puerta para seguir.',
          '看板に近づくと読めます。ドアに入ると先へ進めます。',
        )}
      </li>
    </ul>

    <div class="actions">
      {#if !canContinue}
        <button class="play" type="button" use:focusOnMount onclick={onStart}>
          {context.t('Start', 'Commencer', 'Starten', 'Empezar', 'スタート')}
        </button>
      {:else if !confirmingNew}
        <button class="play" type="button" use:focusOnMount onclick={onContinue}>
          {context.t('Continue', 'Continuer', 'Weiter', 'Continuar', '続ける')}
        </button>
        <button class="secondary" type="button" onclick={() => (confirmingNew = true)}>
          {context.t('New game', 'Nouvelle partie', 'Neues Spiel', 'Nueva partida', 'ニューゲーム')}
        </button>
      {:else}
        <p class="confirm">
          {context.t(
            'Start over from the first room?',
            'Recommencer depuis la première salle ?',
            'Vom ersten Raum an neu anfangen?',
            '¿Empezar de nuevo desde la primera sala?',
            '最初の部屋からやり直しますか？',
          )}
        </p>
        <button class="play" type="button" use:focusOnMount onclick={onNewGame}>
          {context.t(
            'Start over',
            'Recommencer',
            'Neu anfangen',
            'Empezar de nuevo',
            '最初からやり直す',
          )}
        </button>
        <button class="secondary" type="button" onclick={() => (confirmingNew = false)}>
          {context.t('Cancel', 'Annuler', 'Abbrechen', 'Cancelar', 'キャンセル')}
        </button>
      {/if}
    </div>

    {#if tw()?.assistant?.openSettings}
      {#if aiConnected}
        <p class="ai ready">
          <span class="check" aria-hidden="true">✓</span>
          {context.t(
            'An AI is connected: the Assistant is ready to change the game.',
            'Une IA est connectée : l’Assistant est prêt à modifier le jeu.',
            'Eine KI ist verbunden: Der Assistent ist bereit, das Spiel zu ändern.',
            'Hay una IA conectada: el Asistente está listo para cambiar el juego.',
            'AIが接続されています：アシスタントはゲームを変更する準備ができています。',
          )}
          <button class="ai-link quiet" type="button" onclick={changeAi}>
            {context.t('Change the AI', 'Changer d’IA', 'KI wechseln', 'Cambiar la IA', 'AIを変更')}
          </button>
        </p>
      {:else}
        <p class="ai">
          {context.t(
            'The Assistant needs an AI to change the game.',
            'L’Assistant a besoin d’une IA pour modifier le jeu.',
            'Der Assistent braucht eine KI, um das Spiel zu ändern.',
            'El Asistente necesita una IA para cambiar el juego.',
            'アシスタントがゲームを変更するには、AIが必要です。',
          )}
          <button class="ai-link" type="button" onclick={connectAi}>
            <span class="mark" aria-hidden="true"><AssistantMark /></span>
            {context.t(
              'Connect an AI',
              'Connecter une IA',
              'KI verbinden',
              'Conectar una IA',
              'AIを接続',
            )}
          </button>
        </p>
      {/if}
    {/if}
    <aside class="model-tip" aria-labelledby="model-tip-title">
      <span class="tip-icon" aria-hidden="true">!</span>
      <div>
        <p id="model-tip-title" class="tip-title">
          {context.t(
            'Your AI model matters',
            'Le modèle d’IA compte',
            'Dein KI-Modell zählt',
            'Tu modelo de IA importa',
            'AIモデルが大切',
          )}
        </p>
        <p>
          {context.t(
            'How well the Assistant changes the game depends on the AI model you choose: a more capable model makes fewer mistakes. Every model makes some: when a change is not right, tell the Assistant what is wrong, and it fixes it.',
            'La qualité des modifications dépend du modèle d’IA choisi : un modèle plus performant fait moins d’erreurs. Tous en font : quand une modification ne va pas, dites à l’Assistant ce qui ne va pas, et il la corrige.',
            'Wie gut der Assistent das Spiel ändert, hängt vom KI-Modell ab, das du wählst: Ein fähigeres Modell macht weniger Fehler. Jedes Modell macht welche: Wenn eine Änderung nicht stimmt, sag dem Assistenten, was falsch ist, und er behebt es.',
            'Lo bien que el Asistente cambia el juego depende del modelo de IA que elijas: un modelo más capaz se equivoca menos. Todos se equivocan alguna vez: cuando un cambio no está bien, dile al Asistente qué falla, y lo arregla.',
            'アシスタントがどれだけうまくゲームを変更できるかは、選んだAIモデルによって決まります。高性能なモデルほどミスが少なくなります。どのモデルでもミスはあります。変更が正しくないときは、どこが違うのかをアシスタントに伝えてください。修正してくれます。',
          )}
        </p>
        <p class="tip-try">
          {context.t(
            'This game is also a good way to try a model out before you use it on your other Tweakable applications.',
            'Ce jeu est aussi un bon moyen d’essayer un modèle avant de l’utiliser dans vos autres applications Tweakable.',
            'Dieses Spiel ist auch eine gute Möglichkeit, ein Modell auszuprobieren, bevor du es für deine anderen Tweakable-Apps verwendest.',
            'Este juego también es una buena forma de probar un modelo antes de usarlo en tus otras apps de Tweakable.',
            'このゲームは、ほかのTweakableアプリで使う前にモデルを試すのにも便利です。',
          )}
        </p>
      </div>
    </aside>
  </div>
</div>

<style>
  .title-screen {
    position: absolute;
    inset: 0;
    z-index: 5;
    /*
     * Centered while it fits; scrolls from its top in a small window (margin:
     * auto on the card).
     */
    display: flex;
    padding: 16px;
    overflow: auto;
    background: rgba(18, 30, 46, 0.55);
    animation: fade-in 0.25s ease-out;
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }

  .card {
    margin: auto;
    width: min(560px, 100%);
    padding: 22px 26px 20px;
    color: #2b2233;
    background: #fff8ee;
    border: 4px solid #2b2233;
    border-radius: 18px;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.3);
  }

  .head {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .portrait {
    flex: none;
    padding: 4px;
    background: linear-gradient(#78c6f5 0 72%, #86de5c 72% 86%, #4fa83a 86%);
    border: 3px solid #2b2233;
    border-radius: 14px;
    animation: bob 2.4s ease-in-out infinite;
  }
  @keyframes bob {
    50% {
      transform: translateY(-4px);
    }
  }
  h1 {
    margin: 0;
    font-size: clamp(30px, 5vw, 44px);
    font-weight: 900;
    line-height: 1;
    letter-spacing: 0.01em;
    color: var(--assistant);
    -webkit-text-stroke: 2px #2b2233;
    paint-order: stroke fill;
    text-shadow: 0 4px 0 #2b2233;
  }
  .tagline {
    margin: 10px 0 0;
    font-size: 15px;
    font-weight: 700;
    color: #6d5a74;
  }
  .premise {
    margin: 16px 0 0;
    font-size: 14px;
    line-height: 1.45;
  }

  .controls {
    margin: 14px 0 0;
    padding: 10px 14px;
    list-style: none;
    display: grid;
    gap: 6px;
    font-size: 13px;
    font-weight: 600;
    background: #f1e6d6;
    border-radius: 10px;
  }
  .controls li {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .keys {
    display: inline-flex;
    gap: 4px;
    min-width: 92px;
  }
  kbd {
    display: inline-grid;
    place-items: center;
    min-width: 24px;
    height: 24px;
    padding: 0 6px;
    font: inherit;
    font-size: 12px;
    font-weight: 800;
    color: #2b2233;
    background: #fff;
    border: 2px solid #2b2233;
    border-radius: 6px;
    box-shadow: 0 2px 0 #2b2233;
  }
  kbd.wide {
    min-width: 64px;
  }
  .hint {
    color: #6d5a74;
    font-weight: 500;
  }

  .actions {
    margin-top: 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }
  .actions button {
    font: inherit;
    font-weight: 800;
    border: 3px solid #2b2233;
    border-radius: 12px;
    cursor: pointer;
  }
  .play {
    padding: 10px 26px;
    font-size: 18px;
    color: #2b2233;
    background: #86de5c;
    box-shadow: 0 4px 0 #2b2233;
  }
  .play:hover {
    background: #9be874;
  }
  .play:active {
    transform: translateY(2px);
    box-shadow: 0 2px 0 #2b2233;
  }
  .secondary {
    padding: 8px 16px;
    font-size: 14px;
    color: #2b2233;
    background: #fff;
    box-shadow: 0 3px 0 #2b2233;
  }
  .secondary:hover {
    background: #f4efe9;
  }
  .play:focus-visible,
  .secondary:focus-visible {
    outline: 3px solid #3a6ff0;
    outline-offset: 2px;
  }
  .confirm {
    flex-basis: 100%;
    margin: 0;
    font-size: 14px;
    font-weight: 700;
  }

  .ai {
    margin: 14px 0 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    font-size: 12px;
    color: #6d5a74;
  }
  .ai-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 0;
    font: inherit;
    font-weight: 700;
    color: var(--assistant);
    background: none;
    border: none;
    cursor: pointer;
  }
  .ai-link:hover {
    color: var(--assistant-hover);
    text-decoration: underline;
  }
  .ai-link.quiet {
    font-weight: 600;
    color: #6d5a74;
    text-decoration: underline;
  }
  .ai-link.quiet:hover {
    color: #2b2233;
  }
  .ready {
    color: #2f7a3a;
    font-weight: 600;
  }
  .check {
    font-weight: 900;
  }
  .mark {
    display: inline-flex;
  }
  /* The AI model tip: a card of its own, so it is read, not skipped. */
  .model-tip {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    margin-top: 14px;
    padding: 10px 14px;
    font-size: 13px;
    line-height: 1.4;
    color: #2b2233;
    background: #fff1c2;
    border: 2px solid #2b2233;
    border-radius: 12px;
  }
  .model-tip p {
    margin: 0;
  }
  .tip-icon {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: 24px;
    height: 24px;
    margin-top: 1px;
    font-weight: 900;
    color: #2b2233;
    background: #ffd23f;
    border: 2px solid #2b2233;
    border-radius: 50%;
  }
  .tip-title {
    font-size: 14px;
    font-weight: 800;
  }
  .model-tip .tip-try {
    margin-top: 4px;
    font-weight: 700;
  }
  .mark :global(svg) {
    width: 14px;
    height: 14px;
  }
</style>
