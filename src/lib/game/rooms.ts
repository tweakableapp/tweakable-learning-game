//==============================================================================
// rooms.ts - the rooms of the game: 20 columns x 12 rows of 16 px tiles (320 x
// 192 pixels). A position is x (the column, 0-19, left to right) and y (the
// row, 0-11, top to bottom). Each room is its OWN file in rooms/, named <number
// on screen>-<id>.ts (room 3 = rooms/3-high-ledge.ts); this file holds the
// format and the list, ROOMS.
//
// Each room has:
// - `terrain`: what the hero walks on, as a picture - 12 rows, each written as
//   4 groups of 5 tiles separated by a space (the spaces only make the columns
//   easy to count; the game ignores them).
//     '.' air   '#' ground (grass appears on top by itself)   '=' stone bricks
//     '%' a road case (a black flight case: solid, like stone)
//     ':' a wall in the background (inside buildings; the hero walks in front
//         of it)
//   Each row ends with a comment giving its row number (`// y 5`). To change
//   the terrain, replace tiles IN PLACE: every group stays exactly 5
//   characters, and there are always 12 rows.
// - `start`: where the hero appears.
// - `things`: what stands in the room, one per line:
//   `{ is: 'tree', x: 3, y: 9 }` - it stands at the bottom of tile (x, y), so
//   on whatever is in row y + 1 (row 9 = on the ground of a usual room). To
//   remove a thing, delete its line; to add one, add a line. A sign carries its
//   `text`. NEVER put terrain ('#' or '=') on the tile (x, y) of a thing - a
//   thing cannot stand inside the ground: when new terrain would cover one,
//   move the thing (or leave that tile free).
//   'door' (walking into it leads to the room `doorTo`; `look: 'concert'` =
//   the concert's entrance, `look: 'backstage'` = the door to the stage,
//   `look: 'steel'` = the steel stage door; in a room with a 'keypad' it stays
//   locked, a padlock on it, until the keypad's `code` is tonight's code;
//   `needs: 'edit-mode'` = locked, a padlock on it, unless the game runs
//   in Edit-mode - room 4)
//   'sign'   'guardian' (the stone guardian statue: two tiles high, solid -
//   the hero cannot pass it)
//     'lantern'   'tree'   'bush'   'grass' (a tuft)
//     'flowers'   'rock'   'mushroom' (stand still on one and the hero plays
//       music)
//     'glowworm' (a glow-worm, Phil: his tail bulb shines)
//     'crest' (the worm crest: it HANGS on a wall, centered on its tile - the
//       one thing that may sit on stone)
//     'bouncer' (the backstage bouncer: two tiles high; he lets the hero pass
//       only when she looks like on the poster he holds - her look when she
//       came into the room - else he is solid like the statue)
//     'stylist' (the backstage stylist: two tiles high; she lets nobody pass
//       before she has given them a new look - she steps aside once the
//       Assistant has worked on a change while the player is in her room)
//     'mirror' (a dressing-room mirror: the hero shows in it)
//     'amp' (a speaker cabinet)
//     'lift' (a platform two tiles wide, columns x and x + 1, that carries the
//       hero up and down: at the bottom she stands on it in row y, at the top
//       in row `top`; it travels only with `moving: true`, at `speed` pixels
//       per second - faster than LIFT_SAFE_SPEED in rules.ts, it shakes her
//       off)
//     'garland' (a string of bulbs, three tiles wide: it HANGS from the top of
//       its tile)
//     'bandposter' (The Spaggs' tour poster: it HANGS on a wall, centered on
//       its tile; the drummer on it - `look: 'singer'` = the singer,
//       `look: 'shades'` = the bassist)
//     'manager' (the band's tour manager: two tiles high; nobody goes on stage
//       before a save point is on the photo wall - solid until the player has
//       bookmarked a version in the Changes history)
//     'photowall' (the band's photo wall, a cork board 48 pixels wide: it HANGS
//       on a wall, centered on its tile; a photo fills its empty slot once a
//       version is bookmarked)
//     'orchestra' (the worm orchestra, down in the orchestra pit: three worms
//       with their instruments poking up from the bottom of the room, three
//       tiles wide, centered on its tile - put it in a pit, on row 11)
//     'spotlight' (two stage spotlights on a truss, two tiles wide, columns x
//       and x + 1: they HANG from the top of their tile, and they are hot - see
//       "Hot lights" in rules.ts: the hero's head in their heat, and she is
//       scorched, back to her mark or to the start)
//     'mark' (the hero's mark, an X of tape on the stage floor: once she stands
//       on it - or within a tile of it - she starts again from there, not from
//       the start: after a fall, a scorch, or the game's reload)
//     'bridge' (a wooden bridge of `planks` planks, each two tiles wide, side
//       by side from column x to the right: she walks on them in row y, they
//       hang just under it)
//     'speakers' (a stack of speaker cabinets two tiles wide, columns x and x +
//       1, hanging from the ceiling above down to the bottom of its tile:
//       solid, like stone)
//     'crowd' (three worms of the audience, three tiles wide, centered on its
//       tile: put it at the bottom of a pit - the hero who falls in is caught
//       by the crowd, and passed back to the start)
//     'easel' (the costume designer's easel, 24 pixels wide, two tiles high:
//       her drawing of the hero's stage outfit on it - sprites.ts
//       STAGE_DRAWING)
//     'designer' (the costume designer: two tiles high, never in the way; she
//       shows her drawing, and offers it to give the Assistant: "Save the
//       drawing" in her speech bubble saves it as a file on the player's
//       computer)
//     'turnstile' (the dress check at the stage door: two tiles high, a red
//       light over a turnstile; nobody goes on stage in street clothes - solid
//       while the hero looks as she did when she came into the room, its light
//       turns green and it opens once she has a new look)
//     'rack' (a clothes rack full of stage costumes, two tiles wide - columns
//       x and x + 1 - and two high)
//     'dressform' (a dressmaker's dummy wearing a costume being made: two
//       tiles high)
//     'sewing' (a sewing table with its machine, two tiles wide: columns x and
//       x + 1)
//     'fabric' (rolls of fabric lying on a shelf, two tiles wide: put it right
//       on top of a beam or a floor)
//     'lamp' (a warm lamp hanging from the ceiling above: put it in the row
//       under the ceiling)
//     'keypad' (the stage door's keypad, on the wall: its `code` is what is
//       typed in it - tonight's code, and the room's door opens; tonight's
//       code is only on the band's web page, https://quest.tweakable.app - the
//       game knows just its fingerprint, src/lib/client/door-code.ts)
//     'securitydesk' (the security desk with its CCTV screens, two tiles wide
//       - columns x and x + 1 - and two high)
//     'cabinet' (a network cabinet, its lights blinking: two tiles high)
//     'robot' (a cleaning robot, one tile: it rolls from column x to column
//       `to` and back, at `speed` pixels per second (40 when none); the hero
//       who touches it is sent back to the start - jump over it)
//     'vending' (a vending machine: two tiles high)
//     'guard' (the security guard, asleep on his chair: two tiles high, never
//       in the way)
//     'neon' (a neon sign, a guitar, two tiles wide - columns x and x + 1 -
//       flickering: hang it on a wall)
//     'sandbag' (a sandbag on its rope, from the stage's fly system: it HANGS
//       from the top of its tile, two tiles long)
//     'soundengineer' (the band's sound engineer: two tiles high, never in the
//       way; he announces the band, and the hero by her name - the "Hero name:"
//       line of AGENTS.md, which the game reads: /api/hero-name)
//     'mixingdesk' (the sound engineer's mixing desk, two tiles wide, columns x
//       and x + 1: faders, knobs and lights)
//     'curtain' (the stage curtain, two tiles wide, columns x and x + 1,
//       hanging from the ceiling above down to the bottom of its tile: down, it
//       is solid; it rises once the sound engineer has announced the hero -
//       once the hero has a name, and no change of the Assistant's is still on
//       its way)
//   'clock' (room 4: a big round clock, 64 pixels across, showing the real
//   time - the player's own clock: it HANGS in the air, centered between
//   columns x and x + 1, on the middle of row y)
//   Any thing with `solid: true`: its tile is solid - the hero stands on it,
//   and cannot walk through it (the finale's speakers, to jump on).
//   The finale's things (a room with `show: true` - they come alive once the
//   hero is on her 'mark': the show is ON):
//     'singer' (The Spaggs' singer at her mic: pink hair, a crown, a feather
//       boa)
//     'bassist' (the bassist: blue punk hair, shades, a red bass)
//     'drummer' (the drummer behind her kit, two tiles wide - centered between
//       columns x and x + 1)
//     'screen' (the big LED screen, 160 x 64 pixels, centered between columns
//       x and x + 1, its bottom at the bottom of row y: it shows its `text` -
//       and, once the show is on, the hero's name every other phrase)
//     'movinglight' (a moving stage light, hanging from the top of its tile:
//       its colored beam sweeps the stage)
//     'discoball' (the disco ball, hanging from the truss down to the bottom
//       of its tile, centered between columns x and x + 1)
//     'pyro' (a pyro jet at the front of the stage: flames on the beat)
//     'audience' (the audience in front of the stage, from column x to column
//       `to`: worms seen from behind, waving glow sticks - drawn in front of
//       everything)
// - `learn`: what the player learns in this room, in one sentence - the top of
//   the room guide (LessonPanel.svelte).
// - Every text the player reads (a step, a sign's words, a card) may carry two
//   marks (RichText.svelte): a name the player sees on screen - a button, a
//   setting, a panel - between backticks shows as a chip, like a mini button
//   (`Apply changes`, `Changes history`, `Edit-mode`); **two stars** around a
//   word show it in bold. Never a mark in a request (`ask`, `otherAsks`, a
//   `followUp`'s `ask`): it goes word for word in the Assistant's message box.
// - `steps`: the room guide's steps, in order (a lesson room without its own
//   steps shows its lesson's `hints`, one at a time, instead). A step with a
//   `check` is ticked by the game itself: as the hero does it ('walk', 'jump',
//   'sign' = near a sign, 'music' = on a mushroom, 'blocked' = she bumped into
//   the statue or someone in her way, 'lift' = on a lift, 'fell' = caught by
//   the crowd, 'mark' = on her mark, 'scorched' = by the hot lights, 'safe' =
//   back on her mark with jumps that stay under the heat, 'tried' = a button of
//   room 5's poster clicked, 'drawing' = the costume designer showed her
//   drawing, 'saved' = her drawing was saved as a file, 'keypad' = she read
//   the stage door's keypad, 'engineer' = the sound
//   engineer asked her name, 'door' = through the door), as the Assistant does
//   it ('ai' = an AI is connected, 'asked' = the Assistant worked on a change
//   in this room, 'review' = its change is ready to look at, 'applied' = a
//   change made here was applied, 'applied-again' = a second one, 'discarded' =
//   a change thrown away), or in the Changes history ('bookmarked' = a version
//   is bookmarked), or the Assistant's settings ('edit-mode' = the game runs in
//   Edit-mode, 'stable-mode' = it does not - or the game cannot tell); one
//   without, the player ticks. `action` puts a button in the step: 'ask' = the
//   lesson's request with "Ask for me" (and its `otherAsks`, each with its own:
//   room 3), 'followUp' = the lesson's next request, 'connect' = "Connect an
//   AI", 'review' = "Review the changes", 'history' = the lesson's `history`
//   words and "Open the Changes history", 'edit-mode' = "Open Malleability"
//   (the settings where Edit-mode is turned on), 'containment' = "Open
//   Containment" (the settings where the sites the Assistant may reach are
//   allowed), 'save' = the costume
//   designer's drawing (small) with "Save the drawing" (as a file on the
//   player's computer). `icon: 'assistant'` shows the Assistant's button with
//   it. `optional: true` = a step the player may skip: it never holds back the
//   next steps' buttons.
// - `graffiti` (optional): `true` = dark bricks behind (the ':' tiles), painted
//   with colorful graffiti.
// - `workshop` (optional): `true` = a costume workshop: striped wallpaper
//   behind (the ':' tiles), and wood for its stone ('=' tiles: floorboards,
//   beams).
// - `wall` (optional): the paint of its walls - 'teal', 'brick', 'rose',
//   'crimson' or 'navy' (their colors: looks.ts `walls`): the brick wall (the
//   ':' tiles) and the stone ('=' tiles) in those colors instead of grey.
// - `show` (optional): `true` = the finale: the stage seen from the front -
//   the dark arena and its truss behind, stage boards for its stone ('='
//   tiles), the footlights; no door (and no `doorTo`).
// - `wings` (optional): `true` = the stage wings: velvet drapes behind (the
//   ':' tiles), colored stage lights shining down on them, and stage boards
//   (wood) for its stone ('=' tiles).
//
// A room with a `lesson` cannot be finished by playing as shipped: the player
// gets through by asking the Assistant to change the game. The game never
// checks HOW (any change that gets the hero to the door counts) - the lesson
// only holds the texts that help: the hints, and the card shown once the room
// is finished.
//==============================================================================

