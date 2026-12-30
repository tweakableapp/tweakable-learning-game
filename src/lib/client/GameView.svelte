<script lang="ts">
  //============================================================================
  // GameView.svelte - the game on the page: the canvas the engine draws on
  // (engine.ts), the texts over it in HTML (the room's title, a sign's words)
  // placed where the engine says the picture is, and the title screen.
  //
  // Progress: every room change is saved (/api/progress) - the room the player
  // is in, and the room just left through its door as finished - so applying a
  // change (which reloads the page) puts the player back where they were. The
  // title screen shows at launch and on Escape, but not after such a reload:
  // the app's main process remembers that it was passed during this launch
  // (window.tweakable.game).
  //
  // The room guide (LessonPanel.svelte), in every room: what the player learns
  // there and its steps - open by default in a room not finished yet, its
  // button only in a finished one. Room 1's steps tick as the hero does them
  // (the engine's onStep). Lessons: when the player reaches the door of a room
  // with a `lesson` (rooms.ts) for the first time, the "Room finished" card
  // (RoomDoneCard.svelte), over that room: the engine holds the hero at the
  // door, and Continue takes her through. Both follow the Assistant through the
  // core's bridge: is an AI connected, is it working, how many changes wait to
  // be reviewed (window.tweakable.assistant / review).
  //
  // New game resets the progress; when the game's code was changed too (the
  // core says: window.tweakable.game .getChanged), the "Your game was changed"
  // card (ChangedGameCard.svelte) explains the way back to the original game:
  // the History, where only the player's Restore can take it back.
  //
  // Room 5's giant concert poster (GiantBanner.svelte) opens while the player
  // is in that room: the room's door stays shut while it is open.
  //
  // The hero's look (hero-look.ts) is saved with the room each time she comes
  // into one (a door or the room picker - not the page's reload after an
  // applied change): room 6's bouncer holds it on his poster and lets her in
  // only while she still looks like that. When he does not, that room's hints
  // say how to take the change back (its lesson's `undo`). The rooms where the
  // Assistant worked on a change while the player was in them are saved too
  // (`askedIn`): room 6's stylist steps aside then.
  //
  // The versions bookmarked in the Changes history (the core says:
  // window.tweakable.game.getBookmarks) go to the engine: room 8's tour manager
  // steps aside once there is one (a save point), and its name goes on the
  // photo wall.
  //
  // The hero's name (room 14): the "Hero name:" line of the Assistant's
  // instructions (AGENTS.md, read by the backend: /api/hero-name) goes to the
  // engine - read again every 2 s in a room with the sound engineer, as the
  // player (or the Assistant) may write it at any moment. Once he has announced
  // her, his announcement shows big over the game.
  //
  // Her mark (room 10, a 'mark' thing): once the hero has stood on it, the room
  // is saved with it (`mark`), so the page's reload after a change - a History
  // "Restore" too - starts her there, not at the start. A door or the room
  // picker forgets it. When the hot lights scorch her, that room's hints say
  // how to take the change back (`undo`).
  //
  // Her spot: where she last stood on firm ground (the engine's heroSpot) is
  // saved with the room (`spot`) each time the game's window loses focus (the
  // player goes to the Assistant's window: Apply changes, Restore...) and when
  // the page goes away, so the page's reload after a change - or the next
  // launch - puts her back there, not at the start. The engine checks it still
  // holds her (a change may have put a wall there). A door or the room picker
  // forgets it.
  //
  // The end, for now: a door that leads past the last room of ROOMS (room
  // 12's, until the next rooms are made) finishes its room as any door does -
  // the "Room finished" card first - then the "To be continued" card
  // (ToBeContinuedCard.svelte) shows instead of a next room: the hero stays in
  // that room, and its button opens the room picker.
  //
  // The "Rooms" button (bottom left) opens the room picker (RoomPicker.svelte):
  // every room stands alone, so the player may go to any room, in any order.
  // The Menu button (the hamburger icon, left of it) shows the title screen -
  // as Escape does.
  //============================================================================

  import { onMount } from 'svelte';
  import { getAppContext } from '$lib/common/context.svelte';
  import {
    Game,
    type Bookmark,
    type HeroSpot,
    type RoomCause,
    type SignView,
    type View,
  } from '$lib/game/engine';
  import { ROOMS, type Room, type StepCheck } from '$lib/game/rooms';
  import { heroPicture, sameLook, type HeroPicture } from '$lib/game/hero-look';
  import { LOOK } from '$lib/game/looks';
  import LessonPanel from './LessonPanel.svelte';
  import { pageSession } from './page-session';
  import {
    canShowSavedDrawing,
    drawingFile,
    saveDrawing,
    showSavedDrawing,
  } from './drawing-picture.svelte';
  import RoomDoneCard from './RoomDoneCard.svelte';
  import ChangedGameCard from './ChangedGameCard.svelte';
  import RichText from './RichText.svelte';
  import ToBeContinuedCard from './ToBeContinuedCard.svelte';
  import GiantBanner from './GiantBanner.svelte';
  import { DOOR_SHUT_BY_POSTER } from './poster-window';
  import { DOOR_SHUT_BY_KEYPAD, isDoorCode } from './door-code';
  import RoomPicker from './RoomPicker.svelte';
  import TitleScreen from './TitleScreen.svelte';

  interface Progress {
    room: string;
    finished: string[];
    startedAt: number;
    entryLook: HeroPicture | null;
    askedIn: string[];
    /**
     * The room whose mark the hero reached (she starts again from there), null
     * = none.
     */
    mark: string | null;
    /**
     * Where the hero last stood, and in which room (she appears there again
     * when the page starts in that room), null = nowhere saved.
     */
    spot: (HeroSpot & { room: string }) | null;
    /**
     * The room of each change applied while the player was in it (twice = two
     * applies).
     */
    appliedIn: string[];
  }

  interface Props {
    /**
     * The saved progress (null before the first game), read on the server.
     */
    initialProgress: Progress | null;
  }
  const { initialProgress }: Props = $props();

  const context = getAppContext();
  const tw = () => (typeof window !== 'undefined' ? window.tweakable : undefined);

  let canvas: HTMLCanvasElement;
  let game: Game | null = null;
  // svelte-ignore state_referenced_locally
  let progress = $state<Progress | null>(initialProgress);
  /**
   * 'loading' until we know whether to show the title (no flash of either).
   */
  let screen = $state<'loading' | 'title' | 'playing'>('loading');
  let view = $state<View>({ left: 0, top: 0, scale: 1 });
  let sign = $state<SignView | null>(null);
  let roomIndex = $state(0);
  let room = $state<Room>(ROOMS[0]);
  let titleShown = $state(false);
  /**
   * Whether the app runs in Edit-mode (served by its dev server), as its main
   * process says (null = unknown).
   */
  let editMode = $state<boolean | null>(null);
  // Room 4's door opens only in Edit-mode.
  $effect(() => {
    const on = editMode;
    game?.setEditMode(on);
  });
  /**
   * Whether an AI is connected, as the core says (null while unknown - outside
   * Tweakable, or an older core).
   */
  let aiConnected = $state<boolean | null>(null);
  /**
   * The changes waiting to be reviewed, and whether the Assistant is working
   * (as the core says).
   */
  let pending = $state(0);
  let busy = $state(false);
  /**
   * Whether the game's code differs from the version installed (as the core
   * says; null while unknown).
   */
  let changed = $state<boolean | null>(null);
  /**
   * The History row that brings the installed game back, as the History names
   * it in English (null = the base row, at the very bottom).
   */
  let restoreRow = $state<string | null>(null);
  /**
   * X when that row is the History's "Official version X" (the game without
   * the player's changes), else null.
   */
  let restoreOfficial = $state<string | null>(null);
  /**
   * The versions bookmarked in the Changes history, newest first (as the core
   * says; none while unknown).
   */
  let bookmarks = $state<Bookmark[]>([]);
  $effect(() => {
    const rows = bookmarks;
    game?.setBookmarks(rows);
  });
  /**
   * The hero's name in the Assistant's instructions (null = none yet): room
   * 12's sound engineer announces it.
   */
  let heroName = $state<string | null>(null);
  $effect(() => {
    const name = heroName;
    game?.setHeroName(name);
  });
  // The game's own words (the finale's LED screen) in the app's language.
  $effect(() => {
    game?.setLang(context.getCurrentLang());
  });

  async function readHeroName() {
    try {
      const res = await fetch('/api/hero-name');
      if (res.ok) heroName = ((await res.json())?.name as string | null) ?? null;
    } catch {
      /* backend unreachable (busy with a change) - read again in a moment */
    }
  }
  // In a room with the sound engineer, or the finale's screen (it shows her
  // name): read it again every 2 s (written in the Settings, or by the
  // Assistant).
  $effect(() => {
    if (screen !== 'playing') return;
    if (!room.things.some((t) => t.is === 'soundengineer' || t.is === 'screen')) return;
    void readHeroName();
    const timer = setInterval(() => void readHeroName(), 2000);
    return () => clearInterval(timer);
  });
  /**
   * The sound engineer's announcement, big over the game (the name), for a few
   * seconds.
   */
  let announcement = $state<string | null>(null);
  let announceTimer: ReturnType<typeof setTimeout> | undefined;

  function onAnnounce(name: string) {
    announcement = name;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => (announcement = null), 5000);
  }
  /**
   * New game over a changed game: the card that explains the way back to the
   * original shows.
   */
  let changedShown = $state(false);
  /**
   * The room with a lesson just finished for the first time: its card shows
   * (the hero waits at its door).
   */
  let doneRoom = $state<Room | null>(null);
  const roomFinished = $derived(!!progress?.finished.includes(room.id));
  /**
   * The hero went through a door past the last room (no room there yet): the
   * "To be continued" card shows (she waits at that door).
   */
  let endShown = $state(false);
  /**
   * The room guide: in every room, while no card is up.
   */
  const guideShown = $derived(screen === 'playing' && !doneRoom && !endShown);
  /**
   * The room guide open (its card), or just its button: open when she comes
   * into a room not finished yet.
   */
  let guideOpen = $state(false);
  /**
   * The width of the game's area: wide enough, the open guide gets its own
   * column beside the picture.
   */
  let areaWidth = $state(0);
  /**
   * The open guide's column (its card, 370 px - LessonPanel.svelte - and its
   * margins): the picture shrinks to stay clear of it.
   */
  const GUIDE_COLUMN = 394;
  const guideAside = $derived(guideShown && guideOpen && areaWidth >= 900);
  /**
   * What the hero did in this room, as the engine saw it (room 1's steps tick
   * with it).
   */
  let stepsDone = $state<StepCheck[]>([]);
  /**
   * The room of each change applied while the player was in it (the room
   * guide's "Press Apply" step; "Still stuck?"). An apply reloads the page on a
   * FRESH PORT - a new origin, whose browser storage starts empty - so it is
   * saved with the progress, on the server. The room where the Assistant works
   * on a change (`pageSession.changeIn`) is also told to the app's main
   * process (`game.setChangeIn`), which outlives the page: when the core
   * announces an apply, the main process keeps that room, and the NEXT page
   * (after the reload, or the app's relaunch) takes it and saves the apply
   * (`game.takeApplied`) - the page that saw the change may be gone before it
   * could save anything (an Edit-mode reload comes at once). A failed apply
   * gives it back. In Edit-mode a change that lands in place (hot reload, no
   * page reload, no announce) is saved by this page: the core then says so
   * (`game.onAppliedInPlace`) - that is its apply.
   */
  const appliedIn = $derived(progress?.appliedIn ?? []);
  /**
   * This page announced an apply in this room (to take it back if it fails).
   */
  let applyingHere: Room | null = null;
  /**
   * What ticks the room guide's steps: what the hero did, and what the
   * Assistant did (as the core says).
   */
  const seen = $derived.by(() => {
    const checks: StepCheck[] = [...stepsDone];
    const applies = appliedIn.filter((id) => id === room.id).length;
    if (aiConnected === true) checks.push('ai');
    if (busy || pending > 0 || progress?.askedIn?.includes(room.id) || applies)
      checks.push('asked');
    // Room 12: the drawing saved as a file - or asked already (a page after an
    // apply no longer knows it was saved).
    if (drawingFile.saved || checks.includes('asked')) checks.push('saved');
    if ((pending > 0 && !busy) || applies) checks.push('review');
    if (applies) checks.push('applied');
    if (applies > 1) checks.push('applied-again');
    if (bookmarks.length) checks.push('bookmarked');
    if (editMode) checks.push('edit-mode');
    // The normal mode - or the game cannot tell (never holds the player back).
    else checks.push('stable-mode');
    return checks;
  });
  $effect(() => {
    if (screen === 'playing' && (busy || pending > 0) && pageSession.changeIn !== room.id) {
      pageSession.changeIn = room.id;
      tw()?.game?.setChangeIn?.(room.id);
    }
  });
  /**
   * A change to review that goes away while the page stays (an apply reloads
   * the page): thrown away - "Discard changes" (room 6's lesson).
   */
  let pendingBefore = 0;
  $effect(() => {
    const now = pending;
    if (pendingBefore > 0 && now === 0 && !stepsDone.includes('discarded')) {
      stepsDone = [...stepsDone, 'discarded'];
    }
    pendingBefore = now;
  });

  /**
   * A button of room 5's poster clicked (its close button, out of order as
   * shipped): a room guide's step.
   */
  function onPageClick(e: MouseEvent) {
    const target = e.target as HTMLElement | null;
    if (!target?.closest?.('[role="dialog"][aria-label^="The Spaggs"] button')) return;
    if (!stepsDone.includes('tried')) stepsDone = [...stepsDone, 'tried'];
  }
  /**
   * How the hero looks now (the code decides it: it only changes with an
   * applied change, which reloads the page).
   */
  const heroNow = heroPicture();
  /**
   * How the hero looked when she came into this room (null = unknown).
   */
  let entryLook = $state<HeroPicture | null>(null);
  /**
   * In a room where an applied change is what stands in the way (room 6): her
   * look is not the one she came in with.
   */
  const lookChanged = $derived(!!entryLook && !sameLook(entryLook, heroNow));
  /**
   * The hot lights scorched the hero in this room (room 10): a change (a weaker
   * gravity) stands in her way.
   */
  let scorched = $state(false);
  /**
   * A room's own way of saying an applied change stands in the way: the
   * bouncer's poster, or the hot lights.
   */
  const blockedByChange = $derived(
    scorched || (lookChanged && room.things.some((t) => t.is === 'bouncer')),
  );
  // A change on its way (the Assistant working, or a change waiting for
  // review - its "Discard changes" there to press only then): room 6's bouncer
  // waits, and says which. (The condition is computed BEFORE `game?.`, as for
  // the controls.)
  $effect(() => {
    const coming = busy ? 'working' : pending > 0 ? 'review' : null;
    game?.setChangeComing(coming);
  });
  // The Assistant works on a change (or one waits for review) while the player
  // is in a room: saved once per room.
  $effect(() => {
    if (screen !== 'playing' || !(busy || pending > 0)) return;
    const id = room.id;
    if (progress?.askedIn?.includes(id)) return;
    if (progress) progress = { ...progress, askedIn: [...(progress.askedIn ?? []), id] };
    game?.setAskedHere(true);
    void saveRoom(room, { asked: true });
  });
  const stillStuck = $derived(
    !roomFinished &&
      (room.lesson?.undo
        ? blockedByChange && !busy && pending === 0
        : changed === true && appliedIn.includes(room.id) && !busy && pending === 0),
  );
  /**
   * Room 5's poster is open: the room's door stays shut.
   */
  let posterOpen = $state(false);
  /**
   * Room 13: whether its keypad has tonight's code (null = not checked yet, or
   * no keypad in the room) - door-code.ts.
   */
  let keypadOpen = $state<boolean | null>(null);
  $effect(() => {
    const pad = room.things.find((t) => t.is === 'keypad');
    keypadOpen = null;
    if (!pad) return;
    let current = true;
    void isDoorCode(pad.code).then((ok) => {
      if (current) keypadOpen = ok;
    });
    return () => {
      current = false;
    };
  });
  // The room's door stays shut while the poster is open (room 5), or until the
  // keypad has tonight's code (room 13).
  $effect(() => {
    const hasKeypad = room.things.some((t) => t.is === 'keypad');
    game?.setKeypadOpen(keypadOpen === true);
    const shut = posterOpen
      ? DOOR_SHUT_BY_POSTER
      : hasKeypad && keypadOpen !== true
        ? DOOR_SHUT_BY_KEYPAD
        : null;
    game?.setDoorShut(shut);
  });
  /**
   * The room picker is open.
   */
  let pickerOpen = $state(false);
  let titleTimer: ReturnType<typeof setTimeout> | undefined;

  // The keys move the hero only while playing, with no card and no room picker.
  // (The condition is computed BEFORE `game?.`: an optional call skips its
  // arguments while there is no game yet, and the effect would then track
  // nothing and never run again.)
  $effect(() => {
    const on = screen === 'playing' && !doneRoom && !pickerOpen && !endShown;
    game?.setControls(on);
  });

  /**
   * The progress as saved now (null before the first game; undefined = the
   * backend did not answer).
   */
  async function readProgress(): Promise<Progress | null | undefined> {
    try {
      const res = await fetch(`/api/progress?lang=${context.getCurrentLang()}`);
      if (!res.ok) return undefined;
      return (pageSession.progress = await res.json());
    } catch {
      return undefined;
    }
  }

  /**
   * The saved room's place in ROOMS - the first room if it no longer exists.
   */
  function savedRoomIndex(): number {
    const i = ROOMS.findIndex((r) => r.id === progress?.room);
    return i < 0 ? 0 : i;
  }

  function showRoomTitle() {
    titleShown = true;
    clearTimeout(titleTimer);
    titleTimer = setTimeout(() => (titleShown = false), 2600);
  }

  /**
   * Save the room the player is in, with: the room just left through its door
   * (`finished`), the hero's look as she comes in, `asked` (the Assistant
   * worked on a change here), `mark` (true = she reached her mark here, false =
   * forget it), `spot` (where she stands now, null = forget it).
   */
  async function saveRoom(
    r: Room,
    more: {
      finished?: Room | null;
      look?: HeroPicture;
      asked?: boolean;
      mark?: boolean;
      spot?: HeroSpot | null;
      applied?: boolean;
    } = {},
  ) {
    // Never before this view has started its room: until then it believes it is
    // in the first room.
    if (!started) return;
    try {
      const res = await fetch(`/api/progress?lang=${context.getCurrentLang()}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        // Sent even if the page goes away right after (an apply's reload).
        keepalive: true,
        body: JSON.stringify({
          room: r.id,
          finished: more.finished?.id,
          look: more.look,
          asked: more.asked,
          mark: more.mark,
          spot: more.spot,
          applied: more.applied,
        }),
      });
      if (res.ok) progress = pageSession.progress = await res.json();
    } catch {
      /* backend unreachable - the next room change saves again */
    }
  }

  /**
   * This view has started its room (onRoom ran): only then may it save the
   * progress.
   */
  let started = false;

  function onRoom(index: number, r: Room, cause: RoomCause, from: Room | null) {
    started = true;
    roomIndex = index;
    room = r;
    if (screen === 'playing') showRoomTitle();
    // The start is where the progress already is; a door or a jump moves it (a
    // door also finishes a room), and the hero's look as she comes in is saved
    // with it. At the start, the look saved with the room (an applied change
    // reloads the page: the hero did not come in again), or her look now when
    // none was saved.
    const savedLook = cause === 'start' ? (progress?.entryLook ?? null) : null;
    entryLook = savedLook ?? heroNow;
    game?.setEntryLook(entryLook);
    game?.setAskedHere(!!progress?.askedIn?.includes(r.id));
    scorched = false;
    stepsDone = [];
    // A change asked for in another room is not this room's (a reload -
    // 'start' - keeps it: an Edit-mode apply can rebuild this view in place).
    if (cause !== 'start') {
      pageSession.changeIn = null;
      tw()?.game?.setChangeIn?.(null);
    }
    guideOpen = !progress?.finished.includes(r.id);
    // Coming in through a door or the picker, she starts at the start: her mark
    // and her spot are forgotten.
    if (cause !== 'start') {
      savedSpot = '';
      void saveRoom(r, {
        finished: cause === 'door' ? from : null,
        look: heroNow,
        mark: false,
        spot: null,
      });
    } else if (!savedLook && progress) void saveRoom(r, { look: heroNow });
  }

  /**
   * The spot saved last (as JSON; '' = none yet): the same spot is not saved
   * twice.
   */
  let savedSpot = '';

  /**
   * Save where the hero stands now (the game's window loses focus, or the page
   * goes away): the reload after a change puts her back there.
   */
  function saveSpot() {
    const spot = game?.heroSpot();
    if (!spot || !started) return;
    const json = JSON.stringify(spot);
    if (json === savedSpot) return;
    savedSpot = json;
    void saveRoom(room, { spot });
  }

  /**
   * She reached her mark (room 10): saved, so the next reload starts her there.
   */
  function onMark(r: Room) {
    if (progress?.mark !== r.id) void saveRoom(r, { mark: true });
  }

  /**
   * The hero reached the door of a room with a lesson, for the first time: what
   * the player just learned, over the room they solved - the engine holds her
   * at the door until Continue (closeDone).
   */
  function onDoor(r: Room): boolean {
    if (!r.lesson || progress?.finished.includes(r.id)) return false;
    doneRoom = r;
    return true;
  }

  /**
   * The hero went through a door past the last room (no room there yet): the
   * room is finished, as through any door, and the "To be continued" card
   * shows - the engine holds her at the door until it closes (closeEnd).
   */
  function onEnd(r: Room): boolean {
    void saveRoom(r, { finished: r });
    endShown = true;
    return true;
  }

  /**
   * Where the player is, for the Assistant (a sentence the core adds to each
   * request the player sends): the room's English title, and the one on the
   * player's screen when the game is in another language.
   */
  function whereForAssistant(index: number, r: Room, onTitle: boolean): string {
    const state = progress?.finished.includes(r.id)
      ? 'finished already'
      : r.lesson
        ? 'a lesson room, not finished yet'
        : 'a room without a lesson';
    const shown = context.t(r.title.en, r.title.fr, r.title.de, r.title.es, r.title.ja);
    const title = shown === r.title.en ? `"${shown}"` : `"${r.title.en}" (on screen: "${shown}")`;
    return (
      `The player is in room ${index + 1} of the game, ${title} ` +
      `(ROOMS[${index}], id '${r.id}' - ${state})` +
      (onTitle ? ', with the title screen open over it.' : '.')
    );
  }

  // Tell the Assistant where the player is, at every room change: "add a
  // trampoline" then lands in the room on screen, not in the room of the
  // Assistant's previous change.
  $effect(() => {
    if (screen === 'loading') return;
    tw()?.assistant?.setContext?.(whereForAssistant(roomIndex, room, screen === 'title'));
  });

  function play() {
    screen = 'playing';
    void tw()?.game?.setTitlePassed?.();
    showRoomTitle();
  }

  async function startFirstGame() {
    await saveRoom(ROOMS[0]);
    play();
  }

  async function startOver() {
    try {
      await fetch(`/api/progress?lang=${context.getCurrentLang()}`, { method: 'DELETE' });
    } catch {
      /* backend unreachable - the room is still reset below */
    }
    progress = null;
    game?.goToRoom(0);
    // The game's code was changed: starting over does not undo that - say how
    // to get the original back.
    if (changed) {
      changedShown = true;
      return;
    }
    await saveRoom(ROOMS[0]);
    play();
  }

  /**
   * To the History, where the player restores the original (the game restarts
   * then); the title waits.
   */
  function openHistory() {
    changedShown = false;
    void tw()?.assistant?.openSettings?.('history');
  }

  /**
   * Play on from the first room, with the changes.
   */
  function keepChanges() {
    changedShown = false;
    void startFirstGame();
  }

  function closeDone() {
    doneRoom = null;
    game?.goThroughDoor();
  }

  /**
   * The "To be continued" card closes: the hero stays in her room, free to
   * walk - and "Pick a room" (`pick`) opens the room picker.
   */
  function closeEnd(pick: boolean) {
    endShown = false;
    game?.releaseDoor();
    if (pick) pickerOpen = true;
  }

  /**
   * The speech bubble, and how far it slides sideways to stay whole inside the
   * game picture (a bubble over something at its edge - a door - would spill
   * out); its tail slides back the other way, to keep pointing at who speaks.
   */
  let speechEl = $state<HTMLDivElement>();
  let speechShift = $state(0);
  let tailShift = $state(0);
  $effect(() => {
    const el = speechEl;
    const at = sign ? sign.x * view.scale : 0;
    const boxWidth = 320 * view.scale;
    // Measured again when its words change (the language, a note added).
    void context.getCurrentLang();
    void drawingFile.saved;
    if (!el) return;
    const width = el.offsetWidth;
    const margin = 6;
    const left = at - width / 2;
    const right = at + width / 2;
    const shift =
      width >= boxWidth - 2 * margin
        ? margin - left
        : left < margin
          ? margin - left
          : right > boxWidth - margin
            ? boxWidth - margin - right
            : 0;
    speechShift = Math.round(shift);
    // The tail stays inside the bubble, away from its rounded corners.
    const room = Math.max(0, width / 2 - 18);
    tailShift = Math.round(Math.max(-room, Math.min(room, -shift)));
  });

  /**
   * Room 12's costume designer: her drawing, saved as a file on the player's
   * computer (their Save dialog).
   */
  function saveFromBubble() {
    void saveDrawing(
      context.t(
        'Save the drawing',
        'Enregistrer le dessin',
        'Zeichnung speichern',
        'Guardar el dibujo',
        '絵を保存',
      ),
    );
  }

  /**
   * The button in a speech bubble (room 6's stylist, room 12's costume
   * designer): the room's request, in the Assistant's message box.
   */
  function askFromBubble() {
    const ask = room.lesson?.ask;
    if (ask) void tw()?.assistant?.summon?.(context.t(ask.en, ask.fr, ask.de, ask.es, ask.ja));
  }

  /**
   * The player picked a room: the hero goes there (it becomes the saved room;
   * nothing is finished).
   */
  function pickRoom(i: number) {
    pickerOpen = false;
    if (i !== roomIndex) game?.goToRoom(i);
  }

  function backToTitle() {
    pickerOpen = false;
    screen = 'title';
    titleShown = false;
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Escape' || screen !== 'playing') return;
    const target = e.target as HTMLElement | null;
    // Escape in a dialog (the Settings) or a field is theirs.
    if (target?.closest?.('input, textarea, select, [role="dialog"]')) return;
    if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
    backToTitle();
  }

  onMount(() => {
    game = new Game(canvas, {
      onRoom,
      onDoor,
      onEnd,
      onMark,
      onScorched() {
        scorched = true;
      },
      onStep(check) {
        if (!stepsDone.includes(check)) stepsDone = [...stepsDone, check];
      },
      onAnnounce,
      onSign(s) {
        sign = s;
      },
      onView(v) {
        view = v;
      },
    });
    game.setControls(false);
    // Start from the progress as saved NOW: in Edit-mode an applied change
    // rebuilds this view in place, with the page's first data (the room the
    // page was loaded in) - not the room the player has walked to since. If the
    // backend does not answer (its dev server busy with the change), the last
    // progress this page saw. Then - only then, the room started - the title
    // screen or straight into the game: until the room has started, this view
    // believes it is in the first room, and must not save anything for it.
    pageSession.mounts++;
    void (async () => {
      const fresh = await readProgress();
      if (fresh !== undefined) progress = fresh;
      else if (pageSession.progress !== undefined)
        progress = pageSession.progress as Progress | null;
      const startRoom = savedRoomIndex();
      const spot = progress?.spot?.room === ROOMS[startRoom].id ? progress.spot : null;
      if (spot) savedSpot = JSON.stringify({ x: spot.x, y: spot.y, facing: spot.facing });
      game?.start(
        startRoom,
        !!progress?.mark && progress.mark === ROOMS[startRoom].id,
        spot && { x: spot.x, y: spot.y, facing: spot.facing },
      );
      // The page after an apply: the room of the change it landed, kept by the
      // main process - saved now.
      const appliedId = await tw()
        ?.game?.takeApplied?.()
        .catch(() => null);
      const appliedRoom = ROOMS.find((x) => x.id === appliedId);
      if (appliedRoom) await saveRoom(appliedRoom, { applied: true });
      // Rebuilt in place (an Edit-mode change): one line in the app's output
      // (page warnings reach it), so a player sent to the wrong room can be
      // told why.
      if (pageSession.mounts > 1) {
        console.warn(
          `Tweak Quest: the game's view was rebuilt in place (an Edit-mode change) - starting in room ` +
            `"${ROOMS[startRoom].id}"; progress read: ${fresh === undefined ? 'failed' : (fresh?.room ?? 'none')}.`,
        );
      }
      // Back from applying a change (the title was already passed during this
      // launch, and a game is on): straight into the game. Otherwise the title
      // screen.
      const passed =
        (await tw()
          ?.game?.getTitlePassed?.()
          .catch(() => false)) ?? false;
      screen = passed && progress ? 'playing' : 'title';
    })();
    void tw()
      ?.game?.getEditMode?.()
      .then((on: boolean | null) => (editMode = on ?? null))
      .catch(() => {});
    void tw()
      ?.assistant?.getAiConnected?.()
      .then((v: boolean | null) => (aiConnected = v))
      .catch(() => {});
    tw()?.assistant?.onAiConnected?.((v: boolean) => (aiConnected = v));
    void tw()
      ?.review?.getPending?.()
      .then((n: number) => (pending = Number(n) || 0))
      .catch(() => {});
    tw()?.review?.onPending?.((n: number) => (pending = n));
    void tw()
      ?.review?.getBusy?.()
      .then((b: boolean) => (busy = !!b))
      .catch(() => {});
    tw()?.review?.onBusy?.((b: boolean) => (busy = b));
    void tw()
      ?.game?.getChanged?.()
      .then((c: boolean | null) => (changed = c))
      .catch(() => {});
    void tw()
      ?.game?.getRestoreRow?.()
      .then((r: string | null) => (restoreRow = r ?? null))
      .catch(() => {});
    void tw()
      ?.game?.getRestoreOfficial?.()
      .then((o: string | null) => (restoreOfficial = o ?? null))
      .catch(() => {});
    tw()?.game?.onChanged?.((c: boolean, r: string | null, o?: string | null) => {
      changed = c;
      restoreRow = r ?? null;
      restoreOfficial = o ?? null;
    });
    void tw()
      ?.game?.getBookmarks?.()
      .then((rows: Bookmark[] | null) => (bookmarks = rows ?? []))
      .catch(() => {});
    // A block body: a callback the core calls (through Electron's bridge) must
    // return nothing - `(bookmarks = rows)` would return the $state proxy,
    // which the bridge cannot clone ("An object could not be cloned").
    tw()?.game?.onBookmarks?.((rows: Bookmark[]) => {
      bookmarks = rows;
    });
    // An apply starts (a new page follows - after a reload, or the app's
    // relaunch - which saves the apply itself: the main process keeps its room,
    // see appliedIn). A failed apply takes it back.
    tw()?.lifecycle?.onReloading?.(() => {
      const id = pageSession.changeIn;
      const r = ROOMS.find((x) => x.id === id);
      if (!r || applyingHere) return;
      pageSession.changeIn = null;
      applyingHere = r;
    });
    // Edit-mode: a change applied in place (the core says so; never the app's
    // versions, pushed after EVERY apply - right after a reload the page could
    // still see the change pending and count it a second time). A view rebuilt
    // by that very change listens too: the first to hear it saves the apply,
    // the others read the progress once it is saved.
    tw()?.game?.onAppliedInPlace?.(() => {
      const id = pageSession.changeIn;
      const r = ROOMS.find((x) => x.id === id);
      if (r) {
        pageSession.changeIn = null;
        tw()?.game?.setChangeIn?.(null);
        pageSession.applySaved = saveRoom(r, { applied: true });
      } else {
        void (pageSession.applySaved ?? Promise.resolve()).then(async () => {
          const fresh = await readProgress();
          if (fresh !== undefined) progress = fresh;
        });
      }
    });
    tw()?.lifecycle?.onApplyAborted?.(() => {
      const r = applyingHere;
      applyingHere = null;
      // (The main process gives the change back to its room: nothing was
      // saved for it.)
      if (r) pageSession.changeIn = r.id;
    });
    const observer = new ResizeObserver(() => game?.resize());
    observer.observe(canvas);
    window.addEventListener('blur', saveSpot);
    window.addEventListener('pagehide', saveSpot);

    return () => {
      window.removeEventListener('blur', saveSpot);
      window.removeEventListener('pagehide', saveSpot);
      observer.disconnect();
      clearTimeout(titleTimer);
      clearTimeout(announceTimer);
      game?.stop();
    };
  });

  /**
   * The picture's box on the page (CSS pixels), for the texts placed over it.
   */
  const box = $derived({
    left: view.left,
    top: view.top,
    width: 320 * view.scale,
    height: 192 * view.scale,
  });
