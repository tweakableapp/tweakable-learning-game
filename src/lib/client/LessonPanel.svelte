<script lang="ts">
  //============================================================================
  // LessonPanel.svelte - the ROOM GUIDE, in the top right corner of every room:
  // what the player learns there (the room's `learn`, rooms.ts), then the steps
  // that teach it. Open by default in a room not finished yet; closed (its
  // "Room guide" button) in a finished one - still there, for a player back in
  // a room (by the room picker, or after a History "Restore" put its obstacle
  // back). The player can always do something else: the game checks only that
  // the hero reaches the door.
  //
  // A room with its own `steps` (room 1, room 2) shows them as a checklist the
  // game ticks (`seen`, GameView): as the hero does each one (engine.ts: walk,
  // jump, near a sign, on a mushroom, bumped into the statue, the door) or as
  // the Assistant does it (an AI connected, it worked on a change here, its
  // change ready to review, applied); a step it cannot see (where the
  // Assistant's button is), the player ticks. A step's `action` is its button,
  // shown until the step is done: the request with "Ask for me" (a lesson with
  // `otherAsks`, room 3, offers each request with its own), "Connect an AI",
  // "Review the changes".
  //
  // A lesson room without its own steps (none today: every room has steps)
  // shows its lesson's hints as steps, one at a time ("Next step"), then the
  // exact request, which "Ask for me" places in the Assistant's message box
  // (the player still presses Send). It also follows what the Assistant does,
  // as the core reports it:
  // - no AI connected yet: the first step is "Connect an AI" (the Assistant's
  //   guided setup);
  // - the Assistant is working: says so;
  // - a change waits to be reviewed: opens by itself and points to the review
  //   (where the player applies it) - only once the Assistant's turn is over:
  //   while it works, its changes are not complete yet. Then the steps hide:
  //   the next step is the review, nothing else.
  // While the Assistant works or a change waits, "Ask for me" is disabled (and
  // grey): it was asked already.
  // AI models make mistakes, even the best ones: the ask step says so, and once
  // a change made for this room is applied but the room is still not finished
  // (`stillStuck`), the button reads "Still stuck?" and the card starts with
  // "Tell the Assistant" - what went wrong, in the player's own words, so it
  // corrects its change. In a room where an applied change is what stands in
  // the way (its lesson has an `undo` text: room 6, room 10 once the hot lights
  // scorched her), that step says how to take the change back instead, with a
  // button to the Changes history. A lesson's own `review` text replaces the
  // usual words of the review step. A room made in two requests (its lesson has
  // a `followUp`: room 7) offers the next request there instead ("Ask for me").
  // A room passed in the Changes history, not by asking (its lesson has a
  // `history` text and no request: room 8), ends its steps with what to do
  // there and a button that opens it - no AI needed, so no "Connect an AI" step
  // either. A room with both (room 10: a request to get somewhere, then the
  // Changes history to take it back) shows the request, then that step. A room
  // where the player shows what they see (its lesson has a `screenshot` text:
  // room 11) shows that FIRST, above the request: the Assistant's camera
  // button, drawn as it looks there. A room where the player gives the
  // Assistant a file from their computer (a `save` step + a `picture` text:
  // room 12) has the step with the drawing, small, and "Save the drawing"
  // (their Save dialog), then shows FIRST, above the request, how to attach
  // that file (the paperclip, drawn) and where it was saved. A room about the
  // Assistant's instructions (an
  // `instructions` text: room 14) adds, under the request, how to write it
  // there yourself, with a button that opens the Assistant's Settings, where
  // they are.
  // GameView.svelte shows it while no "Room finished" card is up.
  //============================================================================

  import { getAppContext } from '$lib/common/context.svelte';
  import { canJumpOntoMark } from '$lib/game/engine';
  import type { Room, StepCheck, Text } from '$lib/game/rooms';
  import AssistantMark from './AssistantMark.svelte';
  import RichText from './RichText.svelte';
  import {
    canShowSavedDrawing,
    drawingDataUrl,
    drawingFile,
    saveDrawing,
    showSavedDrawing,
  } from './drawing-picture.svelte';

  interface Props {
    room: Room;
    /**
     * What ticks the steps: what the hero did in this room, and what the
     * Assistant did (GameView).
     */
    seen: readonly StepCheck[];
    /**
     * Open (the card), or just its button - GameView opens it in a room not
     * finished yet.
     */
    open: boolean;
    /**
     * The player opens or closes it.
     */
    onOpen: (open: boolean) => void;
    /**
     * Whether an AI is connected; null while unknown (outside Tweakable).
     */
    aiConnected: boolean | null;
    /**
     * The changes waiting to be reviewed (only in the "wait for me to apply"
     * mode).
     */
    pending: number;
    /**
     * Whether the Assistant is working on a request right now.
     */
    busy: boolean;
    /**
     * A change made for this room was applied, and the room is still not
     * finished (in a room with an `undo` text: an applied change is what blocks
     * the hero).
     */
    stillStuck: boolean;
    /**
     * The room's number on screen (for the guide's title and the "Tell the
     * Assistant" sentence).
     */
    roomNumber: number;
  }
  const { room, seen, open, onOpen, aiConnected, pending, busy, stillStuck, roomNumber }: Props =
    $props();
  const lesson = $derived(room.lesson);
  const steps = $derived(room.steps ?? []);

  const context = getAppContext();

  /**
   * The guide's title names the room's number, like the badge by the room's
   * title: "Room #9 guide".
   */
  const guideTitle = $derived(
    context.t(`Room #${roomNumber} guide`, `Guide de la salle n° ${roomNumber}`),
  );
  const tw = () => (typeof window !== 'undefined' ? window.tweakable : undefined);
  const t = (text: { en: string; fr: string }) => context.t(text.en, text.fr);

  /**
   * A lesson's steps: how many are shown; one more than its steps = the request
   * too.
   */
  let shown = $state(1);
  const hints = $derived(lesson?.hints ?? []);
  const showsAsk = $derived(!!lesson && shown > hints.length);
  /**
   * The room has its own steps: the checklist replaces the hints, the review
   * step and "Connect an AI".
   */
  const guided = $derived(steps.length > 0);
  /**
   * The steps the player ticked (those the game cannot see).
   */
  let ticked = $state<number[]>([]);
  const isDone = (i: number) => {
    const check = steps[i].check;
    return check ? seen.includes(check) : ticked.includes(i);
  };
  /**
   * Whether one of the room's steps carries this button (then the card shows it
   * there, not on its own).
   */
  const hasAction = (action: string) => steps.some((s) => s.action === action);
  /**
   * A step's button shows once it is its turn: the step is not done, and every
   * earlier step with a button is (steps without one - bump into the statue -
   * never hold it back).
   */
  const actionShown = (i: number) =>
    (!isDone(i) || !!steps[i].encore) &&
    steps.slice(0, i).every((s, j) => !s.action || s.optional || isDone(j));
  /**
   * The hero can already jump onto the room's mark (the world's rules as they
   * are): a step with `whenReachable` words shows those, without its button.
   */
  const reachable = $derived(canJumpOntoMark(room));
  /**
   * Whether a step shows its `whenReachable` words (and no button).
   */
  const showsReachable = (i: number) => !!steps[i].whenReachable && (reachable || isDone(i));
  /**
   * A step's words: its `whenReachable` ones (see above), its `whenDone` ones
   * once it is done, else its own.
   */
  const stepText = (i: number) => {
    const step = steps[i];
    if (showsReachable(i) && step.whenReachable) return step.whenReachable;
    if (isDone(i) && step.whenDone) return step.whenDone;
    return step.text;
  };
  /**
   * The first step not done yet: the one to do now.
   */
  const current = $derived(steps.findIndex((_, i) => !isDone(i)));

  /**
   * Changes to review, and the Assistant done making them (mid-turn, the set is
   * not complete yet).
   */
  const reviewReady = $derived(!!lesson && pending > 0 && !busy);
  /**
   * Asked already: the Assistant is on it, or its change waits to be reviewed.
   */
  const asked = $derived(busy || pending > 0);

  // A change to review: open, so the player sees what to do next.
  $effect(() => {
    if (reviewReady && !open) onOpen(true);
  });

  /**
   * The lesson's requests: its `ask`, then its `otherAsks` (room 3), each with
   * its own "Ask for me".
   */
  const requests = $derived(lesson?.ask ? [lesson.ask, ...(lesson.otherAsks ?? [])] : []);

  function askForMe(request: Text) {
    void tw()?.assistant?.summon?.(t(request));
  }

  /**
   * Room 11's Screenshot button, room 12's Attach a file button: opens the
   * Assistant ON ITS CHAT (an open one comes back over the game, its Settings
   * closed - one may still be open from room 10's restore), where the player
   * clicks its camera button, or its paperclip. A bridge without summonChat: a
   * plain summon.
   */
  function openAssistant() {
    const a = tw()?.assistant;
    if (a?.summonChat) void a.summonChat();
    else void a?.summon?.();
  }

  /**
   * A room made in two requests: the next one, in the Assistant's message box.
   */
  function askFollowUp() {
    if (lesson?.followUp) void tw()?.assistant?.summon?.(t(lesson.followUp.ask));
  }

  /**
   * The start of a sentence in the Assistant's message box: the player says
   * what went wrong, then Send.
   */
  function tellWhatWentWrong() {
    void tw()?.assistant?.summon?.(
      context.t(
        `The change in room ${roomNumber} did not get me through: `,
        `La modification de la salle ${roomNumber} ne m’a pas permis de passer : `,
      ),
    );
  }
  /**
   * Room 12: the costume designer's drawing (shown small; "Save the drawing"
   * saves it as a file on the player's computer).
   */
  let drawingSrc = $state('');
  $effect(() => {
    if (hasAction('save') && !drawingSrc) drawingSrc = drawingDataUrl();
  });

  function saveTheDrawing() {
    void saveDrawing(context.t('Save the drawing', 'Enregistrer le dessin'));
  }

  function openHistory() {
    void tw()?.assistant?.openSettings?.('history');
  }

  /**
   * Room 14: the Assistant's Settings, where its Instructions are (its first
   * section, "Assistant").
   */
  function openInstructions() {
    void tw()?.assistant?.openSettings?.('assistant');
  }

  /**
   * Room 13: the Assistant's Settings, Containment - where the sites it may
   * reach are allowed ("Allowed hosts").
   */
  function openContainment() {
    void tw()?.assistant?.openSettings?.('containment');
  }

  function openMalleability() {
    void tw()?.assistant?.openSettings?.('malleability');
  }

  function connectAi() {
    void tw()?.assistant?.openSettings?.('connect');
  }

  function review() {
    void tw()?.review?.open?.();
  }