import type { Label } from '../common/i18n';
import type { WallPaint } from './looks';
import { wakeUp } from './rooms/1-wake-up';
import { stoneGuardian } from './rooms/2-stone-guardian';
import { highLedge } from './rooms/3-high-ledge';
import { againstTheClock } from './rooms/4-against-the-clock';
import { giantBanner } from './rooms/5-giant-banner';
import { mirrorGuard } from './rooms/6-mirror-guard';
import { restlessPlatform } from './rooms/7-restless-platform';
import { shrine } from './rooms/8-shrine';
import { chasm } from './rooms/9-chasm';
import { lightingRig } from './rooms/10-lighting-rig';
import { brokenBridge } from './rooms/11-broken-bridge';
import { paintYourself } from './rooms/12-paint-yourself';
import { stageDoor } from './rooms/13-stage-door';
import { rememberMyName } from './rooms/14-remember-my-name';
import { theShow } from './rooms/15-the-show';

/**
 * A text in every language of the game (common/i18n.ts LANGS). A text the
 * player reads may carry two marks (RichText.svelte): `a name seen on screen`
 * between backticks (a chip), **bold** between two stars - never in a request
 * the player sends.
 */
export type Text = Label;

/**
 * What a room teaches, and the help the game gives (GameView.svelte shows it).
 */