</script>

<svelte:window onkeydown={onKeyDown} onclickcapture={onPageClick} />

<!-- The look's frame color behind everything: the column beside the picture
     while the guide is open too. -->
<div class="game" bind:clientWidth={areaWidth} style:background={LOOK.frame}>
  <canvas
    bind:this={canvas}
    style:width={guideAside ? `calc(100% - ${GUIDE_COLUMN}px)` : '100%'}
    aria-label={context.t('The game', 'Le jeu', 'Das Spiel', 'El juego', 'ゲーム')}
  ></canvas>

  <div
    class="overlay"
    style:left="{box.left}px"
    style:top="{box.top}px"
    style:width="{box.width}px"
    style:height="{box.height}px"
  >
    <div class="room-title" class:shown={titleShown} aria-live="polite">
      <span class="room-number">{roomIndex + 1}</span>
      {context.t(room.title.en, room.title.fr, room.title.de, room.title.es, room.title.ja)}
    </div>

    {#if announcement && screen === 'playing'}
      <div class="announce" role="status">
        <small>
          {context.t(
            'Ladies and gentlemen... please welcome...',
            'Mesdames et messieurs... veuillez accueillir...',
            'Meine Damen und Herren... bitte begrüßen Sie...',
            'Damas y caballeros... demos la bienvenida a...',
            'レディース・アンド・ジェントルメン...お迎えしましょう...',
          )}
        </small>
        <strong>{announcement}</strong>
      </div>
    {/if}

    <!-- The announcement says it all: no speech bubble under it. -->
    {#if sign && !announcement}
      <div
        bind:this={speechEl}
        class="speech"
        style:left="{sign.x * view.scale}px"
        style:top="{sign.y * view.scale}px"
        style:max-width="min(320px, 46vw, {320 * view.scale - 12}px)"
        style:--shift="{speechShift}px"
        style:--tail="{tailShift}px"
        role="status"
      >
        <RichText
          text={context.t(sign.text.en, sign.text.fr, sign.text.de, sign.text.es, sign.text.ja)}
        />
        {#if sign.offersDrawing}
          <button class="speech-copy" type="button" onclick={saveFromBubble}>
            {drawingFile.saved
              ? context.t('Saved!', 'Enregistré !', 'Gespeichert!', '¡Guardado!', '保存しました！')
              : context.t(
                  'Save the drawing',
                  'Enregistrer le dessin',
                  'Zeichnung speichern',
                  'Guardar el dibujo',
                  '絵を保存',
                )}
          </button>
          {#if drawingFile.saved}
            <small class="speech-note">
              {context.t(
                'Now give that file to the Assistant: its paperclip button, by the message box.',
                'Donnez maintenant ce fichier à l’Assistant : son bouton trombone, près de la zone de message.',
                'Gib diese Datei jetzt dem Assistenten: mit seinem Büroklammer-Knopf neben dem Nachrichtenfeld.',
                'Ahora dale ese archivo al Asistente con el botón del clip, junto al cuadro de mensaje.',
                'では、そのファイルをアシスタントに渡してください：メッセージ欄の横にあるクリップのボタンです。',
              )}
            </small>
            {#if canShowSavedDrawing()}
              <button class="speech-copy" type="button" onclick={showSavedDrawing}>
                {context.t(
                  'Show in folder',
                  'Afficher dans le dossier',
                  'Im Ordner anzeigen',
                  'Mostrar en la carpeta',
                  'フォルダーで表示',
                )}
              </button>
            {/if}
          {:else if drawingFile.failed}
            <small class="speech-note">
              {context.t(
                'The drawing could not be saved here - describe the outfit in words instead.',
                'Le dessin n’a pas pu être enregistré ici - décrivez plutôt la tenue avec des mots.',
                'Die Zeichnung konnte hier nicht gespeichert werden - beschreib das Outfit stattdessen in Worten.',
                'El dibujo no se pudo guardar aquí: describe el traje con palabras.',
                'ここでは絵を保存できませんでした：代わりに衣装を言葉で説明してください。',
              )}
            </small>
          {/if}
        {/if}
        {#if sign.offersAsk && room.lesson?.ask && tw()?.assistant?.summon}
          <button class="speech-ask" type="button" onclick={askFromBubble}>
            {context.t(
              room.lesson.ask.en,
              room.lesson.ask.fr,
              room.lesson.ask.de,
              room.lesson.ask.es,
              room.lesson.ask.ja,
            )}
          </button>
        {/if}
      </div>
    {/if}
  </div>

  {#if guideShown}
    {#key room.id}
      <LessonPanel
        {room}
        {seen}
        open={guideOpen}
        onOpen={(o) => (guideOpen = o)}
        {aiConnected}
        {pending}
        {busy}
        {stillStuck}
        roomNumber={roomIndex + 1}
      />
    {/key}
  {/if}

  {#if screen === 'playing'}
    <!-- Room 5's poster, over the game picture; the hero, stuck beside it,
         complains. -->
    <div
      class="banner-box"
      style:left="{box.left}px"
      style:top="{box.top}px"
      style:width="{box.width}px"
      style:height="{box.height}px"
    >
      <GiantBanner
        roomId={room.id}
        onOpen={(open) => (posterOpen = open)}
        onTried={() => {
          if (!stepsDone.includes('tried')) stepsDone = [...stepsDone, 'tried'];
        }}
      />
    </div>
  {/if}

  {#if doneRoom && screen === 'playing'}
    <RoomDoneCard room={doneRoom} onContinue={closeDone} />
  {/if}

  {#if endShown && screen === 'playing'}
    <ToBeContinuedCard onPickRoom={() => closeEnd(true)} onClose={() => closeEnd(false)} />
  {/if}

  {#if changedShown && screen === 'title'}
    <ChangedGameCard
      row={restoreRow}
      official={restoreOfficial}
      onOpenHistory={openHistory}
      onKeep={keepChanges}
      onClose={() => (changedShown = false)}
    />
  {/if}

  {#if screen === 'title'}
    <TitleScreen
      canContinue={!!progress}
      {aiConnected}
      onStart={() => void startFirstGame()}
      onContinue={play}
      onNewGame={() => void startOver()}
    />
  {/if}

  {#if screen === 'playing' && !doneRoom && !endShown}
    <!-- Above room 5's poster, so the player can always leave that room. -->
    <div class="corner-buttons" style:left="{Math.max(12, box.left)}px">
      <button
        class="corner-button icon-only"
        type="button"
        aria-label={context.t('Menu', 'Menu', 'Menü', 'Menú', 'メニュー')}
        title={context.t(
          'Menu (Esc)',
          'Menu (Échap)',
          'Menü (Esc)',
          'Menú (Esc)',
          'メニュー（Esc）',
        )}
        onclick={backToTitle}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <rect x="1" y="2" width="14" height="2.5" rx="1.25" />
          <rect x="1" y="6.75" width="14" height="2.5" rx="1.25" />
          <rect x="1" y="11.5" width="14" height="2.5" rx="1.25" />
        </svg>
      </button>
      <button
        class="corner-button"
        type="button"
        aria-haspopup="dialog"
        onclick={() => (pickerOpen = true)}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <rect x="1" y="1" width="6" height="6" rx="1.5" />
          <rect x="9" y="1" width="6" height="6" rx="1.5" />
          <rect x="1" y="9" width="6" height="6" rx="1.5" />
          <rect x="9" y="9" width="6" height="6" rx="1.5" />
        </svg>
        {context.t('Rooms', 'Salles', 'Räume', 'Salas', '部屋一覧')}
      </button>
    </div>
  {/if}

  {#if pickerOpen && screen === 'playing'}
    <RoomPicker
      rooms={ROOMS}
      current={roomIndex}
      finished={progress?.finished ?? []}
      onPick={pickRoom}
      onClose={() => (pickerOpen = false)}
    />
  {/if}
</div>

<style>
  .game {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    /* The game's own type: rounded and friendly where the system has it. */
    font-family: ui-rounded, 'SF Pro Rounded', 'Nunito', 'Segoe UI', system-ui, sans-serif;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    image-rendering: pixelated;
  }
  .overlay {
    position: absolute;
    /*
     * Over room 5's poster (z-index 2): the room's title and the signs' words
     * stay readable.
     */
    z-index: 3;
    pointer-events: none;
  }

  /* The room's name, sliding in at the top when the hero enters. */
  .room-title {
    position: absolute;
    left: 50%;
    top: 6%;
    transform: translate(-50%, -8px);
    opacity: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 18px 8px 8px;
    font-size: clamp(14px, 2.2vw, 22px);
    font-weight: 800;
    letter-spacing: 0.02em;
    color: #fff7ec;
    background: rgba(28, 20, 17, 0.72);
    border-radius: 999px;
    white-space: nowrap;
    transition:
      opacity 0.35s ease,
      transform 0.35s ease;
  }
  .room-title.shown {
    opacity: 1;
    transform: translate(-50%, 0);
  }
  .room-number {
    display: inline-grid;
    place-items: center;
    width: 1.6em;
    height: 1.6em;
    font-size: 0.8em;
    border-radius: 50%;
    background: #fff7ec;
    color: #2a1d18;
  }

  /*
   * The sound engineer's announcement (room 14): the hero's name, big, over the
   * game.
   */
  .announce {
    position: absolute;
    left: 50%;
    top: 12%;
    transform: translateX(-50%);
    display: grid;
    justify-items: center;
    gap: 4px;
    max-width: 92%;
    padding: 12px 26px 14px;
    text-align: center;
    color: #fff7ec;
    background: rgba(28, 20, 17, 0.78);
    border-radius: 18px;
    pointer-events: none;
    animation: announce-in 0.5s cubic-bezier(0.2, 1.4, 0.4, 1);
  }
  .announce small {
    font-size: clamp(12px, 1.6vw, 17px);
    font-weight: 700;
    opacity: 0.85;
  }
  .announce strong {
    font-size: clamp(28px, 6vw, 64px);
    font-weight: 900;
    line-height: 1.05;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #ffd23f;
    text-shadow:
      0 3px 0 #b5733a,
      0 0 18px rgba(255, 210, 63, 0.55);
    overflow-wrap: anywhere;
  }
  @keyframes announce-in {
    from {
      opacity: 0;
      transform: translateX(-50%) scale(0.6);
    }
  }

  /* A sign's words, in a speech bubble above it. */
  .speech {
    position: absolute;
    /*
     * --shift: slid sideways to stay inside the game picture (see speechShift).
     */
    transform: translate(calc(-50% + var(--shift, 0px)), calc(-100% - 10px));
    /* Its max-width counts its padding and border: it fits the picture. */
    box-sizing: border-box;
    width: max-content;
    max-width: min(320px, 46vw);
    padding: 10px 14px;
    font-size: clamp(13px, 1.5vw, 16px);
    font-weight: 600;
    line-height: 1.35;
    color: #2a1d18;
    background: #fff7ec;
    border: 3px solid #2a1d18;
    border-radius: 12px;
    box-shadow: 0 4px 0 rgba(0, 0, 0, 0.25);
    animation: speech-in 0.18s ease-out;
  }
  .speech::after {
    content: '';
    position: absolute;
    left: calc(50% + var(--tail, 0px));
    bottom: -10px;
    width: 14px;
    height: 14px;
    background: #fff7ec;
    border-right: 3px solid #2a1d18;
    border-bottom: 3px solid #2a1d18;
    transform: translateX(-50%) rotate(45deg);
  }
  /*
   * A request offered in a bubble (room 6's stylist): it puts the request in
   * the Assistant's message box.
   */
  .speech-ask {
    display: block;
    margin-top: 8px;
    padding: 6px 12px;
    font: inherit;
    font-weight: 800;
    color: #fff;
    background: var(--assistant, #e8762c);
    border: 3px solid #2a1d18;
    border-radius: 999px;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
    cursor: pointer;
    pointer-events: auto;
  }
  .speech-ask:hover {
    filter: brightness(1.08);
  }
  /*
   * Room 12's costume designer: "Save the drawing" (and "Show in folder"), in
   * white.
   */
  .speech-copy {
    display: block;
    margin-top: 8px;
    padding: 5px 12px;
    font: inherit;
    font-weight: 800;
    color: #2a1d18;
    background: #fff;
    border: 3px solid #2a1d18;
    border-radius: 999px;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
    cursor: pointer;
    pointer-events: auto;
  }
  .speech-copy:hover {
    filter: brightness(0.96);
  }
  .speech-note {
    display: block;
    margin-top: 6px;
    font-size: 0.85em;
  }
  @keyframes speech-in {
    from {
      opacity: 0;
      transform: translate(calc(-50% + var(--shift, 0px)), calc(-100% - 2px));
    }
  }

  /*
   * Room 5's poster: over the game picture, under the hints panel (z-index 3).
   */
  .banner-box {
    position: absolute;
    z-index: 2;
    pointer-events: none;
  }
  /*
   * The Menu and "Rooms" buttons: bottom left, over room 5's poster (z-index 2)
   * and the texts (3).
   */
  .corner-buttons {
    position: absolute;
    z-index: 4;
    left: 12px;
    bottom: 12px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .corner-button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px 6px 10px;
    font: inherit;
    font-size: 14px;
    font-weight: 800;
    color: #2b2233;
    background: #fff8ee;
    border: 3px solid #2b2233;
    border-radius: 999px;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.3);
    cursor: pointer;
  }
  .corner-button:hover {
    background: #fff;
  }
  .corner-button svg {
    fill: #2b2233;
  }
  /*
   * The Menu button: the icon alone (its name in a tooltip, with the key that
   * does the same: Escape).
   */
  .corner-button.icon-only {
    padding: 6px 10px;
  }
</style>