</script>

{#snippet cameraIcon()}
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
    <circle cx="12" cy="13.5" r="3.5" />
  </svg>
{/snippet}

{#snippet clipIcon()}
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      d="M21 12.5l-8.5 8.5a5 5 0 0 1-7-7L14 5.5a3.5 3.5 0 0 1 5 5L10.5 19a2 2 0 0 1-3-3L15 8.5"
    />
  </svg>
{/snippet}

<!--
  The Assistant's button the player uses first - the camera (room 11) or the
  paperclip (room 12) - drawn as it looks there; here a button that opens the
  Assistant.
-->
{#snippet assistantChip(screenshot: boolean)}
  {#if tw()?.assistant?.summon}
    <button
      class="camera"
      type="button"
      title={context.t('Open the Assistant', 'Ouvrir l’Assistant')}
      onclick={openAssistant}
    >
      {#if screenshot}
        {@render cameraIcon()}
        {context.t('Screenshot', 'Capture')}
      {:else}
        {@render clipIcon()}
        {context.t('Attach a file', 'Joindre un fichier')}
      {/if}
    </button>
  {:else}
    <span class="camera">
      {#if screenshot}
        {@render cameraIcon()}
        {context.t('Screenshot', 'Capture')}
      {:else}
        {@render clipIcon()}
        {context.t('Attach a file', 'Joindre un fichier')}
      {/if}
    </span>
  {/if}
{/snippet}

{#snippet askStep()}
  <!--
    What goes with the request comes FIRST - a screenshot (room 11), a file
    from the player's computer (room 12): a player used to "Ask for me" then
    Send would send before reading a hint under the request. An app draft keeps
    what is attached.
  -->
  {#if lesson?.screenshot || lesson?.picture}
    <div class="shot first">
      <span>{context.t('First:', 'D’abord :')}</span>
      {@render assistantChip(!!lesson.screenshot)}
      {#if lesson.screenshot}
        <p><RichText text={t(lesson.screenshot)} /></p>
      {:else if lesson.picture}
        <p><RichText text={t(lesson.picture)} /></p>
        {#if drawingFile.saved}
          <p class="saved">
            {context.t('Your file:', 'Votre fichier :')} <code>{drawingFile.saved}</code>
          </p>
          {#if canShowSavedDrawing()}
            <button class="tick" type="button" onclick={showSavedDrawing}>
              {context.t('Show in folder', 'Afficher dans le dossier')}
            </button>
          {/if}
        {/if}
      {/if}
    </div>
    <span
      ><RichText
        text={context.t(
          'Then, write your request to the Assistant and press `Send`. Or start from this one:',
          'Ensuite, écrivez votre demande à l’Assistant et appuyez sur `Envoyer`. Ou partez de celle-ci :',
        )}
      /></span
    >
  {/if}
  {#each requests as request, i (i)}
    <span class="choice">
      <p class="request">{t(request)}</p>
      {#if tw()?.assistant?.summon}
        <button class="action" type="button" disabled={asked} onclick={() => askForMe(request)}>
          <span class="mark" aria-hidden="true"><AssistantMark /></span>
          {context.t('Ask for me', 'Demander pour moi')}
        </button>
      {/if}
    </span>
  {/each}
  {#if tw()?.assistant?.summon}
    <small>
      <RichText
        text={context.t(
          'It goes in the Assistant’s message box: you press `Send`.',
          'Cela va dans la zone de message de l’Assistant : c’est vous qui appuyez sur `Envoyer`.',
        )}
      />
    </small>
  {/if}
  <small class="mistakes">
    {context.t(
      'AI models make mistakes sometimes, even the best ones. If the change does not work, tell the Assistant what went wrong, in your own words ("the stairs cover the tree, fix that"): it corrects it.',
      'Les modèles d’IA se trompent parfois, même les meilleurs. Si la modification ne marche pas, dites à l’Assistant ce qui ne va pas, avec vos mots (« l’escalier cache l’arbre, corrige ça ») : il la corrige.',
    )}
  </small>
  {#if lesson?.instructions}
    <div class="shot">
      <p>
        <RichText text={t(lesson.instructions)} />
      </p>
      {#if tw()?.assistant?.openSettings}
        <button class="action" type="button" onclick={openInstructions}>
          <span class="mark" aria-hidden="true"><AssistantMark /></span>
          {context.t('Open the instructions', 'Ouvrir les instructions')}
        </button>
      {/if}
    </div>
  {/if}
{/snippet}

<!--
  Room 12: the costume designer's drawing, small, and "Save the drawing" (as a
  file on the player's computer: their Save dialog).
-->
{#snippet saveStep()}
  <span class="drawing">
    {#if drawingSrc}
      <img
        src={drawingSrc}
        alt={context.t(
          'The costume designer’s drawing of the stage outfit',
          'Le dessin de la tenue de scène par la costumière',
        )}
      />
    {/if}
    <button class="action" type="button" onclick={saveTheDrawing}>
      {context.t('Save the drawing', 'Enregistrer le dessin')}
    </button>
  </span>
  {#if drawingFile.failed}
    <small>
      {context.t(
        'The drawing could not be saved here - describe the outfit in words instead.',
        'Le dessin n’a pas pu être enregistré ici - décrivez plutôt la tenue avec des mots.',
      )}
    </small>
  {/if}
{/snippet}

<section class="lesson" aria-label={guideTitle}>
  {#if !open}
    <button
      class="toggle"
      class:alert={reviewReady || stillStuck}
      type="button"
      onclick={() => onOpen(true)}
    >
      <span class="bulb" aria-hidden="true">?</span>
      {stillStuck ? context.t('Still stuck?', 'Toujours bloqué ?') : guideTitle}
    </button>
  {:else}
    <div class="card">
      <div class="head">
        <h2>{guideTitle}</h2>
        <button
          class="close"
          type="button"
          aria-label={context.t('Close the room guide', 'Fermer le guide de la salle')}
          onclick={() => onOpen(false)}>×</button
        >
      </div>

      <p class="learn">
        <span>{context.t('What you learn here', 'Ce que vous apprenez ici')}</span>
        <RichText text={t(room.learn)} />
      </p>

      {#if steps.length}
        <ol class="checklist">
          {#each steps as step, i (i)}
            <li class:done={isDone(i)} class:current={i === current}>
              <span class="box" aria-hidden="true">{isDone(i) ? '✓' : i + 1}</span>
              <span class="what">
                {#if step.icon === 'assistant'}
                  <span class="chip"><AssistantMark /></span>
                {/if}
                <RichText text={t(stepText(i))} />
                {#if step.optional && !isDone(i)}
                  <span class="optional">{context.t('(optional)', '(facultatif)')}</span>
                {/if}
                {#if isDone(i)}
                  <span class="sr-only">{context.t('(done)', '(fait)')}</span>
                {/if}
                {#if step.action === 'edit-mode' && actionShown(i) && tw()?.assistant?.openSettings}
                  <button class="action" type="button" onclick={openMalleability}>
                    <span class="mark" aria-hidden="true"><AssistantMark /></span>
                    {context.t('Open Malleability', 'Ouvrir Malléabilité')}
                  </button>
                {/if}
                {#if step.action === 'connect' && actionShown(i) && tw()?.assistant?.openSettings}
                  <button class="action" type="button" onclick={connectAi}>
                    <span class="mark" aria-hidden="true"><AssistantMark /></span>
                    {context.t('Connect an AI', 'Connecter une IA')}
                  </button>
                {/if}
                {#if step.action === 'containment' && actionShown(i)}
                  <span class="ask">
                    <span class="request host">quest.tweakable.app</span>
                    {#if tw()?.assistant?.openSettings}
                      <button class="action" type="button" onclick={openContainment}>
                        <span class="mark" aria-hidden="true"><AssistantMark /></span>
                        {context.t('Open Containment', 'Ouvrir Confinement')}
                      </button>
                    {/if}
                  </span>
                {/if}
                {#if step.action === 'save' && actionShown(i)}
                  <span class="ask">{@render saveStep()}</span>
                {/if}
                {#if step.action === 'ask' && actionShown(i) && !showsReachable(i) && lesson?.ask}
                  <span class="ask">{@render askStep()}</span>
                {/if}
                {#if step.action === 'followUp' && actionShown(i) && lesson?.followUp}
                  <span class="ask">
                    <span class="request">{t(lesson.followUp.ask)}</span>
                    {#if tw()?.assistant?.summon}
                      <button class="action" type="button" disabled={asked} onclick={askFollowUp}>
                        <span class="mark" aria-hidden="true"><AssistantMark /></span>
                        {context.t('Ask for me', 'Demander pour moi')}
                      </button>
                    {/if}
                  </span>
                {/if}
                {#if step.action === 'history' && actionShown(i) && lesson?.history}
                  <span class="ask">
                    <span class="said"><RichText text={t(lesson.history)} /></span>
                    {#if tw()?.assistant?.openSettings}
                      <button class="action" type="button" onclick={openHistory}>
                        <span class="mark" aria-hidden="true"><AssistantMark /></span>
                        {context.t(
                          'Open the Changes history',
                          'Ouvrir l’Historique des modifications',
                        )}
                      </button>
                    {/if}
                  </span>
                {/if}
                {#if step.action === 'review' && reviewReady}
                  {#if lesson?.review}<span class="said"><RichText text={t(lesson.review)} /></span
                    >{/if}
                  {#if tw()?.review?.open}
                    <button class="action" type="button" onclick={review}>
                      {context.t('Review the changes', 'Voir les modifications')}
                    </button>
                  {/if}
                {/if}
                {#if step.note}
                  <span class="note">
                    <span class="note-label">{context.t('Important', 'Important')}</span>
                    <RichText text={t(step.note)} />
                  </span>
                {/if}
                <!-- After the step's own buttons: the player does them, then ticks. -->
                {#if !isDone(i) && !step.check}
                  <button class="tick" type="button" onclick={() => (ticked = [...ticked, i])}>
                    {step.icon ? context.t('Found it', 'Trouvé') : context.t('Done', 'Fait')}
                  </button>
                {/if}
              </span>
            </li>
          {/each}
        </ol>
      {/if}

      {#if lesson}
        {#if reviewReady && !guided}
          <div class="step now">
            <p>
              <RichText
                text={lesson.review
                  ? t(lesson.review)
                  : context.t(
                      'The Assistant changed the game. Look at what changed, then press `Apply`: the room comes back with your change.',
                      'L’Assistant a modifié le jeu. Regardez ce qui a changé, puis appuyez sur `Appliquer` : la salle revient avec votre modification.',
                    )}
              />
            </p>
            {#if tw()?.review?.open}
              <button class="action" type="button" onclick={review}>
                {context.t('Review the changes', 'Voir les modifications')}
              </button>
            {/if}
          </div>
        {:else if busy}
          <p class="step working" role="status">
            {context.t('The Assistant is working on it...', 'L’Assistant y travaille...')}
          </p>
        {/if}

        {#if stillStuck && !reviewReady && !busy && lesson.undo && !hasAction('history')}
          <div class="step now">
            <p><RichText text={t(lesson.undo)} /></p>
            {#if tw()?.assistant?.openSettings}
              <button class="action" type="button" onclick={openHistory}>
                <span class="mark" aria-hidden="true"><AssistantMark /></span>
                {context.t('Open the Changes history', 'Ouvrir l’Historique des modifications')}
              </button>
            {/if}
          </div>
        {:else if stillStuck && !reviewReady && !busy && lesson.followUp && !hasAction('followUp')}
          <div class="step now">
            <p><RichText text={t(lesson.followUp.text)} /></p>
            <p class="request">{t(lesson.followUp.ask)}</p>
            {#if tw()?.assistant?.summon}
              <button class="action" type="button" onclick={askFollowUp}>
                <span class="mark" aria-hidden="true"><AssistantMark /></span>
                {context.t('Ask for me', 'Demander pour moi')}
              </button>
            {/if}
          </div>
        {:else if stillStuck && !reviewReady && !busy && !hasAction('history') && !hasAction('followUp')}
          <div class="step now">
            <p>
              {context.t(
                'Still stuck after the change? AI models make mistakes sometimes, even the best ones. Tell the Assistant what you see, in your own words: it will fix its change.',
                'Toujours bloqué après la modification ? Les modèles d’IA se trompent parfois, même les meilleurs. Dites à l’Assistant ce que vous voyez, avec vos mots : il corrigera sa modification.',
              )}
            </p>
            {#if tw()?.assistant?.summon}
              <button class="action" type="button" onclick={tellWhatWentWrong}>
                <span class="mark" aria-hidden="true"><AssistantMark /></span>
                {context.t('Tell the Assistant', 'Le dire à l’Assistant')}
              </button>
            {/if}
          </div>
        {/if}

        {#if aiConnected === false && lesson.ask && !guided}
          <div class="step now">
            <p>
              {context.t(
                'First, the Assistant needs an AI to change the game.',
                'D’abord, l’Assistant a besoin d’une IA pour modifier le jeu.',
              )}
            </p>
            <button class="action" type="button" onclick={connectAi}>
              <span class="mark" aria-hidden="true"><AssistantMark /></span>
              {context.t('Connect an AI', 'Connecter une IA')}
            </button>
          </div>
        {/if}

        {#if !reviewReady && !guided}
          <ol class="hints">
            {#each hints.slice(0, shown) as hint, i (i)}
              <li><RichText text={t(hint)} /></li>
            {/each}
            {#if showsAsk && lesson.ask}
              <li class="ask">
                <span>{context.t('Ask it this way:', 'Demandez-le ainsi :')}</span>
                {@render askStep()}
              </li>
            {/if}
            {#if showsAsk && lesson.history}
              <li class="ask">
                <span>
                  <RichText
                    text={lesson.ask
                      ? context.t(
                          'Then, in the `Changes history`:',
                          'Ensuite, dans l’`Historique des modifications` :',
                        )
                      : context.t('Do it this way:', 'Faites-le ainsi :')}
                  />
                </span>
                <p class="request"><RichText text={t(lesson.history)} /></p>
                {#if tw()?.assistant?.openSettings}
                  <button class="action" type="button" onclick={openHistory}>
                    <span class="mark" aria-hidden="true"><AssistantMark /></span>
                    {context.t('Open the Changes history', 'Ouvrir l’Historique des modifications')}
                  </button>
                {/if}
              </li>
            {/if}
          </ol>

          {#if !showsAsk}
            <button class="more" type="button" onclick={() => shown++}>
              {context.t('Next step', 'Étape suivante')}
            </button>
          {/if}
        {/if}

        <p class="motto">
          <RichText
            text={!lesson.history
              ? context.t(
                  'Asking the Assistant to change the game is not cheating: that is Tweakable.',
                  'Demander à l’Assistant de modifier le jeu, ce n’est pas tricher : c’est Tweakable.',
                )
              : context.t(
                  'The `Changes history` belongs to you: no AI, no cost, every version of the app/game is kept.',
                  'L’`Historique des modifications` vous appartient : sans IA, sans frais, chaque version de l’application/du jeu est gardée.',
                )}
          />
        </p>
      {/if}
    </div>
  {/if}
</section>

<style>
  .lesson {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 3;
    /* GameView.svelte's GUIDE_COLUMN keeps the game picture clear of it. */
    max-width: min(370px, calc(100% - 24px));
    /* As tall as the game's area allows, then the card scrolls. */
    max-height: calc(100% - 24px);
    display: flex;
    flex-direction: column;
    color: #2b2233;
  }
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px 6px 6px;
    font: inherit;
    font-size: 15px;
    font-weight: 800;
    color: #2b2233;
    background: #fff8ee;
    border: 3px solid #2b2233;
    border-radius: 999px;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
    cursor: pointer;
  }
  .toggle:hover {
    background: #fff;
  }
  .toggle.alert {
    background: #ffe48a;
  }
  .bulb {
    display: inline-grid;
    place-items: center;
    width: 24px;
    height: 24px;
    font-weight: 900;
    color: #2b2233;
    background: #ffd23f;
    border: 2px solid #2b2233;
    border-radius: 50%;
  }

  .card {
    box-sizing: border-box;
    width: min(370px, calc(100vw - 24px));
    min-height: 0;
    overflow-y: auto;
    padding: 14px 16px 14px;
    font-size: 15px;
    line-height: 1.4;
    background: #fff8ee;
    border: 3px solid #2b2233;
    border-radius: 14px;
    box-shadow: 0 4px 0 rgba(0, 0, 0, 0.3);
    animation: card-in 0.18s ease-out;
  }
  @keyframes card-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h2 {
    margin: 0;
    font-size: 17px;
    font-weight: 900;
  }
  .close {
    width: 26px;
    height: 26px;
    padding: 0;
    font: inherit;
    font-size: 18px;
    font-weight: 800;
    line-height: 1;
    color: #6d5a74;
    background: none;
    border: none;
    border-radius: 8px;
    cursor: pointer;
  }
  .close:hover {
    color: #2b2233;
    background: #f1e6d6;
  }

  .step {
    margin: 8px 0 0;
    padding: 8px 10px;
    border-radius: 10px;
  }
  .step p {
    margin: 0;
  }
  .step.now {
    background: #ffe48a;
    font-weight: 600;
  }
  .step.working {
    background: #f1e6d6;
    color: #6d5a74;
    font-style: italic;
  }

  .hints {
    margin: 8px 0 0;
    padding-left: 20px;
    display: grid;
    gap: 6px;
  }
  .ask {
    display: grid;
    justify-items: start;
    gap: 6px;
  }
  .ask span {
    font-weight: 700;
  }
  .request {
    margin: 0;
    padding: 6px 10px;
    font-weight: 600;
    background: #fff;
    border: 2px dashed #b9a6a0;
    border-radius: 8px;
  }
  small {
    color: #6d5a74;
  }
  /*
   * The camera step (room 11): the Assistant's button, drawn as it looks
   * there - here a button that opens the Assistant.
   */
  .shot {
    display: grid;
    justify-items: start;
    gap: 4px;
    width: 100%;
    padding-top: 6px;
    border-top: 1px dashed rgba(43, 34, 51, 0.25);
  }
  .shot p {
    margin: 0;
  }
  /* Room 12: where the drawing was saved. */
  .saved code {
    font-size: 0.85em;
    overflow-wrap: anywhere;
  }
  /*
   * Room 11: the screenshot above the request - its line under it.
   */
  .shot.first {
    padding-top: 0;
    padding-bottom: 6px;
    border-top: 0;
    border-bottom: 1px dashed rgba(43, 34, 51, 0.25);
  }
  .camera {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    font-weight: 700;
    color: #2b2233;
    background: #fff;
    border: 1px solid #b9a6a0;
    border-radius: 7px;
  }
  button.camera {
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  button.camera:hover {
    background: #fff4d6;
  }
  /* Room 12: the drawing, small, beside "Save the drawing". */
  .drawing {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .drawing img {
    width: 64px;
    height: 64px;
    image-rendering: pixelated;
    border: 1px solid #b9a6a0;
    border-radius: 4px;
  }
  .camera svg {
    width: 18px;
    height: 18px;
  }
  .mistakes {
    padding-top: 6px;
    border-top: 1px dashed rgba(43, 34, 51, 0.25);
  }

  .action,
  .more {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 6px;
    padding: 5px 12px;
    font: inherit;
    font-weight: 800;
    color: #2b2233;
    background: #fff;
    border: 2px solid #2b2233;
    border-radius: 10px;
    box-shadow: 0 2px 0 #2b2233;
    cursor: pointer;
  }
  .action {
    color: #fff;
    background: var(--assistant);
  }
  .action:hover {
    background: var(--assistant-hover);
  }
  /* Asked already: grey, inert. */
  .action:disabled {
    color: #8a7f8e;
    background: #ebe5e0;
    border-color: #b9aeb4;
    box-shadow: none;
    cursor: default;
  }
  .action:disabled .mark {
    opacity: 0.6;
  }
  .more:hover {
    background: #f4efe9;
  }
  .step .action {
    margin-top: 8px;
  }
  .mark {
    display: inline-flex;
  }
  .mark :global(svg) {
    width: 16px;
    height: 16px;
  }
  /*
   * "What you learn here": the room's goal, set apart from the steps - a dark
   * header band over a framed, bolder text.
   */
  .learn {
    margin: 10px 0 8px;
    padding: 0 12px 10px;
    overflow: hidden;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.35;
    background: #fff3c4;
    border: 3px solid #2b2233;
    border-radius: 12px;
    box-shadow: 0 3px 0 #2b2233;
  }
  .learn span {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 -12px 8px;
    padding: 5px 12px;
    font-size: 13px;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #ffd23f;
    background: #2b2233;
  }
  .learn span::before {
    content: '★';
    font-size: 15px;
  }

  /* Room 1's steps: a checklist the game ticks. */
  .checklist {
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 4px;
  }
  .checklist li {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 4px 6px;
    border-radius: 8px;
  }
  .checklist li.current {
    background: #ffe48a;
    font-weight: 600;
  }
  .checklist li.done {
    color: #8a7f8e;
  }
  .box {
    flex: none;
    display: inline-grid;
    place-items: center;
    width: 22px;
    height: 22px;
    font-size: 13px;
    font-weight: 900;
    color: #2b2233;
    background: #fff;
    border: 2px solid #2b2233;
    border-radius: 6px;
  }
  .done .box {
    color: #fff;
    background: #4fa83a;
    border-color: #3a8f30;
  }
  .what {
    display: block;
  }
  /*
   * A step's request and its notes keep their own weight inside the highlighted
   * step.
   */
  .what .ask {
    display: grid;
    justify-items: start;
    gap: 6px;
    margin-top: 6px;
    font-weight: 400;
  }
  .what .ask .request {
    display: block;
  }
  /*
   * One request and its "Ask for me" (room 3 offers three, one under another).
   */
  .choice {
    display: grid;
    justify-items: start;
    gap: 6px;
  }
  .choice + .choice {
    padding-top: 8px;
    border-top: 1px dashed rgba(43, 34, 51, 0.25);
  }
  .choice .action {
    margin-top: 0;
  }
  .what .said {
    display: block;
    margin-top: 4px;
  }
  /*
   * A step's important note: a lighter take on the "What you learn here" box -
   * a thin frame, its label in bold capitals above the text.
   */
  .note {
    display: block;
    margin-top: 8px;
    padding: 6px 10px 8px;
    font-size: 14px;
    line-height: 1.35;
    background: #fff3c4;
    border: 2px solid #2b2233;
    border-radius: 10px;
  }
  .note-label {
    display: block;
    margin-bottom: 2px;
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .chip {
    display: inline-flex;
    vertical-align: middle;
    margin-right: 4px;
    padding: 2px 5px;
    color: #2b2233;
    background: #fff;
    border: 1px solid #b9a6a0;
    border-radius: 6px;
  }
  .chip :global(svg) {
    width: 17px;
    height: 17px;
  }
  .tick {
    display: block;
    margin-top: 8px;
    padding: 2px 10px;
    font: inherit;
    font-weight: 800;
    color: #2b2233;
    background: #fff;
    border: 2px solid #2b2233;
    border-radius: 8px;
    box-shadow: 0 2px 0 #2b2233;
    cursor: pointer;
  }
  .tick:hover {
    background: #f4efe9;
  }
  .optional {
    margin-left: 4px;
    font-size: 13px;
    font-weight: 400;
    color: #6d5a74;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .motto {
    margin: 10px 0 0;
    font-size: 13px;
    color: #6d5a74;
  }
</style>