export interface Lesson {
  /**
   * The hints, in the order they are revealed: a nudge, then the Tweakable
   * feature to use - shown as steps, one at a time, in a room without its own
   * `steps` (every room has steps today).
   */
  hints?: readonly Text[];
  /**
   * The exact request, last: "Ask for me" places it in the Assistant's message
   * box (the player presses Send). None in a room passed without the Assistant
   * (room 8: its `history` step instead).
   */
  ask?: Text;
  /**
   * More requests, each another way through, each with its own "Ask for me"
   * under `ask` (room 3: many ways to ask for the same thing).
   */
  otherAsks?: readonly Text[];
  /**
   * Optional, for a room passed in the Changes history (room 8: instead of a
   * request; room 10: after it): what to do there, with a button that opens
   * it - the last step of the hints.
   */
  history?: Text;
  /**
   * Optional, for a room where the player shows the Assistant what they see
   * (room 11: a bug): what to do FIRST, shown above the request (a player
   * used to "Ask for me" then Send would miss a hint under it) - with the
   * Assistant's camera button, as it looks there: a button that opens the
   * Assistant.
   */
  screenshot?: Text;
  /**
   * Shown once the room is finished for the first time: what the player just
   * learned...
   */
  learned: Text;
  /**
   * ...and that their way was not the only one.
   */
  otherWays: Text;
  /**
   * Optional, for a room where the player gives the Assistant a file from
   * their computer (room 12: the costume designer's drawing, saved by a 'save'
   * step): how to attach it - shown FIRST in the ask step, above the request,
   * with an "Open the Assistant" button and the Assistant's paperclip, drawn
   * as it looks there.
   */
  picture?: Text;
  /**
   * Optional: what the hints say while a change waits to be reviewed (else:
   * look at it, then Apply).
   */
  review?: Text;
  /**
   * Optional, for a room where an applied change is what stands in the way
   * (room 6: her new look; room 10: a gravity that scorches her): what the
   * hints say then, with a button to the Changes history (instead of "tell the
   * Assistant what went wrong").
   */
  undo?: Text;
  /**
   * Optional, for a room made in two requests (room 7): once a change is
   * applied and the room is still not finished, what the hints say, and the
   * next request ("Ask for me") - instead of "tell the Assistant what went
   * wrong".
   */
  followUp?: { text: Text; ask: Text };
  /**
   * Optional: one more line on the "Room finished" card (room 13: the other
   * Containment settings), maybe with a button to a section of the Assistant's
   * Settings (`button` + `section`, e.g. 'containment') - none when the player
   * has just been there. Its `text` may carry the marks of every text (see
   * the top of this file): a setting's name, as the Assistant's Settings write
   * it, between backticks.
   */
  tip?: { text: Text; button?: Text; section?: string };
  /**
   * Optional, for a room about the Assistant's instructions (room 14: the
   * hero's name): under the request, how to write it there yourself, with no
   * AI - with a button that opens the Assistant's Settings where they are.
   */
  instructions?: Text;
}

export type ThingKind =
  | 'door'
  | 'clock'
  | 'sign'
  | 'guardian'
  | 'lantern'
  | 'tree'
  | 'bush'
  | 'grass'
  | 'flowers'
  | 'rock'
  | 'mushroom'
  | 'glowworm'
  | 'crest'
  | 'bouncer'
  | 'stylist'
  | 'mirror'
  | 'amp'
  | 'lift'
  | 'garland'
  | 'bandposter'
  | 'manager'
  | 'photowall'
  | 'orchestra'
  | 'spotlight'
  | 'mark'
  | 'bridge'
  | 'speakers'
  | 'crowd'
  | 'easel'
  | 'designer'
  | 'turnstile'
  | 'rack'
  | 'dressform'
  | 'sewing'
  | 'fabric'
  | 'lamp'
  | 'keypad'
  | 'securitydesk'
  | 'cabinet'
  | 'sandbag'
  | 'robot'
  | 'vending'
  | 'guard'
  | 'neon'
  | 'soundengineer'
  | 'mixingdesk'
  | 'curtain'
  | 'singer'
  | 'bassist'
  | 'drummer'
  | 'screen'
  | 'movinglight'
  | 'discoball'
  | 'pyro'
  | 'audience';

/**
 * What ticks a step of the room guide: what the hero does (engine.ts reports
 * it), or what the Assistant does (the core reports it: GameView.svelte).
 */
export type StepCheck =
  | 'walk'
  | 'jump'
  | 'sign'
  | 'music'
  | 'blocked'
  | 'lift'
  | 'fell'
  | 'mark'
  | 'scorched'
  | 'safe'
  | 'tried'
  | 'drawing'
  | 'saved'
  | 'keypad'
  | 'engineer'
  | 'door'
  | 'ai'
  | 'asked'
  | 'review'
  | 'applied'
  | 'applied-again'
  | 'discarded'
  | 'bookmarked'
  | 'edit-mode'
  | 'stable-mode';

/**
 * A step of a room's guide.
 */
export interface GuideStep {
  text: Text;
  /**
   * What ticks it (the game sees it, or the core reports it); none = the player
   * ticks it.
   */
  check?: StepCheck;
  /**
   * A button of the Assistant shown with it, as it looks there.
   */
  icon?: 'assistant';
  /**
   * A button in the step (see the header).
   */
  action?:
    'ask' | 'followUp' | 'connect' | 'review' | 'history' | 'edit-mode' | 'save' | 'containment';
  /**
   * The step's words when the hero can already jump up onto the room's `mark`
   * with the world's rules as they are (rules.ts), and once it is done: its
   * button is not shown then (room 10: the moon gravity of room 9 is still on,
   * so the request is only for a player who came another way).
   */
  whenReachable?: Text;
  /**
   * The step's words once it is done - what happened (room 11: nothing is said
   * about the plank before she falls through it).
   */
  whenDone?: Text;
  /**
   * A step the player may skip (Edit-mode): it never holds back the next steps'
   * buttons.
   */
  optional?: boolean;
  /**
   * An important note under the step and its buttons, in a framed box (room 2:
   * a change takes time, more for a complex request).
   */
  note?: Text;
  /**
   * A step whose buttons stay once it is ticked (the finale's requests): the
   * player may ask again and again.
   */
  encore?: boolean;
}

export interface Thing {
  is: ThingKind;
  /**
   * The tile it stands in: column 0-19, row 0-11.
   */
  x: number;
  y: number;
  /**
   * A sign's words.
   */
  text?: Text;
  /**
   * A lift: the row the hero stands in at the top of its run (its `y` = the row
   * at the bottom).
   */
  top?: number;
  /**
   * A lift: whether it travels (false or none = it stays at the bottom).
   */
  moving?: boolean;
  /**
   * A lift: how fast it travels, in pixels per second.
   */
  speed?: number;
  /**
   * A bridge: how many planks it has (each two tiles wide).
   */
  planks?: number;
  /**
   * A door's look: 'concert' = the concert's entrance (stage curtains, a LIVE
   * marquee, music drifting out), 'backstage' = the door to the stage (a dark
   * door with a gold star), 'steel' = the steel stage door (room 13). A tour
   * poster's look: 'singer' (our worm singing) or 'shades' (our worm in
   * sunglasses); none = the worm of the crest.
   */
  look?: 'concert' | 'backstage' | 'steel' | 'singer' | 'shades';
  /**
   * A cleaning robot: the column it rolls to (and back from).
   */
  to?: number;
  /**
   * A keypad: what is typed in it (tonight's code opens the room's door).
   */
  code?: string;
  /**
   * A door that opens only while the game runs in Edit-mode (room 4): locked,
   * a padlock on it, in Stable-mode.
   */
  needs?: 'edit-mode';
  /**
   * `true` = its tile is solid: the hero stands on it, and cannot walk
   * through it (the finale's speakers).
   */
  solid?: boolean;
}

export interface Room {
  id: string;
  title: Text;
  /**
   * What the player learns in this room: the top of the room guide.
   */
  learn: Text;
  /**
   * The room guide's steps (room 1; room 2 - the other lesson rooms show their
   * lesson's hints).
   */
  steps?: readonly GuideStep[];
  /**
   * 12 rows of 4 groups of 5 tiles (see above).
   */
  terrain: readonly string[];
  /**
   * Where the hero appears: the tile they stand in.
   */
  start: { x: number; y: number };
  things: readonly Thing[];
  /**
   * A costume workshop: striped wallpaper behind, wood instead of stone.
   */
  workshop?: boolean;
  /**
   * Dark bricks behind, painted with colorful graffiti.
   */
  graffiti?: boolean;
  /**
   * The stage wings: velvet drapes behind, colored stage lights shining down
   * on them, stage boards (wood) instead of stone.
   */
  wings?: boolean;
  /**
   * Its walls painted: the brick wall and the stone in other colors than the
   * usual grey ('teal', 'brick', 'rose', 'crimson', 'navy' - looks.ts).
   */
  wall?: WallPaint;
  /**
   * The finale: the stage seen from the front, The Spaggs playing - the dark
   * arena behind it, a truss of lights above, stage boards for its stone. No
   * door: the game ends there, with the show.
   */
  show?: boolean;
  /**
   * The room a door leads to (its index in ROOMS). Past the last room of ROOMS
   * (no room there yet), the game ends there for now: the "To be continued"
   * card (GameView.svelte). None in the finale (`show`: no door).
   */
  doorTo?: number;
  lesson?: Lesson;
}

export const COLS = 20;
export const ROWS = 12;
export const TILE = 16;

/**
 * A room's terrain as 12 rows of 20 tiles (the spaces between the groups
 * removed).
 */
export function terrainRows(room: Room): string[] {
  return room.terrain.map((row) => row.replace(/ /g, ''));
}

/**
 * The rooms in order: room 1 on screen is ROOMS[0]. Each room is its own file
 * in rooms/, named <number>-<id>.ts.
 */
export const ROOMS: readonly Room[] = [
  wakeUp,
  stoneGuardian,
  highLedge,
  againstTheClock,
  giantBanner,
  mirrorGuard,
  restlessPlatform,
  shrine,
  chasm,
  lightingRig,
  brokenBridge,
  paintYourself,
  stageDoor,
  rememberMyName,
  theShow,
];
