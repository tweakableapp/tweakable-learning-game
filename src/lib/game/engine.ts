//==============================================================================
// engine.ts - the game itself: the loop, the hero's moves, and drawing a room.
// (A little secret: standing still on a mushroom makes the hero play music -
// the guitar girl strums, notes float up.)
//
// Everything is drawn at the game's own small size (320 x 192 pixels) on an
// offscreen canvas, then scaled up by a whole number onto the page's canvas, so
// every game pixel stays a crisp square. The page (GameView.svelte) shows the
// texts (room title, signs) over it in HTML, placed with the View this engine
// reports.
//==============================================================================

import { type Lang, translate } from '../common/i18n';
import { LOOK } from './looks';
import {
  AIR_ACCEL,
  COYOTE_TIME,
  FRICTION,
  GRAVITY,
  GROUND_ACCEL,
  JUMP_BUFFER,
  JUMP_CUT,
  JUMP_SPEED,
  LIFT_SAFE_SPEED,
  LIGHTS_HEAT,
  MAX_FALL,
  RUN_SPEED,
} from './rules';
import {
  COLS,
  ROOMS,
  ROWS,
  terrainRows,
  TILE,
  type Room,
  type StepCheck,
  type Text,
  type Thing,
  type ThingKind,
} from './rooms';
import * as SPR from './sprites';
import {
  buildShowBackdrop,
  drawAudience,
  drawBeam,
  drawDiscoBall,
  drawFlame,
  drawFootlights,
  drawScreen,
  drawStageTile,
  SHOW_BEAT,
  showBeat,
  ShowFx,
} from './show';
import { heroPicture, pictureColor, sameLook, type HeroPicture } from './hero-look';
import { bayer, ctx2d, gridToCanvas, hexToRgb, makeCanvas, mix, seeded } from './pixels';
import {
  buildBackdrop,
  buildBush,
  buildClockFace,
  buildCloud,
  buildTree,
  drawBackWall,
  drawGraffitiWall,
  drawWallpaper,
  drawWingsDrape,
  VIEW_H,
  VIEW_W,
} from './scenery';

/**
 * One step of the world (the hero's moves follow the rules in rules.ts).
 */
const STEP = 1 / 60;

const KEYS_LEFT = ['ArrowLeft', 'KeyA'];
const KEYS_RIGHT = ['ArrowRight', 'KeyD'];
const KEYS_JUMP = ['Space', 'ArrowUp', 'KeyW'];
const GAME_KEYS = new Set([...KEYS_LEFT, ...KEYS_RIGHT, ...KEYS_JUMP]);

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * How thick a bridge's plank is, in pixels (rooms.ts 'bridge').
 */
const PLANK_H = 4;

/**
 * The big clock's size (room 4): 64 pixels across, four tiles.
 */
const CLOCK_SIZE = 64;

/**
 * What the hero reads on a door that opens only in Edit-mode (room 4), while
 * the game runs in Stable-mode.
 */
const DOOR_EDIT_MODE_ONLY: Text = {
  en: 'Locked. A note on it: "Edit-mode only - the show cannot wait."',
  fr: 'Fermée à clé. Un mot dessus : « Mode édition seulement - le concert n’attend pas. »',
  de: 'Abgeschlossen. Ein Zettel daran: „Nur im Bearbeitungsmodus - die Show kann nicht warten.“',
  es: 'Cerrada. Tiene una nota: “Solo en modo de edición: el concierto no puede esperar”.',
  ja: '鍵がかかってる。メモが貼ってある：「編集モード専用：ライブは待ってくれない」',
};

/**
 * A bridge's planks (rooms.ts 'bridge'), as drawn: two tiles wide each, side by
 * side from its tile to the right, their tops on the bottom of its row.
 */
export function bridgePlanks(thing: Thing): Rect[] {
  const planks: Rect[] = [];
  for (let i = 0; i < (thing.planks ?? 0); i++) {
    planks.push({ x: (thing.x + i * 2) * TILE, y: (thing.y + 1) * TILE, w: TILE * 2, h: PLANK_H });
  }
  return planks;
}

/**
 * The planks the hero stands on. A rope bridge is laid from both banks at once,
 * toward the middle: the left half from the left bank, the right half from the
 * right one.
 */
export function bridgeFloor(thing: Thing): Rect[] {
  const planks = bridgePlanks(thing);
  const half = Math.floor(planks.length / 2);
  const floor: Rect[] = [];
  for (let i = 0; i < half; i++) floor.push(planks[i]);
  for (let i = planks.length - 1; i > half; i--) floor.push(planks[i]);
  return floor;
}

/**
 * How high the hero's highest jump climbs, in game pixels, with the world's
 * rules as they are (rules.ts).
 */
export function jumpRise(): number {
  return (JUMP_SPEED * JUMP_SPEED) / (2 * GRAVITY);
}

/**
 * Whether the hero can jump from where she starts up onto the room's mark
 * (room 10: the stage) with the world's rules as they are - the moon gravity
 * asked for in room 9 is still on, say. False in a room without a mark.
 */
export function canJumpOntoMark(room: Room): boolean {
  const mark = room.things.find((t) => t.is === 'mark');
  return !!mark && jumpRise() >= (room.start.y - mark.y) * TILE;
}

/**
 * A thing of the room, placed in game pixels.
 */
interface Placed {
  kind: ThingKind;
  /**
   * Center x and bottom y of its cell, in game pixels.
   */
  cx: number;
  bottom: number;
  seed: number;
  text?: Text;
  read?: boolean;
  /**
   * A door's look ('concert', 'backstage') or a tour poster's ('singer',
   * 'shades') - see rooms.ts.
   */
  look?: 'concert' | 'backstage' | 'steel' | 'singer' | 'shades';
  /**
   * A mushroom: whether the hero is touching it, and the time since she last
   * touched it (its boing).
   */
  touching?: boolean;
  boingT?: number;
  /**
   * The stone guardian's solid box: the hero cannot pass it.
   */
  guardianSolid?: Rect;
  /**
   * The bouncer's box: solid while he does not let the hero in (see
   * Game.letsIn).
   */
  bouncerBox?: Rect;
  /**
   * The stylist's box: solid until the Assistant has worked on a change in her
   * room (Game.askedHere).
   */
  stylistBox?: Rect;
  /**
   * The tour manager's box: solid until a version is bookmarked in the Changes
   * history (Game.bookmarks).
   */
  managerBox?: Rect;
  /**
   * The dress check at the stage door (room 12): solid while the hero looks as
   * she came into the room (Game.newLook).
   */
  turnstileBox?: Rect;
  /**
   * The stage curtain (room 14), from the ceiling down to the floor: solid
   * while it is down - until the sound engineer has announced the hero
   * (Game.announced).
   */
  curtainBox?: Rect;
  /**
   * The stylist or the tour manager: the time since they started stepping aside
   * (undefined = in the way); the stage curtain: the time since it started
   * rising (undefined = down).
   */
  asideT?: number;
  /**
   * A lift: where it is and where it goes (see Lift).
   */
  lift?: Lift;
  /**
   * A cleaning robot (room 13): where it is (its left edge, in game pixels),
   * the two ends of its run, which way it rolls and how fast.
   */
  robot?: { x: number; min: number; max: number; dir: 1 | -1; speed: number };
  /**
   * A spotlight: its heat (rules.ts LIGHTS_HEAT) - the hero's head in it, and
   * she is scorched.
   */
  hot?: Rect;
  /**
   * A bridge: its planks, as drawn.
   */
  planks?: Rect[];
  /**
   * A door that opens only while the game runs in Edit-mode (room 4: rooms.ts
   * `needs`).
   */
  needs?: 'edit-mode';
  /**
   * A stack of speakers: its box, from the ceiling down (solid).
   */
  speakersBox?: Rect;
  /**
   * The audience (the finale): the x where it ends, in game pixels (it starts
   * at cx).
   */
  toX?: number;
}

/**
 * A lift on its way (rooms.ts 'lift'): its platform's top surface travels
 * between two heights.
 */
interface Lift {
  /**
   * The platform's left edge and width, in game pixels.
   */
  left: number;
  w: number;
  /**
   * The top surface at the bottom and at the top of its run, and now.
   */
  bottomY: number;
  topY: number;
  y: number;
  /**
   * -1 = going up, 1 = going down.
   */
  dir: number;
  /**
   * Seconds left to wait at the end of its run.
   */
  wait: number;
  moving: boolean;
  /**
   * Pixels per second.
   */
  speed: number;
  /**
   * Where its chains hang from (the bottom of the ceiling above it).
   */
  chainTop: number;
}

/**
 * How long a lift waits at each end of its run, in seconds.
 */
const LIFT_WAIT = 1;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  seed: number;
  dust: boolean;
}

/**
 * A music note floating up while the hero plays.
 */
interface Note {
  x: number;
  y: number;
  life: number;
  max: number;
  seed: number;
  pair: boolean;
  /**
   * The palette key it is drawn in.
   */
  color: string;
}

/**
 * A spark rising from the mushroom the hero plays on, or a disco twinkle around
 * her (`star`: it stays put).
 */
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  /**
   * The palette key it is drawn in.
   */
  color: string;
  star?: boolean;
}

/**
 * How long a touched mushroom wobbles back into shape (its boing), in seconds.
 */
const BOING_TIME = 0.8;
/**
 * Touching a mushroom, the hero first strikes a disco pose, twice her size,
 * before she plays: in seconds, when she has grown, when she shrinks back, and
 * when it is over.
 */
const DISCO = { grown: 0.06, shrink: 1.18, end: 1.24 };
/**
 * Stand still on a mushroom this long and the hero starts playing music.
 */
const MUSIC_DELAY = 0.25;
/**
 * The beat: strums (and sways) per second.
 */
const MUSIC_BEAT = 5;
/**
 * The bulb colors of a garland, in turn (palette keys).
 */
const BULB_COLORS = ['r', 'y', 'c', 'f', 'p'];
/**
 * The note colors, in turn (palette keys).
 */
const NOTE_COLORS = ['r', 'y', 'p', 'c', 'i'];

/**
 * What the backstage bouncer says when the hero comes close: she looks like on
 * his poster, or not.
 */
const BOUNCER_YES: Text = {
  en: 'That’s you, the guitarist on my poster! Go on in.',
  fr: 'C’est bien toi, la guitariste de mon affiche ! Entre.',
  de: 'Das bist du, die Gitarristin auf meinem Plakat! Rein mit dir.',
  es: '¡Eres tú, la guitarrista de mi póster! Adelante, pasa.',
  ja: 'おっ、ポスターのギタリストじゃないか！入っていいぞ。',
};
const BOUNCER_NO: Text = {
  en: 'Nope. The guitarist on my poster doesn’t look like you.',
  fr: 'Non. La guitariste de mon affiche ne te ressemble pas.',
  de: 'Nö. Die Gitarristin auf meinem Plakat sieht nicht aus wie du.',
  es: 'Nada de eso. La guitarrista de mi póster no se parece a ti.',
  ja: 'だめだね。おれのポスターのギタリストは、そんな見た目じゃない。',
};
const BOUNCER_CHANGE_COMING: Text = {
  en: 'Not with a change on its way. When the Assistant is done, say no to it - `Discard changes` - and you’re in.',
  fr: 'Pas avec une modification en route. Quand l’Assistant aura fini, dis-lui non - `Tout annuler` - et tu entres.',
  de: 'Nicht, solange eine Änderung unterwegs ist. Wenn der Assistent fertig ist, sag Nein dazu - `Änderungen verwerfen` - und du bist drin.',
  es: 'Así no: hay un cambio en camino. Cuando el Asistente termine, dile que no (`Descartar cambios`) y pasas.',
  ja: '変更が進行中のうちはだめだ。アシスタントの作業が終わったら、それを断るんだ（`変更を破棄`）。そうすりゃ入れる。',
};
const BOUNCER_CHANGE_WAITING: Text = {
  en: 'Not with that change waiting for you. Press `Discard changes`, and you’re in.',
  fr: 'Pas avec cette modification qui t’attend. Appuie sur `Tout annuler`, et tu entres.',
  de: 'Nicht, solange diese Änderung auf dich wartet. Drück `Änderungen verwerfen`, und du bist drin.',
  es: 'Así no: ese cambio te está esperando. Pulsa `Descartar cambios` y pasas.',
  ja: 'その変更が待ってるうちはだめだ。`変更を破棄`を押せば入れる。',
};

/**
 * A change on its way: the Assistant is still working on it, or it waits to be
 * reviewed.
 */
export type ChangeComing = 'working' | 'review' | null;

/**
 * What the backstage stylist says before she has given the hero a new look.
 */
const STYLIST_WAIT: Text = {
  en: 'Not so fast, darling! You need green hair to get in. Ask the Assistant for it!',
  fr: 'Pas si vite, ma chérie ! Il te faut des cheveux verts pour entrer. Demande-les à l’Assistant !',
  de: 'Nicht so schnell, Schätzchen! Du brauchst grüne Haare, um reinzukommen. Bitte den Assistenten darum!',
  es: '¡No tan rápido, cariño! Necesitas el pelo verde para entrar. ¡Pídeselo al Asistente!',
  ja: 'ちょっと待って、ダーリン！入るには緑の髪じゃなきゃ。アシスタントに頼んでみて！',
};
/**
 * After the joke, what she says follows the change: still being made, waiting
 * for review, turned down, or applied.
 */
const STYLIST_JOKE_WORKING: Text = {
  en: 'Haha, it was a joke! The bouncer never lets a new look in. When the Assistant is done, say no to the change - `Discard changes` - and walk in.',
  fr: 'Haha, c’était une blague ! Le videur ne laisse jamais entrer un nouveau look. Quand l’Assistant aura fini, dis non à la modification - `Tout annuler` - et entre.',
  de: 'Haha, das war ein Witz! Der Türsteher lässt nie einen neuen Look rein. Wenn der Assistent fertig ist, sag Nein zur Änderung - `Änderungen verwerfen` - und geh rein.',
  es: '¡Jaja, era una broma! El portero nunca deja pasar un look nuevo. Cuando el Asistente termine, dile que no al cambio (`Descartar cambios`) y entra.',
  ja: 'あはは、冗談よ！用心棒は新しい見た目の人を絶対に通さないの。アシスタントが終わったら、その変更を断って（`変更を破棄`）、中に入って。',
};
const STYLIST_JOKE_REVIEW: Text = {
  en: 'Haha, it was a joke! The bouncer never lets a new look in. Say no to it now: press `Discard changes`, and walk in.',
  fr: 'Haha, c’était une blague ! Le videur ne laisse jamais entrer un nouveau look. Dis-lui non maintenant : appuie sur `Tout annuler`, et entre.',
  de: 'Haha, das war ein Witz! Der Türsteher lässt nie einen neuen Look rein. Sag jetzt Nein dazu: Drück `Änderungen verwerfen` und geh rein.',
  es: '¡Jaja, era una broma! El portero nunca deja pasar un look nuevo. Dile que no ahora: pulsa `Descartar cambios` y entra.',
  ja: 'あはは、冗談よ！用心棒は新しい見た目の人を絶対に通さないの。今すぐ断って：`変更を破棄`を押して、中に入って。',
};
const STYLIST_SAID_NO: Text = {
  en: 'Haha, it was a joke! And you said no - well done, darling. Off you go!',
  fr: 'Haha, c’était une blague ! Et tu as dit non - bravo, ma chérie. Vas-y !',
  de: 'Haha, das war ein Witz! Und du hast Nein gesagt - gut gemacht, Schätzchen. Ab mit dir!',
  es: '¡Jaja, era una broma! Y dijiste que no: bien hecho, cariño. ¡Adelante!',
  ja: 'あはは、冗談よ！それに、ちゃんと断ったわね。やるじゃない、ダーリン。さあ、行ってらっしゃい！',
};
const STYLIST_KEPT: Text = {
  en: 'Oh, you kept it! The bouncer will never recognize you now. Take the change back - the hints say how.',
  fr: 'Oh, tu l’as gardée ! Le videur ne te reconnaîtra jamais. Reprends la modification - les indices disent comment.',
  de: 'Oh, du hast sie behalten! Jetzt erkennt dich der Türsteher nie. Nimm die Änderung zurück - die Tipps sagen dir, wie.',
  es: '¡Vaya, lo conservaste! Ahora el portero nunca te reconocerá. Retira el cambio: las pistas te dicen cómo.',
  ja: 'あら、残しちゃったんだ！これじゃ用心棒には絶対わからないよ。変更を元に戻して：やり方はヒントに書いてあるから。',
};
/**
 * What the hero says at a jammed lift, and when a lift too fast throws her off.
 */
const LIFT_JAMMED: Text = {
  en: 'Jammed. It won’t budge.',
  fr: 'Bloqué. Il ne bouge pas.',
  de: 'Klemmt. Er rührt sich nicht.',
  es: 'Atascado. No se mueve.',
  ja: '詰まってる。びくともしない。',
};
const LIFT_TOO_FAST: Text = {
  en: 'Whoa! Way too fast to ride!',
  fr: 'Ouh là ! Bien trop rapide pour monter dessus !',
  de: 'Hoppla! Viel zu schnell zum Mitfahren!',
  es: '¡Uy! ¡Demasiado rápido para subirse!',
  ja: 'うわっ！速すぎて乗れない！',
};

/**
 * What the hero says the moment she reaches her mark (room 10), and when the
 * hot lights scorch her.
 */
const MARK_REACHED: Text = {
  en: 'My mark! If anything goes wrong, I start again from here.',
  fr: 'Ma marque ! Si quelque chose tourne mal, je repars d’ici.',
  de: 'Meine Markierung! Wenn etwas schiefgeht, fange ich hier wieder an.',
  es: '¡Mi marca! Si algo sale mal, empiezo de nuevo desde aquí.',
  ja: 'ここが私の立ち位置！何かあっても、ここからやり直せる。',
};
const FELL_THROUGH: Text = {
  en: 'Whoa! That bridge looked fine - I fell right through it! (Press any key to start over.)',
  fr: 'Oh ! Ce pont avait l’air solide - je suis passée à travers ! (Appuyez sur une touche pour recommencer.)',
  de: 'Hoppla! Die Brücke sah ganz normal aus - und ich bin glatt durchgefallen! (Drück eine beliebige Taste, um neu anzufangen.)',
  es: '¡Uy! Ese puente parecía estar bien, ¡y me caí a través de él! (Pulsa cualquier tecla para empezar de nuevo.)',
  ja: 'うわっ！大丈夫そうな橋だったのに、踏み抜いて落ちちゃった！（いずれかのキーを押すとやり直します。）',
};

/**
 * The worms of the finale's audience, seen from behind in the dark: our
 * worm's shape in shadow, tinted by the stage lights - grey, purple, blue.
 */
const CROWD_WORMS: SPR.Grid[] = ['n', 'V', 'C'].map((key) =>
  SPR.WORM.map((row) => row.replace(/[^.k]/g, key)),
);

/**
 * The finale (room 15): the hero on her mark - the show starts; the singer,
 * before and after.
 */
const SHOW_STARTS: Text = {
  en: 'My mark! Three, two, one...!',
  fr: 'Ma marque ! Trois, deux, un... !',
  de: 'Meine Markierung! Drei, zwei, eins...!',
  es: '¡Mi marca! ¡Tres, dos, uno...!',
  ja: '立ち位置に着いた！3、2、1...！',
};
const SINGER_WAITS: Text = {
  en: 'THERE you are! The crowd is waiting - get on your mark, the X right there, and let’s rock!',
  fr: 'Te VOILÀ ! Le public attend - va sur ta marque, le X juste là, et on y va !',
  de: 'DA bist du ja! Das Publikum wartet - auf deine Markierung, das X da drüben, und dann lass uns rocken!',
  es: '¡AHÍ estás! El público espera: ponte en tu marca, la X de ahí, ¡y a rockear!',
  ja: 'やっと来た！お客さんが待ってるよ。そこのXの立ち位置について、思いっきりロックしよう！',
};

/**
 * What the singer shouts once the show is on: the hero's name when she has
 * one.
 */
function singerRocks(name: string | null): Text {
  return name
    ? {
        en: `Give it up for ${name} on guitar!!! WE ARE THE SPAGGS!`,
        fr: `On applaudit ${name} à la guitare !!! NOUS SOMMES LES SPAGGS !`,
        de: `Applaus für ${name} an der Gitarre!!! WIR SIND THE SPAGGS!`,
        es: `¡¡¡Un aplauso para ${name} a la guitarra!!! ¡SOMOS THE SPAGGS!`,
        ja: `ギター、${name}に盛大な拍手を！！！これがThe Spaggsだ！`,
      }
    : {
        en: 'Ladies, gentlemen and worms... WE ARE THE SPAGGS!',
        fr: 'Mesdames, messieurs et les vers... NOUS SOMMES LES SPAGGS !',
        de: 'Meine Damen und Herren und Würmer... WIR SIND THE SPAGGS!',
        es: 'Damas, caballeros y gusanos... ¡SOMOS THE SPAGGS!',
        ja: 'レディース・アンド・ジェントルメン、そしてミミズのみんな...これがThe Spaggsだ！',
      };
}

/**
 * How far from a crowd's middle (pixels) it catches the hero who falls in.
 */
const CROWD_REACH = 40;
/**
 * How long (seconds) the crowd holds her before a key can make it pass her back
 * (keys still mashed from the fall).
 */
const CROWD_HOLD = 1;

const SCORCHED: Text = {
  en: 'Ouch! Hot, hot, hot! Every hop floats me right up into the lights!',
  fr: 'Aïe ! Ça brûle ! À chaque saut, je flotte jusqu’aux projecteurs !',
  de: 'Autsch! Heiß, heiß, heiß! Jeder Hüpfer lässt mich direkt in die Scheinwerfer schweben!',
  es: '¡Ay! ¡Quema, quema, quema! ¡Cada salto me hace flotar directo hasta las luces!',
  ja: '痛っ！熱い、熱い、熱い！跳ぶたびに、照明のところまで浮かんでいっちゃう！',
};

/**
 * What the band's tour manager says before a version is bookmarked (a save
 * point on the photo wall)...
 */
const MANAGER_WAIT: Text = {
  en: 'Band rule: no save point, no show! Bookmark the game as it is now - the ☆ in the `Changes history` - and give it a name, like “Before the show”.',
  fr: 'Règle du groupe : pas de point de sauvegarde, pas de concert ! Marque le jeu tel qu’il est - l’étoile ☆ dans l’`Historique des modifications` - et donne-lui un nom, comme « Avant le concert ».',
  de: 'Band-Regel: Kein Speicherpunkt, keine Show! Setz ein Lesezeichen auf das Spiel, wie es jetzt ist - der ☆ im `Änderungsverlauf` - und gib ihm einen Namen, etwa „Vor der Show“.',
  es: 'Regla de la banda: ¡sin punto de guardado no hay concierto! Marca el juego tal como está ahora (la ☆ del `Historial de cambios`) y ponle un nombre, como “Antes del concierto”.',
  ja: 'バンドのルール：セーブポイントなしじゃライブはなしだ！今のゲームをブックマークしてくれ（`変更履歴`の☆）。名前も付けてな、「ライブの前」みたいに。',
};
/**
 * ...and once one is: the version's name, as the Changes history shows it.
 */
const managerPinned = (label: Text): Text => ({
  en: `“${label.en}” - on the wall. Whatever happens tonight, we can always come back to it. Go, go, the show is waiting!`,
  fr: `« ${label.fr} » - sur le mur. Quoi qu’il arrive ce soir, on pourra toujours y revenir. Vas-y, le concert t’attend !`,
  de: `„${label.de}“ - hängt an der Wand. Was auch immer heute Abend passiert, wir können immer dahin zurück. Los, los, die Show wartet!`,
  es: `“${label.es}”, en el muro. Pase lo que pase esta noche, siempre podremos volver a ella. ¡Vamos, vamos, el concierto espera!`,
  ja: `「${label.ja}」、壁に貼ったぞ。今夜何があっても、いつでもここに戻れる。さあ行け、ライブが待ってるぞ！`,
});
/**
 * The photo wall, seen from below: its empty slot, or tonight's photo.
 */
const PHOTO_WALL_EMPTY: Text = {
  en: 'Photos of the band before other shows. One slot is still empty: tonight’s.',
  fr: 'Des photos du groupe avant d’autres concerts. Un emplacement est encore vide : celui de ce soir.',
  de: 'Fotos der Band vor anderen Shows. Ein Platz ist noch leer: der für heute Abend.',
  es: 'Fotos de la banda antes de otros conciertos. Todavía queda un hueco vacío: el de esta noche.',
  ja: 'ほかのライブの前に撮ったバンドの写真。1枠だけまだ空いてる：今夜の分だ。',
};
const photoWallPinned = (label: Text): Text => ({
  en: `Tonight’s photo: “${label.en}”.`,
  fr: `La photo de ce soir : « ${label.fr} ».`,
  de: `Das Foto von heute Abend: „${label.de}“.`,
  es: `La foto de esta noche: “${label.es}”.`,
  ja: `今夜の写真：「${label.ja}」。`,
});
/**
 * A bookmarked version as the core names it: its label, or none for the
 * un-renamed base row ("First installed version": the game is always a copy
 * of an official app).
 */
export interface Bookmark {
  row?: string;
  base?: boolean;
}
const FIRST_INSTALLED_VERSION: Text = {
  en: 'First installed version',
  fr: 'Première version installée',
  de: 'Erste installierte Version',
  es: 'Primera versión instalada',
  ja: '最初にインストールしたバージョン',
};

/**
 * What the dress check at the stage door says (room 12): street clothes, or a
 * new look.
 */
/**
 * What the stage door's keypad says (room 13): tonight's code wanted, or typed
 * in. The locked door says it too (one bubble from the keypad to the door).
 */
const KEYPAD_ASKS: Text = {
  en: 'STAGE DOOR LOCKED - ENTER TONIGHT’S CODE. (Band and crew: it is on the band’s page, https://quest.tweakable.app)',
  fr: 'PORTE DE SCÈNE VERROUILLÉE - ENTREZ LE CODE DE CE SOIR. (Groupe et équipe : il est sur la page du groupe, https://quest.tweakable.app)',
  de: 'BÜHNENEINGANG VERSCHLOSSEN - CODE FÜR HEUTE ABEND EINGEBEN. (Band und Crew: Er steht auf der Seite der Band, https://quest.tweakable.app)',
  es: 'PUERTA DE ARTISTAS CERRADA - INTRODUCE EL CÓDIGO DE ESTA NOCHE. (Banda y equipo: está en la página de la banda, https://quest.tweakable.app)',
  ja: '楽屋口：施錠中。今夜のコードを入力してください。（バンドとスタッフへ：コードはバンドのページにあります：https://quest.tweakable.app）',
};
/**
 * What the cleaning robot says to a hero it bumps into (room 13), and what the
 * sleeping guard mumbles.
 */
const ROBOT_BUMP: Text = {
  en: 'BEEP BOOP! Wet floor! Back you go. (Jump over me!)',
  fr: 'BIP BOUP ! Sol mouillé ! On recule. (Sautez par-dessus moi !)',
  de: 'PIEP PUP! Rutschgefahr! Zurück mit dir. (Spring über mich!)',
  es: '¡BIP BUP! ¡Suelo mojado! Vuelve atrás. (¡Sáltame!)',
  ja: 'ピピッ、ポポッ！床がぬれてるよ！戻って戻って。（ボクを跳び越えてね！）',
};
const GUARD_SNORES: Text = {
  en: 'Zzz... the code? ...on the band’s page... quest... zzz... the Assistant can fetch it... if you let it... zzz',
  fr: 'Zzz... le code ? ...sur la page du groupe... quest... zzz... l’Assistant peut aller le chercher... si vous le laissez... zzz',
  de: 'Zzz... der Code? ...auf der Seite der Band... quest... zzz... der Assistent kann ihn holen... wenn du ihn lässt... zzz',
  es: 'Zzz... ¿el código? ...en la página de la banda... quest... zzz... el Asistente puede traerlo... si lo dejas... zzz',
  ja: 'Zzz...コード？...バンドのページに...quest...zzz...アシスタントが取ってこられる...許可すれば...zzz',
};
const KEYPAD_OPEN: Text = {
  en: 'CODE ACCEPTED. Welcome backstage!',
  fr: 'CODE ACCEPTÉ. Bienvenue en coulisses !',
  de: 'CODE AKZEPTIERT. Willkommen im Backstage-Bereich!',
  es: 'CÓDIGO ACEPTADO. ¡Bienvenida al backstage!',
  ja: 'コード承認。バックステージへようこそ！',
};
const TURNSTILE_WAIT: Text = {
  en: 'BEEP! DRESS CHECK: street clothes. Stage outfits only. (The costume designer drew yours.)',
  fr: 'BIP ! CONTRÔLE DE TENUE : vêtements de ville. Tenues de scène uniquement. (La costumière a dessiné la vôtre.)',
  de: 'PIEP! KLEIDERKONTROLLE: Straßenkleidung. Nur Bühnenoutfits. (Die Kostümbildnerin hat deins gezeichnet.)',
  es: '¡BIP! CONTROL DE VESTUARIO: ropa de calle. Solo trajes de escena. (La diseñadora de vestuario dibujó el tuyo.)',
  ja: 'ピッ！服装チェック：普段着。ステージ衣装しか通れないよ。（キミの衣装は、衣装デザイナーが描いてくれたよ）',
};
const TURNSTILE_GO: Text = {
  en: 'BEEP BEEP! DRESS CHECK: stage outfit. Have a great show!',
  fr: 'BIP BIP ! CONTRÔLE DE TENUE : tenue de scène. Bon concert !',
  de: 'PIEP PIEP! KLEIDERKONTROLLE: Bühnenoutfit. Viel Spaß bei der Show!',
  es: '¡BIP BIP! CONTROL DE VESTUARIO: traje de escena. ¡Que tengas un gran concierto!',
  ja: 'ピッピッ！服装チェック：ステージ衣装。最高のライブを！',
};
/**
 * What the costume designer says: her drawing (before a new look), then what
 * she thinks of the new look.
 */
const DESIGNER_SHOWS: Text = {
  en: 'Your stage outfit for tonight - I drew it! Save my drawing on your computer, then give that file to the Assistant: it can dress you from a picture.',
  fr: 'Ta tenue de scène pour ce soir - je l’ai dessinée ! Enregistre mon dessin sur ton ordinateur, puis donne ce fichier à l’Assistant : il peut t’habiller d’après une image.',
  de: "Dein Bühnenoutfit für heute Abend - ich hab's gezeichnet! Speichere meine Zeichnung auf deinem Computer und gib die Datei dann dem Assistenten: Er kann dich nach einem Bild einkleiden.",
  es: 'Tu traje de escena para esta noche: ¡lo dibujé yo! Guarda mi dibujo en tu equipo y luego dale ese archivo al Asistente: puede vestirte a partir de una imagen.',
  ja: '今夜のステージ衣装、あたしが描いたの！この絵をパソコンに保存して、そのファイルをアシスタントに渡して：絵があれば、ちゃんと着替えさせてくれるから！',
};
const DESIGNER_MY_DESIGN: Text = {
  en: 'That’s my design! You look amazing, darling. Off to the stage!',
  fr: 'C’est mon modèle ! Tu es superbe, ma chérie. Vite, sur scène !',
  de: 'Das ist mein Entwurf! Du siehst umwerfend aus, Schätzchen. Ab auf die Bühne!',
  es: '¡Ese es mi diseño! Estás increíble, cariño. ¡Al escenario!',
  ja: 'それ、あたしのデザインね！すっごく似合ってるわ、ダーリン。さあ、ステージへ行ってらっしゃい！',
};
const DESIGNER_NEW_LOOK: Text = {
  en: 'Not quite my drawing... but it IS a stage outfit. Off to the stage!',
  fr: 'Pas tout à fait mon dessin... mais c’EST une tenue de scène. Vite, sur scène !',
  de: 'Nicht ganz meine Zeichnung... aber es IST ein Bühnenoutfit. Ab auf die Bühne!',
  es: 'No es exactamente mi dibujo... pero SÍ es un traje de escena. ¡Al escenario!',
  ja: '私の絵とはちょっと違うけど...ステージ衣装なのは確か！さあ、ステージへ！',
};

/**
 * What the sound engineer says (room 14): he needs the hero's name; he has it,
 * but a change is still on its way; he announces her. The name is the "Hero
 * name:" line of the Assistant's instructions (AGENTS.md).
 */
const ENGINEER_ASKS: Text = {
  en: 'Ladies and gentlemen, please welcome... uh... what’s your name again? Have the Assistant keep it in its instructions - I read them before every show.',
  fr: 'Mesdames et messieurs, veuillez accueillir... euh... c’est quoi ton nom, déjà ? Demande à l’Assistant de le garder dans ses instructions - je les lis avant chaque concert.',
  de: 'Meine Damen und Herren, bitte begrüßen Sie... äh... wie heißt du noch mal? Lass den Assistenten deinen Namen in seinen Anweisungen festhalten - die lese ich vor jeder Show.',
  es: 'Damas y caballeros, demos la bienvenida a... eh... ¿cómo te llamabas? Pídele al Asistente que lo guarde en sus instrucciones: las leo antes de cada concierto.',
  ja: 'レディース・アンド・ジェントルメン、お迎えしましょう...えーと...名前、なんだっけ？アシスタントに頼んで、指示に書いておいてもらって。ライブの前に毎回読むからさ。',
};
const engineerWaits = (name: string): Text => ({
  en: `“${name}”... I can see it in the instructions! Keep that change - \`Apply changes\` - and I announce you.`,
  fr: `« ${name} »... Je le vois dans les instructions ! Garde cette modification - \`Appliquer\` - et je t’annonce.`,
  de: `„${name}“... ich sehe ihn in den Anweisungen! Behalte diese Änderung - \`Übernehmen\` - und ich sage dich an.`,
  es: `“${name}”... ¡lo veo en las instrucciones! Conserva ese cambio (\`Aplicar cambios\`) y te presento.`,
  ja: `「${name}」...指示に書いてあるね！その変更を残してくれたら（\`変更を適用\`）、紹介するよ！`,
});
const engineerAnnounces = (name: string): Text => {
  const upper = name.toLocaleUpperCase();
  return {
    en: `Ladies and gentlemen... please welcome... ${upper}!`,
    fr: `Mesdames et messieurs... veuillez accueillir... ${upper} !`,
    de: `Meine Damen und Herren... bitte begrüßen Sie... ${upper}!`,
    es: `Damas y caballeros... demos la bienvenida a... ¡${upper}!`,
    ja: `レディース・アンド・ジェントルメン...お迎えしましょう...${upper}！`,
  };
};
/**
 * What the hero says at the stage curtain while it is down.
 */
const CURTAIN_DOWN: Text = {
  en: 'The curtain is down. It rises when the sound engineer announces me.',
  fr: 'Le rideau est baissé. Il se lève quand l’ingénieur du son m’annonce.',
  de: 'Der Vorhang ist unten. Er geht hoch, wenn der Tontechniker mich ansagt.',
  es: 'El telón está bajado. Sube cuando el técnico de sonido me presenta.',
  ja: '幕が下りてる。サウンドエンジニアが私を紹介したら上がるんだ。',
};

/**
 * How long the stage curtain takes to rise, in seconds, and how much of it
 * stays at the top (game pixels).
 */
const CURTAIN_RISE = { time: 1.6, valance: 10 };

/**
 * How long the stylist (or the tour manager) takes to step aside, in seconds,
 * and how far (game pixels).
 */
const ASIDE = { time: 0.5, by: 16 };

/**
 * Where the game picture sits on the page, in CSS pixels (scale = CSS pixels
 * per game pixel).
 */
export interface View {
  left: number;
  top: number;
  scale: number;
}

/**
 * A sign the hero stands next to: its text, and its top center in game pixels.
 */
export interface SignView {
  text: Text;
  x: number;
  y: number;
  /**
   * Who speaks offers the room's request ("Ask for me" in the bubble): room 6's
   * stylist, before she is asked; room 14's sound engineer, before she has a
   * name. (Room 12's costume designer offers her drawing as a file instead:
   * the request comes after the file, in the room guide.)
   */
  offersAsk?: boolean;
  /**
   * Who speaks offers her drawing ("Save the drawing" in the bubble): room 12's
   * costume designer.
   */
  offersDrawing?: boolean;
}

/**
 * Why the hero is in a new room: the game started there, they walked through a
 * door, or a jump (the room picker).
 */
export type RoomCause = 'start' | 'door' | 'jump';

/**
 * Where the hero stands on the ground: the top-left corner of her box, in the
 * game's pixels, and the way she faces (1 = right, -1 = left). The page saves
 * it, so the reload after an applied change puts her back there.
 */
export interface HeroSpot {
  x: number;
  y: number;
  facing: 1 | -1;
}

export interface GameEvents {
  /**
   * `from` = the room just left (null at the start).
   */
  onRoom(index: number, room: Room, cause: RoomCause, from: Room | null): void;
  /**
   * The hero reached the door of `room`: return true to hold her there (a card
   * to read before the next room shows); `goThroughDoor()` then goes on. False
   * (or no handler) = straight through.
   */
  onDoor?(room: Room): boolean;
  /**
   * The hero went through the door of `room`, and it leads past the last room
   * of ROOMS (no room there yet): the game ends there for now. Return true to
   * hold her at the door (a card to read); `releaseDoor()` then lets her go -
   * she stays in `room`. False (or no handler) = she just stays.
   */
  onEnd?(room: Room): boolean;
  onSign(sign: SignView | null): void;
  onView(view: View): void;
  /**
   * The hero reached her mark in `room` (a 'mark' thing): she starts again from
   * there (GameView saves it).
   */
  onMark?(room: Room): void;
  /**
   * The hot lights scorched the hero in `room` (back to her mark): a change
   * stands in her way.
   */
  onScorched?(room: Room): void;
  /**
   * The hero did something a room guide's step waits for (rooms.ts StepCheck) -
   * once per room.
   */
  onStep?(check: StepCheck): void;
  /**
   * The sound engineer just announced the hero by `name` (room 14), and the
   * curtain rises: GameView shows his announcement big.
   */
  onAnnounce?(name: string): void;
}

const isSolid = (c: string | undefined) => c === '#' || c === '=' || c === '%';

export class Game {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly scene = makeCanvas(VIEW_W, VIEW_H);
  private readonly sctx = ctx2d(this.scene);
  private readonly events: GameEvents;

  private readonly look = LOOK;
  private heroLook: SPR.HeroVariant = SPR.HEROES[0];
  private heroFrames: SPR.HeroFrames = SPR.heroFrames(SPR.HEROES[0]);
  /**
   * How the hero looks now (hero-look.ts), and how she looked when she came
   * into this room (null = unknown).
   */
  private heroNow: HeroPicture = heroPicture(SPR.HEROES[0]);
  private entryLook: HeroPicture | null = null;
  /**
   * Whether the Assistant has worked on a change while the player was in this
   * room (the stylist steps aside).
   */
  private askedHere = false;
  /**
   * A change on its way: the Assistant is working, or a change waits for review
   * (the bouncer waits).
   */
  private changeComing: ChangeComing = null;
  /**
   * The versions bookmarked in the Changes history, newest first (the tour
   * manager waits for one).
   */
  private bookmarks: Bookmark[] = [];
  /**
   * Why the room's doors stay shut, as the page says (null = they do not):
   * room 5's poster, while its window is open.
   */
  private doorShut: Text | null = null;
  /**
   * Whether the game runs in Edit-mode (null = unknown): a door with `needs:
   * 'edit-mode'` opens only then (room 4).
   */
  private editMode: boolean | null = null;
  /**
   * The stage door's keypad has tonight's code (room 13): setKeypadOpen.
   */
  private keypadOpen = false;
  /**
   * The hero's name, as the Assistant's instructions hold it (null = none yet):
   * the sound engineer announces it.
   */
  private heroName: string | null = null;
  /**
   * Whether the sound engineer has announced the hero (room 14): the stage
   * curtain is up.
   */
  private announcedNow = false;
  /**
   * The lift the hero stands on (it carries her), and how long her "too fast!"
   * stays up after one threw her off.
   */
  private heroLift: Placed | null = null;
  private shakenT = 0;
  /**
   * Whether the hero reached her mark in this room (a 'mark' thing): she starts
   * again from there.
   */
  private markReached = false;
  /**
   * The finale (a room with `show: true`): its confetti and fireworks, whether
   * the show is on (the hero on her mark), the last beat seen, and the
   * language its screen speaks (setLang).
   */
  private showFx: ShowFx | null = null;
  private showOn = false;
  private showBeatSeen = -1;
  private lang: Lang = 'en';
  /**
   * What the hero says for a moment (her mark, a scorch): the words, where, and
   * for how long still.
   */
  private saying: { sign: Placed; t: number } | null = null;
  /**
   * Caught by the crowd (room 11): she waits there until a key is pressed, then
   * the worms pass her back.
   */
  private crowdHeld = false;
  private crowdLetGo = false;
  private crowdT = 0;
  /**
   * What the hero did in this room, for the room guide's steps (each reported
   * once).
   */
  private stepsSeen = new Set<StepCheck>();
  private sprites = new Map<string, HTMLCanvasElement>();
  private backdrop: HTMLCanvasElement | null = null;
  private terrain: HTMLCanvasElement | null = null;
  private cloudShapes: HTMLCanvasElement[] = [];
  private clouds: { x: number; y: number; speed: number; shape: number }[] = [];

  private roomIndex = 0;
  private room: Room = ROOMS[0];
  /**
   * The room's terrain, 20 tiles a row.
   */
  private tiles: string[] = terrainRows(ROOMS[0]);
  private solids: Rect[] = [];
  private things: Placed[] = [];
  private nearSign: Placed | null = null;

  private hero = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    w: SPR.HERO_BOX.w,
    h: SPR.HERO_BOX.h,
    onGround: false,
    facing: 1,
    coyote: 0,
    buffer: 0,
    squashX: 1,
    squashY: 1,
    walkT: 0,
    dustT: 0,
    spawnX: 0,
    spawnY: 0,
  };
  /**
   * Where the hero last stood on firm ground in this room (not on a lift, nor
   * at a door, nor in a spotlight's heat), null = not yet.
   */
  private stood: HeroSpot | null = null;
  private keys = new Set<string>();
  private particles: Particle[] = [];
  /**
   * How long the hero has stood still on a mushroom (0 = not on one); past
   * MUSIC_DELAY they play.
   */
  private musicT = 0;
  private noteT = 0;
  private noteCount = 0;
  private notes: Note[] = [];
  private sparks: Spark[] = [];
  /**
   * The time since the disco pose started (Infinity = not dancing).
   */
  private discoT = Infinity;
  private starT = 0;
  /**
   * Time to the next music note drifting out of a concert entrance.
   */
  private concertNoteT = 0;
  /**
   * The music beat last seen (a new one makes the mushroom she plays on bounce
   * and spark).
   */
  private lastBeat = -1;

  private time = 0;
  private acc = 0;
  private last = 0;
  private raf = 0;
  /**
   * The black-out between rooms: 0 = clear, 1 = covered.
   */
  private fade = 1;
  private nextRoom = -1;
  private nextCause: RoomCause = 'jump';
  /**
   * The hero is held at the door (GameEvents.onDoor) until goThroughDoor() -
   * or, past the last room (GameEvents.onEnd), until releaseDoor().
   */
  private doorHeld = false;
  /**
   * The hero went through a door that leads past the last room: the room's
   * doors lead nowhere until she has stepped away from them.
   */
  private endHere = false;
  /**
   * False while a screen covers the game (the title): the keys do not move the
   * hero.
   */
  private controls = true;
  private view: View = { left: 0, top: 0, scale: 1 };
  private device = { offX: 0, offY: 0, scale: 1 };

  constructor(canvas: HTMLCanvasElement, events: GameEvents) {
    this.canvas = canvas;
    this.ctx = ctx2d(canvas);
    this.events = events;
    this.setHero(SPR.HERO_ID);
    this.buildScenery();
  }

  // --- Public controls -------------------------------------------------------

  /**
   * `atMark`: the hero reached her mark in that room before (GameView saved
   * it) - she starts from there. `spot`: where she last stood in that room
   * (GameView saved it) - she appears there instead, if it still holds her (no
   * wall there now, firm ground under her feet, not at a door); a fall still
   * takes her back to the start, or her mark.
   */
  start(roomIndex = 0, atMark = false, spot: HeroSpot | null = null) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.resize();
    this.enterRoom(roomIndex, 'start', atMark, spot);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }

  /**
   * Dress the hero as one of the HEROES (by its id).
   */
  private setHero(id: string) {
    const hero = SPR.HEROES.find((h) => h.id === id);
    if (!hero) return;
    this.heroLook = hero;
    this.heroFrames = SPR.heroFrames(hero);
    this.heroNow = heroPicture(hero, this.look.palette);
  }

  /**
   * How the hero looks now (what the page saves as her look when she comes into
   * a room).
   */
  currentLook(): HeroPicture {
    return this.heroNow;
  }

  /**
   * How the hero looked when she came into the room she is in (GameView.svelte
   * saves it): the backstage bouncer's poster shows it, and he lets her in only
   * when she still looks like that. Null = unknown: he lets her in.
   */
  setEntryLook(picture: HeroPicture | null) {
    this.entryLook = picture;
    // The dress check at the stage door (room 12) opens for a new look, and
    // shuts for the old one: it may answer differently now.
    this.setNearSign(null);
  }

  /**
   * Whether the Assistant has worked on a change while the player was in this
   * room (GameView.svelte keeps it with the progress): the backstage stylist
   * steps aside, the time a change takes.
   */
  setAskedHere(asked: boolean) {
    if (asked === this.askedHere) return;
    this.askedHere = asked;
    for (const t of this.things) if (t.kind === 'stylist') t.asideT = asked ? 0 : undefined;
    this.setNearSign(null);
  }

  /**
   * A change on its way - the Assistant is working ('working'), or a change
   * waits to be reviewed ('review': "Discard changes" is there to press) -
   * GameView.svelte follows the core: the backstage bouncer lets nobody in
   * then, so only "Discard changes" (or applying it, then taking it back) gets
   * the hero past him.
   */
  setChangeComing(coming: ChangeComing) {
    if (coming === this.changeComing) return;
    this.changeComing = coming;
    this.updateAnnounce();
    this.setNearSign(null);
  }

  /**
   * Whether the stage door's keypad (room 13) has tonight's code typed in
   * (GameView.svelte checks it: door-code.ts): its light turns green.
   */
  setKeypadOpen(open: boolean) {
    if (open === this.keypadOpen) return;
    this.keypadOpen = open;
    // The keypad may answer differently now.
    this.setNearSign(null);
  }

  /**
   * A door shut by the page (room 5's poster, while its window is open; room
   * 12's stage door, until its keypad has tonight's code), or open again
   * (null). A padlock shows on them, and the hero reads why at the door.
   */
  setDoorShut(why: Text | null) {
    if (why === this.doorShut) return;
    this.doorShut = why;
    this.setNearSign(null);
  }

  /**
   * Whether the game runs in Edit-mode (GameView.svelte asks the app's main
   * process; switching the mode reloads the page): room 4's door opens only
   * then.
   */
  setEditMode(on: boolean | null) {
    if (on === this.editMode) return;
    this.editMode = on;
    this.setNearSign(null);
  }

  /**
   * A door locked: shut by the page (setDoorShut), or until the game runs in
   * Edit-mode (room 4).
   */
  private doorLocked(door: Placed): boolean {
    return !!this.doorShut || (door.needs === 'edit-mode' && this.editMode !== true);
  }

  /**
   * The language the game's own words are in (the finale's LED screen shows
   * its text in it).
   */
  setLang(lang: Lang) {
    this.lang = lang;
  }

  /**
   * The hero's name, as the Assistant's instructions hold it now
   * (GameView.svelte reads it: /api/hero-name; null = none yet): the sound
   * engineer announces her by it, and the stage curtain rises (room 14).
   */
  setHeroName(name: string | null) {
    if (name === this.heroName) return;
    this.heroName = name;
    this.updateAnnounce();
    this.setNearSign(null);
  }

  /**
   * The sound engineer announces the hero once she has a name, and no change is
   * still on its way (the Assistant working, or a change waiting to be
   * reviewed: Apply keeps it - Discard would forget the name).
   */
  private announced(): boolean {
    return !!this.heroName && !this.changeComing;
  }

  /**
   * The announcement starts (or is taken back): the stage curtain rises (or
   * comes down), with sparks.
   */
  private updateAnnounce() {
    const now = this.announced();
    if (now === this.announcedNow) return;
    this.announcedNow = now;
    const curtain = this.things.find((t) => t.kind === 'curtain');
    if (!curtain?.curtainBox) return;
    curtain.asideT = now ? 0 : undefined;
    if (!now || !this.heroName) return;
    const box = curtain.curtainBox;
    this.spark(box.x + box.w / 2, box.y + 16, 18, 70);
    const engineer = this.things.find((t) => t.kind === 'soundengineer');
    if (engineer) this.spark(engineer.cx, engineer.bottom - 34, 10, 50);
    this.events.onAnnounce?.(this.heroName);
  }

  /**
   * The versions the player bookmarked in the Changes history, newest first
   * (GameView.svelte follows the core): the tour manager steps aside once there
   * is one, and its name goes on the photo wall.
   */
  setBookmarks(bookmarks: readonly Bookmark[]) {
    const had = this.bookmarks.length > 0;
    this.bookmarks = [...bookmarks];
    const has = this.bookmarks.length > 0;
    if (has !== had) {
      for (const t of this.things) {
        if (t.kind === 'manager') t.asideT = has ? 0 : undefined;
        // A photo is pinned: a burst of sparks on its slot.
        if (t.kind === 'photowall' && has) this.spark(t.cx + 16, t.bottom - 10, 12, 50);
      }
    }
    this.setNearSign(null);
  }

  /**
   * The newest bookmark's name (the base row's, "First installed version", in
   * the player's language when it has none).
   */
  private bookmarkLabel(): Text {
    const row = this.bookmarks[0]?.row;
    return row ? { en: row, fr: row, de: row, es: row, ja: row } : FIRST_INSTALLED_VERSION;
  }

  /**
   * How far the stylist has stepped aside (0 = in the way), in game pixels.
   */
  private asideBy(thing: Placed): number {
    if (thing.asideT === undefined) return 0;
    const k = Math.min(1, thing.asideT / ASIDE.time);
    return Math.round(ASIDE.by * (1 - (1 - k) * (1 - k)));
  }

  /**
   * Whether the bouncer lets the hero in: no change on its way, and she looks
   * like on his poster (or nobody knows how she looked).
   */
  private letsIn(): boolean {
    return !this.changeComing && this.looksAsOnPoster();
  }

  private looksAsOnPoster(): boolean {
    return !this.entryLook || sameLook(this.entryLook, this.heroNow);
  }

  /**
   * The hero looks different from when she came into this room (the tour
   * manager at the stage door, room 12).
   */
  private newLook(): boolean {
    return !!this.entryLook && !sameLook(this.entryLook, this.heroNow);
  }

  /**
   * Her new look has a new green - the hair of the costume designer's drawing
   * (sprites.ts STAGE_DRAWING: green hair, a long pink dress - pink like the
   * guitar girl's own, so the hair tells it): the designer recognizes her
   * design. Only what she says depends on it.
   */
  private wearsTheDrawing(): boolean {
    if (!this.entryLook || !this.newLook()) return false;
    const before = new Set(this.entryLook.colors);
    return this.heroNow.colors.some((hex) => {
      if (before.has(hex)) return false;
      const [r, g, b] = hexToRgb(hex);
      return g > r + 40 && g > b + 40;
    });
  }

  /**
   * What the hero cannot walk through: the solid tiles + things, the stylist
   * until she has given a new look, and a bouncer who does not let her in.
   */
  private blocking(): Rect[] {
    const people: Rect[] = [];
    for (const t of this.things) {
      if (t.stylistBox && !this.askedHere) people.push(t.stylistBox);
      if (t.bouncerBox && !this.letsIn()) people.push(t.bouncerBox);
      if (t.managerBox && !this.bookmarks.length) people.push(t.managerBox);
      if (t.turnstileBox && !this.newLook()) people.push(t.turnstileBox);
      if (t.curtainBox && !this.announcedNow) people.push(t.curtainBox);
    }
    return people.length ? [...this.solids, ...people] : this.solids;
  }

  /**
   * The stone guardian, or a person in the hero's way (the stylist, the
   * bouncer, the tour manager), the dress check, or the stage curtain while it
   * is down.
   */
  private isBlocker(r: Rect): boolean {
    return this.things.some(
      (t) =>
        t.guardianSolid === r ||
        t.stylistBox === r ||
        t.bouncerBox === r ||
        t.managerBox === r ||
        t.turnstileBox === r ||
        t.curtainBox === r,
    );
  }

  /**
   * Jump straight to a room (with the usual black-out).
   */
  goToRoom(index: number) {
    if (index === this.roomIndex && this.nextRoom < 0) {
      this.respawn();
      return;
    }
    this.doorHeld = false;
    this.nextRoom = index;
    this.nextCause = 'jump';
  }

  /**
   * Go through the door the hero is held at (GameEvents.onDoor): the next room,
   * with the usual black-out (past the last room: GameEvents.onEnd).
   */
  goThroughDoor() {
    if (!this.doorHeld) return;
    this.doorHeld = false;
    this.leave();
  }

  /**
   * Let the hero go after GameEvents.onEnd held her at the door: she stays in
   * the room, free to walk (the door leads nowhere until she has stepped away
   * from it).
   */
  releaseDoor() {
    this.doorHeld = false;
  }

  /**
   * Through the room's door: on to the room it leads to (`doorTo`), with the
   * usual black-out - or, when that is past the last room of ROOMS, nowhere:
   * the game ends there for now (GameEvents.onEnd).
   */
  private leave() {
    const to = this.room.doorTo;
    if (to !== undefined && ROOMS[to]) {
      this.nextRoom = to;
      this.nextCause = 'door';
      return;
    }
    this.endHere = true;
    if (this.events.onEnd?.(this.room)) this.doorHeld = true;
  }

  /**
   * Let the keys move the hero, or not (while a screen covers the game).
   */
  setControls(on: boolean) {
    this.controls = on;
    if (!on) this.keys.clear();
  }

  /**
   * Fit the picture to the canvas's current size: the biggest whole-number
   * scale that fits, centered.
   */
  resize() {
    const dpr = window.devicePixelRatio || 1;
    const cssW = this.canvas.clientWidth;
    const cssH = this.canvas.clientHeight;
    this.canvas.width = Math.max(1, Math.round(cssW * dpr));
    this.canvas.height = Math.max(1, Math.round(cssH * dpr));
    this.ctx.imageSmoothingEnabled = false;
    const scale = Math.max(
      1,
      Math.floor(Math.min(this.canvas.width / VIEW_W, this.canvas.height / VIEW_H)),
    );
    const offX = Math.floor((this.canvas.width - VIEW_W * scale) / 2);
    const offY = Math.floor((this.canvas.height - VIEW_H * scale) / 2);
    this.device = { offX, offY, scale };
    this.view = { left: offX / dpr, top: offY / dpr, scale: scale / dpr };
    this.events.onView(this.view);
  }

  // --- Scenery + room setup --------------------------------------------------

  private buildScenery() {
    this.backdrop = buildBackdrop(this.look);
    this.cloudShapes = [11, 23, 37].map((seed) => buildCloud(this.look, seed));
    if (!this.clouds.length) {
      const rand = seeded(3);
      this.clouds = [0, 1, 2, 3].map((n) => ({
        x: n * 92 + rand() * 30,
        y: 8 + rand() * 50,
        speed: 1.5 + rand() * 2.5,
        shape: n % 3,
      }));
    }
  }

  private sprite(name: string, grid: SPR.Grid, flip = false): HTMLCanvasElement {
    const key = `${name}:${flip ? 1 : 0}`;
    let canvas = this.sprites.get(key);
    if (!canvas) {
      canvas = gridToCanvas(grid, this.look.palette, flip);
      this.sprites.set(key, canvas);
    }
    return canvas;
  }

  private built(name: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
    let canvas = this.sprites.get(name);
    if (!canvas) {
      canvas = make();
      this.sprites.set(name, canvas);
    }
    return canvas;
  }

  private tileAt(col: number, row: number): string {
    // Outside the room counts as solid ground, so the edges get no outline and
    // nothing falls out sideways.
    if (col < 0 || col >= COLS || row >= ROWS) return '#';
    if (row < 0) return '.';
    return this.tiles[row]?.[col] ?? '.';
  }

  /**
   * Where the hero last stood on firm ground in this room (null = not yet):
   * the page saves it.
   */
  heroSpot(): HeroSpot | null {
    return this.stood;
  }

  private enterRoom(index: number, cause: RoomCause, atMark = false, spot: HeroSpot | null = null) {
    const from = cause === 'start' ? null : this.room;
    this.doorHeld = false;
    this.endHere = false;
    this.roomIndex = (index + ROOMS.length) % ROOMS.length;
    this.room = ROOMS[this.roomIndex];
    this.tiles = terrainRows(this.room);
    this.solids = [];
    this.things = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (isSolid(this.tileAt(col, row))) {
          this.solids.push({ x: col * TILE, y: row * TILE, w: TILE, h: TILE });
        }
      }
    }
    this.setSpawn(this.room.start);
    for (const t of this.room.things) {
      const cx = t.x * TILE + TILE / 2;
      const bottom = (t.y + 1) * TILE;
      const thing: Placed = {
        kind: t.is,
        cx,
        bottom,
        seed: t.y * 31 + t.x * 7,
        text: t.text,
        look: t.look,
        needs: t.needs,
      };
      if (t.is === 'guardian') {
        thing.guardianSolid = { x: cx - 8, y: bottom - 31, w: 16, h: 31 };
        this.solids.push(thing.guardianSolid);
      }
      // The clock hangs centered between its two columns; so do the finale's
      // screen, disco ball and drum kit.
      if (['clock', 'screen', 'discoball', 'drummer'].includes(t.is)) thing.cx = (t.x + 1) * TILE;
      if (t.is === 'audience') thing.toX = (t.to ?? t.x) * TILE + TILE / 2;
      // A solid thing: the hero stands on its tile, and cannot walk through it.
      if (t.solid) this.solids.push({ x: t.x * TILE, y: t.y * TILE, w: TILE, h: TILE });
      if (t.is === 'bouncer') thing.bouncerBox = { x: cx - 8, y: bottom - 31, w: 16, h: 31 };
      if (t.is === 'lift') {
        // Two tiles wide: its middle is between them.
        thing.cx = (t.x + 1) * TILE;
        const topRow = Math.min(t.top ?? t.y, t.y);
        let row = topRow;
        while (row >= 0 && !isSolid(this.tileAt(t.x, row))) row--;
        thing.lift = {
          left: t.x * TILE,
          w: TILE * 2,
          bottomY: bottom,
          topY: (topRow + 1) * TILE,
          y: bottom,
          dir: -1,
          wait: LIFT_WAIT,
          moving: !!t.moving,
          speed: Math.max(0, t.speed ?? 0),
          chainTop: (row + 1) * TILE,
        };
      }
      if (t.is === 'stylist') {
        thing.stylistBox = { x: cx - 8, y: bottom - 31, w: 16, h: 31 };
        // Already aside when the Assistant worked here before (GameView may say
        // otherwise right after).
        if (this.askedHere) thing.asideT = ASIDE.time;
      }
      if (t.is === 'manager') {
        thing.managerBox = { x: cx - 8, y: bottom - 31, w: 16, h: 31 };
        // Already aside when a version is bookmarked.
        if (this.bookmarks.length) thing.asideT = ASIDE.time;
      }
      if (t.is === 'robot') {
        const ends = [t.x * TILE, (t.to ?? t.x) * TILE];
        thing.robot = {
          x: t.x * TILE,
          min: Math.min(...ends),
          max: Math.max(...ends),
          dir: 1,
          speed: t.speed ?? 40,
        };
      }
      if (t.is === 'turnstile') {
        thing.turnstileBox = { x: cx - 8, y: bottom - 31, w: 16, h: 31 };
      }
      if (t.is === 'bridge') {
        thing.planks = bridgePlanks(t);
        this.solids.push(...bridgeFloor(t));
      }
      if (t.is === 'mixingdesk') thing.cx = (t.x + 1) * TILE;
      if (t.is === 'curtain') {
        // Two tiles wide, from the ceiling above (the first solid tile up) down
        // to the bottom of its tile; up already when the sound engineer has
        // announced the hero (GameView may say otherwise right after).
        thing.cx = (t.x + 1) * TILE;
        let row = t.y;
        while (row >= 0 && !isSolid(this.tileAt(t.x, row))) row--;
        const top = (row + 1) * TILE;
        thing.curtainBox = { x: t.x * TILE, y: top, w: TILE * 2, h: bottom - top };
        if (this.announced()) thing.asideT = CURTAIN_RISE.time;
      }
      if (t.is === 'speakers') {
        // Two tiles wide, from the ceiling above (the first solid tile up) down
        // to the bottom of its tile.
        thing.cx = (t.x + 1) * TILE;
        let row = t.y;
        while (row >= 0 && !isSolid(this.tileAt(t.x, row))) row--;
        const top = (row + 1) * TILE;
        thing.speakersBox = { x: t.x * TILE, y: top, w: TILE * 2, h: bottom - top };
        this.solids.push(thing.speakersBox);
      }
      if (t.is === 'spotlight') {
        // Two tiles wide, hanging from the top of its tile: hot from there down
        // to LIGHTS_HEAT below its tile.
        thing.cx = (t.x + 1) * TILE;
        if (LIGHTS_HEAT > 0) {
          thing.hot = { x: t.x * TILE, y: t.y * TILE, w: TILE * 2, h: TILE + LIGHTS_HEAT };
        }
      }
      this.things.push(thing);
    }
    // The sound engineer has announced her already (a name, no change on its
    // way): the curtain is up.
    this.announcedNow = this.announced();
    // Back on her mark (the page's reload after a change, or a relaunch): she
    // starts from there.
    const mark = this.room.things.find((t) => t.is === 'mark');
    this.markReached = atMark && !!mark;
    if (mark && this.markReached) this.setSpawn(mark);
    this.saying = null;
    this.crowdHeld = false;
    this.crowdLetGo = false;
    this.showFx = this.room.show
      ? new ShowFx([...this.look.stageLights, this.look.palette.i, this.look.palette.v])
      : null;
    this.showOn = false;
    this.stepsSeen.clear();
    this.terrain = this.buildTerrain();
    this.heroLift = null;
    this.shakenT = 0;
    this.respawn();
    this.stood = null;
    if (spot && this.spotHolds(spot)) {
      this.hero.x = spot.x;
      this.hero.y = spot.y;
      this.hero.facing = spot.facing;
      this.stood = { ...spot };
    }
    this.resetAmbient();
    this.setNearSign(null);
    this.events.onRoom(this.roomIndex, this.room, cause, from);
    // Back on her mark (room 10): her mark is reached, and the room guide
    // learns whether her jumps are safe now.
    if (this.markReached) {
      this.stepDone('mark');
      if (this.hopsUnderTheHeat()) this.stepDone('safe');
    }
  }

  /**
   * Whether the hero's highest jump from her mark keeps her head out of every
   * spotlight's heat (room 10): the world's rules no longer float her into the
   * lights - "Restore" took the change back, or another change did.
   */
  private hopsUnderTheHeat(): boolean {
    const mark = this.things.find((t) => t.kind === 'mark');
    if (!mark) return false;
    const head = mark.bottom - this.hero.h - jumpRise();
    return this.things.every((t) => !t.hot || head > t.hot.y + t.hot.h);
  }

  /**
   * Where the hero appears (and comes back to after a fall): standing in the
   * tile (x, y).
   */
  private setSpawn(tile: { x: number; y: number }) {
    this.hero.spawnX = tile.x * TILE + TILE / 2 - this.hero.w / 2;
    this.hero.spawnY = (tile.y + 1) * TILE - this.hero.h;
  }

  /**
   * Whether the hero can stand at `spot` in this room as it is now: inside the
   * view, in no wall, on firm ground, out of every spotlight's heat, away from
   * the doors. The game is malleable: a change may have moved all of that
   * since the spot was saved.
   */
  private spotHolds(spot: HeroSpot): boolean {
    const h = this.hero;
    const box = { x: spot.x, y: spot.y, w: h.w, h: h.h };
    if (![box.x, box.y].every(Number.isFinite)) return false;
    if (box.x < 0 || box.x > VIEW_W - h.w || box.y < 0 || box.y + h.h > VIEW_H) return false;
    const hits = (r: Rect) =>
      box.x < r.x + r.w && box.x + box.w > r.x && box.y < r.y + r.h && box.y + box.h > r.y;
    const solids = this.blocking();
    if (solids.some(hits)) return false;
    const feet = box.y + box.h;
    const ground = solids.some(
      (r) => Math.abs(r.y - feet) < 0.5 && box.x < r.x + r.w && box.x + box.w > r.x,
    );
    if (!ground) return false;
    if (this.things.some((t) => t.hot && hits(t.hot))) return false;
    return !this.byADoor(box.x + h.w / 2, feet);
  }

  /**
   * Whether feet at (hx, feet) stand by a door - a saved spot there would walk
   * her through it again.
   */
  private byADoor(hx: number, feet: number): boolean {
    return this.things.some(
      (t) =>
        t.kind === 'door' &&
        Math.abs(hx - t.cx) < TILE &&
        feet > t.bottom - 22 &&
        feet <= t.bottom + 1,
    );
  }

  private respawn() {
    const h = this.hero;
    h.x = h.spawnX;
    h.y = h.spawnY;
    h.vx = 0;
    h.vy = 0;
    h.facing = 1;
    h.onGround = false;
  }

  /**
   * The room's terrain, drawn once: background walls, then ground and stone
   * with a dark edge against the air.
   */
  private buildTerrain(): HTMLCanvasElement {
    const canvas = makeCanvas(VIEW_W, VIEW_H);
    const ctx = ctx2d(canvas);
    const outline = this.look.palette.k;
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const c = this.tileAt(col, row);
        const x = col * TILE;
        const y = row * TILE;
        if (c === ':' && this.room.graffiti) {
          drawGraffitiWall(
            ctx,
            x,
            y,
            this.look,
            this.tileAt(col, row - 1) === '=',
            isSolid(this.tileAt(col - 1, row)),
          );
          continue;
        }
        if (c === ':' && this.room.wings) {
          drawWingsDrape(
            ctx,
            x,
            y,
            this.look,
            this.tileAt(col, row - 1) === '=',
            isSolid(this.tileAt(col - 1, row)),
          );
          continue;
        }
        if (c === ':' && this.room.workshop) {
          drawWallpaper(
            ctx,
            x,
            y,
            this.look,
            this.tileAt(col, row - 1) === '=',
            isSolid(this.tileAt(col - 1, row)),
          );
          continue;
        }
        if (c === ':') {
          drawBackWall(
            ctx,
            x,
            y,
            this.look,
            this.tileAt(col, row - 1) === '=',
            isSolid(this.tileAt(col - 1, row)),
            this.room.wall ? this.look.walls[this.room.wall].wall : undefined,
          );
          continue;
        }
        if (!isSolid(c)) continue;
        // A road case (room 14): its own drawing, its own edges - and a band
        // of colored tape, a different color from case to case.
        if (c === '%') {
          ctx.drawImage(this.sprite('road-case', SPR.TILE_CASE), x, y);
          const p = this.look.palette;
          const tape = [p.r, p.c, p.m, p.f, p.p, p.v];
          ctx.fillStyle = tape[(col * 3 + row * 5) % tape.length];
          ctx.fillRect(x + 2, y + 10, 12, 2);
          continue;
        }
        const openTop = !isSolid(this.tileAt(col, row - 1));
        const grassy = openTop;
        // The finale's stage: its boards on top, its dark front below.
        if (this.room.show) {
          drawStageTile(ctx, x, y, this.look, !isSolid(this.tileAt(col, row - 1)));
          continue;
        }
        // A costume workshop's '=' is wood; so are the stage wings' boards.
        const wood = c === '=' && !!(this.room.workshop || this.room.wings);
        const grid = wood
          ? SPR.TILE_WOOD
          : c === '='
            ? SPR.TILE_STONE
            : grassy
              ? SPR.TILE_GRASS
              : SPR.TILE_DIRT;
        const name = wood ? 'wood' : c === '=' ? 'stone' : grassy ? 'grass' : 'dirt';
        // Mirror every other dirt tile so the ground does not look stamped.
        const flip = (col * 7 + row * 3) % 2 === 1;
        const paint = this.room.wall;
        if (c === '=' && !wood && paint) {
          // Painted stone: the same stones, in the room's paint.
          const [s, S, x2] = this.look.walls[paint].stone;
          const palette = { ...this.look.palette, s, S, x: x2 };
          ctx.drawImage(
            this.built(`stone:${paint}`, () => gridToCanvas(SPR.TILE_STONE, palette)),
            x,
            y,
          );
        } else {
          ctx.drawImage(this.sprite(name, grid, flip), x, y);
        }
        ctx.fillStyle = outline;
        const from = c === '#' && grassy ? 2 : 0;
        if (!isSolid(this.tileAt(col - 1, row))) ctx.fillRect(x, y + from, 1, TILE - from);
        if (!isSolid(this.tileAt(col + 1, row)))
          ctx.fillRect(x + TILE - 1, y + from, 1, TILE - from);
        if (!isSolid(this.tileAt(col, row + 1))) ctx.fillRect(x, y + TILE - 1, TILE, 1);
        if ((c === '=' || !grassy) && openTop) ctx.fillRect(x, y, TILE, 1);
      }
    }
    if (this.room.graffiti) this.paintGraffiti(ctx);
    if (this.room.wings) this.paintStageLights(ctx);
    return canvas;
  }

  /**
   * The stage wings' lights (a room with `wings: true`): colored beams shining
   * down from small lamps under the ceiling, spread across the room - on the
   * drapes only (the ':' tiles), never over the boards or the road cases.
   */
  private paintStageLights(ctx: CanvasRenderingContext2D) {
    const colors = this.look.stageLights;
    const spots = [36, 100, 168, 232];
    colors.slice(0, spots.length).forEach((color, i) => {
      const cx = spots[i];
      const col = Math.floor(cx / TILE);
      let row = 0;
      while (row < ROWS && this.tileAt(col, row) !== ':') row++;
      if (row >= ROWS) return;
      const lampY = row * TILE;
      // The lamp: a small dark can, its colored lens below.
      ctx.globalAlpha = 1;
      ctx.fillStyle = this.look.palette.k;
      ctx.fillRect(cx - 3, lampY, 6, 4);
      ctx.fillStyle = color;
      ctx.fillRect(cx - 2, lampY + 4, 4, 1);
      // The beam: light added to the drapes (it brightens them, keeping its
      // color), wider as it falls, in whole pixels.
      // A brighter core runs down its middle.
      ctx.globalCompositeOperation = 'lighter';
      for (let y = lampY + 5; y < VIEW_H; y++) {
        const half = 2 + Math.floor((y - lampY) * 0.16);
        ctx.globalAlpha = 0.28;
        this.fillOnDrapes(ctx, cx - half, y, half * 2);
        const core = Math.max(1, Math.floor(half / 2));
        ctx.globalAlpha = 0.18;
        this.fillOnDrapes(ctx, cx - core, y, core * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    });
    ctx.globalAlpha = 1;
  }

  /**
   * Fill one row of pixels from x, w wide - only where it crosses the room's
   * background (':' tiles).
   */
  private fillOnDrapes(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
    const row = Math.floor(y / TILE);
    for (let col = Math.floor(x / TILE); col <= Math.floor((x + w - 1) / TILE); col++) {
      if (this.tileAt(col, row) !== ':') continue;
      const from = Math.max(x, col * TILE);
      const to = Math.min(x + w, (col + 1) * TILE);
      if (to > from) ctx.fillRect(from, y, to - from, 1);
    }
  }

  /**
   * A graffiti room's wall: tags painted over its bricks - hearts, stars,
   * lightning, our worm - in the same places every time (from the room's
   * layout), on the wall only, never over stone.
   */
  private paintGraffiti(ctx: CanvasRenderingContext2D) {
    const tags = [SPR.TAG_HEART, SPR.TAG_STAR, SPR.TAG_BOLT, SPR.TAG_WORM];
    let n = 0;
    // Not in the wall's lowest row: they would spill over the floor and over
    // what stands on it.
    for (let row = 1; row < ROWS - 3; row++) {
      for (let col = 0; col < COLS; col++) {
        if (this.tileAt(col, row) !== ':' || (col * 7 + row * 5) % 6 !== 0) continue;
        const kind = n % tags.length;
        const big = (col + row) % 3 === 0;
        const tag = this.sprite(`tag:${kind}`, tags[kind]);
        const size = big ? 16 : 8;
        ctx.globalAlpha = 0.85;
        ctx.drawImage(tag, col * TILE + ((n * 5) % 8), row * TILE + ((n * 3) % 8), size, size);
        n++;
      }
    }
    ctx.globalAlpha = 1;
  }

  // --- Input -----------------------------------------------------------------

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.controls || !GAME_KEYS.has(e.code) || this.ignoreKey(e)) return;
    e.preventDefault();
    // A focused button would also react to Space: the game owns these keys.
    const active = document.activeElement;
    if (active instanceof HTMLButtonElement) active.blur();
    if (this.crowdHeld) this.crowdLetGo = this.crowdT >= CROWD_HOLD;
    else if (KEYS_JUMP.includes(e.code) && !e.repeat) this.hero.buffer = JUMP_BUFFER;
    this.keys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (!GAME_KEYS.has(e.code)) return;
    this.keys.delete(e.code);
    if (this.ignoreKey(e)) return;
    e.preventDefault();
    // Letting go of jump early makes a shorter jump.
    if (KEYS_JUMP.includes(e.code) && this.hero.vy < 0) this.hero.vy *= JUMP_CUT;
  };

  private onBlur = () => this.keys.clear();

  /**
   * Typing in a field or using a dialog (the Settings) never moves the hero.
   */
  private ignoreKey(e: KeyboardEvent): boolean {
    if (e.ctrlKey || e.metaKey || e.altKey) return true;
    const target = e.target as HTMLElement | null;
    if (!target || !(target instanceof HTMLElement)) return false;
    if (target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]'))
      return true;
    return false;
  }

  private held(codes: string[]) {
    return codes.some((code) => this.keys.has(code));
  }

  // --- The loop --------------------------------------------------------------

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    // A long pause (hidden window) does not fast-forward the world.
    this.acc += Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    while (this.acc >= STEP) {
      this.update(STEP);
      this.acc -= STEP;
    }
    this.draw();
  };

  private update(dt: number) {
    this.time += dt;

    // Room change: black out, switch, clear again.
    if (this.nextRoom >= 0) {
      this.fade = Math.min(1, this.fade + dt * 3.2);
      if (this.fade >= 1) {
        const next = this.nextRoom;
        this.nextRoom = -1;
        this.enterRoom(next, this.nextCause);
      }
    } else if (this.fade > 0) {
      this.fade = Math.max(0, this.fade - dt * 2.4);
    }

    this.updateLifts(dt);
    this.updateHero(dt);
    this.updateStage(dt);
    this.updateCrowd(dt);
    this.updateRobots(dt);
    this.updateConcert(dt);
    this.updateShow(dt);
    this.updateMusic(dt);
    this.updateParticles(dt);
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > VIEW_W + 8) cloud.x = -60;
    }

    // Signs and doors.
    const h = this.hero;
    const hx = h.x + h.w / 2;
    const feet = h.y + h.h;
    let near: Placed | null = null;
    let atADoor = false;
    for (const t of this.things) {
      if (t.kind === 'sign' && Math.abs(hx - t.cx) < 18 && Math.abs(feet - t.bottom) < 20) near = t;
      // A lift: jammed, or too fast to ride (it just threw her off).
      if (t.kind === 'lift' && t.lift) {
        if (this.shakenT > 0) {
          t.text = LIFT_TOO_FAST;
          near = t;
        } else if (!t.lift.moving && Math.abs(hx - t.cx) < 24 && Math.abs(feet - t.lift.y) < 8) {
          t.text = LIFT_JAMMED;
          near = t;
        }
      }
      // The stylist stops the hero until she has given her a new look - then
      // she steps aside.
      if (t.kind === 'stylist') {
        if (t.asideT !== undefined) t.asideT += dt;
        const x = t.cx - this.asideBy(t);
        if (Math.abs(hx - x) < 30 && Math.abs(feet - t.bottom) < 34) {
          t.text = !this.askedHere
            ? STYLIST_WAIT
            : !this.looksAsOnPoster()
              ? STYLIST_KEPT
              : this.changeComing === 'working'
                ? STYLIST_JOKE_WORKING
                : this.changeComing === 'review'
                  ? STYLIST_JOKE_REVIEW
                  : STYLIST_SAID_NO;
          near = t;
        }
      }
      // The tour manager waits for a save point on the photo wall, then steps
      // aside.
      if (t.kind === 'manager') {
        if (t.asideT !== undefined) t.asideT += dt;
        const x = t.cx - this.asideBy(t);
        if (Math.abs(hx - x) < 30 && Math.abs(feet - t.bottom) < 34) {
          t.text = this.bookmarks.length ? managerPinned(this.bookmarkLabel()) : MANAGER_WAIT;
          near = t;
        }
      }
      // The dress check at the stage door (room 12): no street clothes on
      // stage - it opens for a new look.
      // The sleeping guard (room 13) mumbles a hint.
      if (t.kind === 'guard' && Math.abs(hx - t.cx) < 24 && Math.abs(feet - t.bottom) < 34) {
        t.text = GUARD_SNORES;
        near = t;
      }
      // The stage door's keypad (room 13): tonight's code, please.
      if (t.kind === 'keypad' && Math.abs(hx - t.cx) < 30 && Math.abs(feet - t.bottom) < 34) {
        t.text = this.keypadOpen ? KEYPAD_OPEN : KEYPAD_ASKS;
        near = t;
      }
      if (t.kind === 'turnstile' && Math.abs(hx - t.cx) < 30 && Math.abs(feet - t.bottom) < 34) {
        t.text = this.newLook() ? TURNSTILE_GO : TURNSTILE_WAIT;
        near = t;
      }
      // The costume designer shows her drawing of the stage outfit, then says
      // what she thinks of the new look.
      if (t.kind === 'designer' && Math.abs(hx - t.cx) < 30 && Math.abs(feet - t.bottom) < 34) {
        t.text = !this.newLook()
          ? DESIGNER_SHOWS
          : this.wearsTheDrawing()
            ? DESIGNER_MY_DESIGN
            : DESIGNER_NEW_LOOK;
        near = t;
      }
      // The singer (the finale): get on your mark - then the show is on.
      if (t.kind === 'singer' && Math.abs(hx - t.cx) < 30 && Math.abs(feet - t.bottom) < 34) {
        t.text = this.showOn ? singerRocks(this.heroName) : SINGER_WAITS;
        near = t;
      }
      // The sound engineer (room 14): her name, please - then he has it, then
      // he announces her.
      if (
        t.kind === 'soundengineer' &&
        Math.abs(hx - t.cx) < 30 &&
        Math.abs(feet - t.bottom) < 34
      ) {
        t.text = !this.heroName
          ? ENGINEER_ASKS
          : this.announcedNow
            ? engineerAnnounces(this.heroName)
            : engineerWaits(this.heroName);
        near = t;
      }
      // The stage curtain rises once she is announced; while it is down, the
      // hero says why at it.
      if (t.kind === 'curtain' && t.curtainBox) {
        if (t.asideT !== undefined) t.asideT += dt;
        const box = t.curtainBox;
        if (!this.announcedNow && Math.abs(hx - box.x) < 16 && Math.abs(feet - t.bottom) < 4) {
          t.text = CURTAIN_DOWN;
          near = t;
        }
      }
      // The photo wall, from below: its empty slot, or tonight's photo.
      if (
        t.kind === 'photowall' &&
        Math.abs(hx - t.cx) < 26 &&
        feet > t.bottom &&
        feet - t.bottom < 80
      ) {
        t.text = this.bookmarks.length ? photoWallPinned(this.bookmarkLabel()) : PHOTO_WALL_EMPTY;
        near = t;
      }
      // The bouncer tells the hero, as she comes close, whether she looks like
      // on his poster.
      if (t.kind === 'bouncer' && Math.abs(hx - t.cx) < 30 && Math.abs(feet - t.bottom) < 34) {
        t.text = !this.looksAsOnPoster()
          ? BOUNCER_NO
          : this.changeComing === 'working'
            ? BOUNCER_CHANGE_COMING
            : this.changeComing === 'review'
              ? BOUNCER_CHANGE_WAITING
              : BOUNCER_YES;
        near = t;
      }
      if (t.kind !== 'door') continue;
      // Locked (shut by the page: room 5's poster, room 13's keypad - or until
      // the game runs in Edit-mode): the hero reads why.
      if (this.doorLocked(t)) {
        if (Math.abs(hx - t.cx) < 22 && feet > t.bottom - 22 && feet <= t.bottom + 1) {
          // Room 13: the keypad beside the stage door says it all - one bubble
          // from the keypad to the door, not a new one at the door.
          const pad = this.things.find((k) => k.kind === 'keypad');
          if (pad) {
            pad.text = this.keypadOpen ? KEYPAD_OPEN : KEYPAD_ASKS;
            near = pad;
            continue;
          }
          near = { ...t, text: this.doorShut ?? DOOR_EDIT_MODE_ONLY };
          if (this.nearSign?.kind === 'door') near = this.nearSign;
        }
        continue;
      }
      const atDoor = Math.abs(hx - t.cx) < 6 && feet > t.bottom - 22 && feet <= t.bottom + 1;
      if (atDoor) atADoor = true;
      if (atDoor && this.nextRoom < 0 && !this.doorHeld && !this.endHere && this.fade === 0) {
        this.stepDone('door');
        if (this.events.onDoor?.(this.room)) this.doorHeld = true;
        else this.leave();
      }
    }
    // Past the last room, the door leads nowhere again until she has stepped
    // away from it.
    if (!atADoor) this.endHere = false;
    // What she says for a moment (her mark, a scorch) comes first.
    if (this.saying) near = this.saying.sign;
    if (near !== this.nearSign) this.setNearSign(near);
  }

  // --- The stage: her mark, and the hot lights (room 10; rules.ts:
  //     LIGHTS_HEAT)

  private updateStage(dt: number) {
    if (this.saying) {
      this.saying.t -= dt;
      if (this.saying.t <= 0) this.saying = null;
    }
    if (this.nextRoom >= 0 || this.doorHeld) return;
    const h = this.hero;
    const hx = h.x + h.w / 2;
    const feet = h.y + h.h;
    for (const t of this.things) {
      // Her mark: standing on it, or within a tile of it, she starts again from
      // there from now on.
      if (
        t.kind === 'mark' &&
        !this.markReached &&
        h.onGround &&
        Math.abs(feet - t.bottom) < 1 &&
        Math.abs(hx - t.cx) <= TILE * 1.5
      ) {
        this.markReached = true;
        this.setSpawn({ x: Math.floor(t.cx / TILE), y: t.bottom / TILE - 1 });
        this.spark(t.cx, t.bottom - 2, 12, 50);
        this.say(this.room.show ? SHOW_STARTS : MARK_REACHED, hx, feet, 3);
        this.events.onMark?.(this.room);
        this.stepDone('mark');
      }
      // A hot spotlight: her head in its heat, and she is scorched - sparks,
      // smoke, back to her mark.
      if (t.hot && this.overlaps(t.hot)) {
        this.spark(hx, h.y, 14, 70);
        this.puff(hx, h.y, 8);
        this.respawn();
        this.say(SCORCHED, h.x + h.w / 2, h.y + h.h, 3.2);
        this.events.onScorched?.(this.room);
        this.stepDone('scorched');
        return;
      }
    }
  }

  // --- The cleaning robot (room 13): it rolls to and fro across the corridor;
  //     the hero who touches it is sent back to the start (jump over it)

  private updateRobots(dt: number) {
    const h = this.hero;
    for (const t of this.things) {
      const r = t.robot;
      if (!r) continue;
      r.x += r.dir * r.speed * dt;
      if (r.x >= r.max) {
        r.x = r.max;
        r.dir = -1;
      } else if (r.x <= r.min) {
        r.x = r.min;
        r.dir = 1;
      }
      // She touches it: bumped back to the start.
      if (this.nextRoom >= 0 || !this.overlaps({ x: r.x + 2, y: t.bottom - 11, w: 12, h: 11 }))
        continue;
      this.puff(h.x + h.w / 2, h.y + h.h, 8);
      this.respawn();
      this.puff(h.x + h.w / 2, h.y + h.h, 6);
      this.say(ROBOT_BUMP, h.x + h.w / 2, h.y + h.h, 2.2);
    }
  }

  // --- The crowd (room 11): a hero who falls in is caught, and passed back to
  //     the start

  private updateCrowd(dt: number) {
    const h = this.hero;
    if (this.crowdHeld) {
      this.crowdT += dt;
      if (!this.crowdLetGo) return;
      // Any key: the worms pass her back over their heads - gone in a puff
      // here, back in a puff at the start, her words gone.
      this.crowdHeld = false;
      this.crowdLetGo = false;
      this.saying = null;
      this.puff(h.x + h.w / 2, h.y + h.h / 2, 8);
      this.respawn();
      h.buffer = 0;
      this.puff(h.x + h.w / 2, h.y + h.h, 8);
      return;
    }
    if (!h.onGround || this.nextRoom >= 0) return;
    const hx = h.x + h.w / 2;
    const feet = h.y + h.h;
    const crowd = this.things.find(
      (t) =>
        t.kind === 'crowd' && Math.abs(feet - t.bottom) < 1 && Math.abs(hx - t.cx) <= CROWD_REACH,
    );
    if (!crowd) return;
    // Caught: she stays right there - under what she fell through - until the
    // player presses a key.
    this.crowdHeld = true;
    this.crowdLetGo = false;
    this.crowdT = 0;
    h.vx = 0;
    this.spark(hx, feet - 6, 10, 50);
    this.say(FELL_THROUGH, hx, feet, Infinity);
    this.stepDone('fell');
  }

  /**
   * The hero says something for `seconds`, in a bubble over (x, feet).
   */
  private say(text: Text, x: number, feet: number, seconds: number) {
    this.saying = {
      sign: { kind: 'mark', cx: Math.round(x), bottom: Math.round(feet), seed: 0, text },
      t: seconds,
    };
  }

  /**
   * The hero did what a room guide's step waits for: reported once per room.
   */
  private stepDone(check: StepCheck) {
    if (this.stepsSeen.has(check)) return;
    this.stepsSeen.add(check);
    this.events.onStep?.(check);
  }

  private setNearSign(sign: Placed | null) {
    this.nearSign = sign;
    if (sign?.kind === 'sign') this.stepDone('sign');
    if (sign?.kind === 'designer') this.stepDone('drawing');
    if (sign?.kind === 'keypad') this.stepDone('keypad');
    if (sign?.kind === 'soundengineer') this.stepDone('engineer');
    if (sign) sign.read = true;
    const tall =
      sign?.kind === 'bouncer' ||
      sign?.kind === 'stylist' ||
      sign?.kind === 'manager' ||
      sign?.kind === 'designer' ||
      sign?.kind === 'turnstile' ||
      sign?.kind === 'guard' ||
      sign?.kind === 'soundengineer' ||
      sign?.kind === 'singer' ||
      sign?.kind === 'curtain';
    const top = sign?.kind === 'door' ? 24 : tall ? 32 : sign?.kind === 'photowall' ? 22 : 16;
    // A stylist who stepped aside speaks from where she stands now; a lift,
    // from its platform; the hero, from the curtain's edge.
    const x = sign?.curtainBox
      ? sign.curtainBox.x - 6
      : sign && sign.asideT !== undefined
        ? sign.cx - ASIDE.by
        : (sign?.cx ?? 0);
    const y = sign?.lift ? sign.lift.y - 14 : (sign?.bottom ?? 0) - top;
    const offersDrawing = sign?.kind === 'designer' && !this.newLook();
    const offersAsk =
      (sign?.kind === 'stylist' && !this.askedHere) ||
      (sign?.kind === 'soundengineer' && !this.heroName);
    this.events.onSign(sign?.text ? { text: sign.text, x, y, offersAsk, offersDrawing } : null);
  }

  private updateHero(dt: number) {
    const h = this.hero;
    // Frozen between rooms (and held at a door), while she strikes her disco
    // pose, and in the crowd's hands.
    const frozen = this.nextRoom >= 0 || this.doorHeld || this.discoing() || this.crowdHeld;
    const dir = frozen ? 0 : (this.held(KEYS_RIGHT) ? 1 : 0) - (this.held(KEYS_LEFT) ? 1 : 0);

    // Running.
    if (dir) {
      h.facing = dir;
      const accel = h.onGround ? GROUND_ACCEL : AIR_ACCEL;
      h.vx = Math.max(-RUN_SPEED, Math.min(RUN_SPEED, h.vx + dir * accel * dt));
    } else if (h.onGround) {
      const slow = FRICTION * dt;
      h.vx = Math.abs(h.vx) <= slow ? 0 : h.vx - Math.sign(h.vx) * slow;
    } else {
      h.vx *= 0.98;
    }

    // Jumping (with a little grace before landing and after leaving a ledge).
    h.coyote = h.onGround ? COYOTE_TIME : Math.max(0, h.coyote - dt);
    h.buffer = Math.max(0, h.buffer - dt);
    if (!frozen && h.buffer > 0 && h.coyote > 0) {
      this.stepDone('jump');
      h.vy = -JUMP_SPEED;
      h.buffer = 0;
      h.coyote = 0;
      h.squashX = 0.8;
      h.squashY = 1.2;
      this.puff(h.x + h.w / 2, h.y + h.h, 4);
    }

    h.vy = Math.min(MAX_FALL, h.vy + GRAVITY * dt);

    // Move one axis at a time against the solid tiles + things.
    const solids = this.blocking();
    h.x += h.vx * dt;
    for (const r of solids) {
      if (!this.overlaps(r)) continue;
      // Bumped into the statue, or someone in her way (a room guide's step
      // waits for it).
      if (this.isBlocker(r)) this.stepDone('blocked');
      if (h.vx > 0) h.x = r.x - h.w;
      else if (h.vx < 0) h.x = r.x + r.w;
      h.vx = 0;
    }
    h.x = Math.max(0, Math.min(VIEW_W - h.w, h.x));
    if (dir && Math.abs(h.x - h.spawnX) > TILE * 1.5) this.stepDone('walk');

    const falling = h.vy;
    const wasOnGround = h.onGround;
    h.onGround = false;
    const feetBefore = h.y + h.h;
    h.y += h.vy * dt;
    for (const r of solids) {
      if (!this.overlaps(r)) continue;
      if (h.vy > 0) {
        h.y = r.y - h.h;
        h.onGround = true;
      } else if (h.vy < 0) {
        h.y = r.y + r.h;
      }
      h.vy = 0;
    }
    // A lift's platform holds her from above only (she can jump up through it).
    this.heroLift = null;
    if (h.vy >= 0) {
      for (const t of this.things) {
        const l = t.lift;
        if (!l || h.x + h.w <= l.left || h.x >= l.left + l.w) continue;
        if (feetBefore <= l.y + 0.5 && h.y + h.h >= l.y) {
          h.y = l.y - h.h;
          h.vy = 0;
          h.onGround = true;
          this.heroLift = t;
          this.stepDone('lift');
        }
      }
    }
    if (h.onGround && !wasOnGround && falling > 140) {
      h.squashX = 1.25;
      h.squashY = 0.75;
      this.puff(h.x + h.w / 2, h.y + h.h, 6);
    }
    if (h.y > VIEW_H + 24) this.respawn();
    // Where she stands on firm ground (the page saves it for the reload after
    // a change).
    if (
      h.onGround &&
      !this.heroLift &&
      this.nextRoom < 0 &&
      !this.byADoor(h.x + h.w / 2, h.y + h.h) &&
      !this.things.some((t) => t.hot && this.overlaps(t.hot))
    ) {
      this.stood = { x: h.x, y: h.y, facing: h.facing < 0 ? -1 : 1 };
    }

    // Squash and stretch ease back; dust while running.
    h.squashX += (1 - h.squashX) * Math.min(1, dt * 12);
    h.squashY += (1 - h.squashY) * Math.min(1, dt * 12);
    h.walkT = h.onGround && Math.abs(h.vx) > 8 ? h.walkT + dt : 0;
    h.dustT -= dt;
    if (h.onGround && Math.abs(h.vx) > RUN_SPEED * 0.8 && h.dustT <= 0) {
      h.dustT = 0.16;
      this.puff(h.x + h.w / 2 - h.facing * 4, h.y + h.h, 1);
    }
  }

  // --- Lifts: platforms that travel up and down, carrying the hero (rules.ts:
  //     LIFT_SAFE_SPEED)

  private updateLifts(dt: number) {
    this.shakenT = Math.max(0, this.shakenT - dt);
    for (const t of this.things) {
      const l = t.lift;
      if (!l || !l.moving || l.topY === l.bottomY || l.speed <= 0) continue;
      let dy = 0;
      if (l.wait > 0) {
        l.wait -= dt;
      } else {
        const before = l.y;
        l.y =
          l.dir < 0
            ? Math.max(l.topY, l.y - l.speed * dt)
            : Math.min(l.bottomY, l.y + l.speed * dt);
        dy = l.y - before;
        if (l.y === l.topY || l.y === l.bottomY) {
          l.dir = l.y === l.topY ? 1 : -1;
          l.wait = LIFT_WAIT;
        }
        // Too fast: the motor sparks.
        if (l.speed > LIFT_SAFE_SPEED && Math.random() < dt * 8) {
          this.spark(l.left + (Math.random() < 0.5 ? 3 : l.w - 3), l.y + 3, 2, 45);
        }
      }
      if (this.heroLift !== t || dy === 0) continue;
      const h = this.hero;
      if (l.speed > LIFT_SAFE_SPEED) {
        // Way too fast: it throws her off, away from it.
        this.heroLift = null;
        h.onGround = false;
        h.vy = -220;
        h.vx = h.x + h.w / 2 < l.left + l.w / 2 ? -150 : 150;
        h.facing = Math.sign(h.vx);
        this.shakenT = 1.8;
        this.puff(h.x + h.w / 2, h.y + h.h, 5);
      } else {
        h.y += dy;
      }
    }
  }

  // --- Music: stand still on a mushroom and the hero plays (the guitar girl
  //     strums her guitar)

  private playing() {
    return this.musicT >= MUSIC_DELAY;
  }

  private updateMusic(dt: number) {
    const h = this.hero;
    const hx = h.x + h.w / 2;
    const feet = h.y + h.h;
    // The moment she touches a mushroom (walking into it, landing on it,
    // brushing it in a jump): it boings, and she strikes the disco pose. A
    // little wider to let go than to touch, so standing against its edge does
    // not start them again and again.
    for (const t of this.things) {
      if (t.kind !== 'mushroom') continue;
      if (t.boingT !== undefined) t.boingT += dt;
      const dx = Math.abs(hx - t.cx);
      const touching = t.touching
        ? dx < 10 && feet > t.bottom - 12 && feet <= t.bottom + 2
        : dx < 8 && feet > t.bottom - 9 && feet <= t.bottom + 1;
      if (touching && !t.touching && this.nextRoom < 0) {
        t.boingT = 0;
        this.stepDone('music');
        this.startDisco();
      }
      t.touching = touching;
    }

    // The disco pose plays out first, with twinkles around her: the music
    // starts once it is over, if she is still standing at the mushroom.
    if (this.discoing()) {
      this.discoT += dt;
      this.starT -= dt;
      if (this.starT <= 0 && this.discoT > DISCO.grown && this.discoT < DISCO.shrink) {
        this.starT = 0.05;
        // In a ring around her, not over her.
        const angle = Math.random() * Math.PI * 2;
        const reach = 26 + Math.random() * 8;
        this.sparks.push({
          x: hx + Math.cos(angle) * reach * 1.2,
          y: feet - 18 + Math.sin(angle) * reach * 0.8,
          vx: 0,
          vy: 0,
          life: 0,
          max: 0.22 + Math.random() * 0.2,
          color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
          star: true,
        });
      }
    }
    const onMushroom = this.things.some(
      (t) => t.kind === 'mushroom' && t.touching && Math.abs(feet - t.bottom) < 3,
    );
    const still = h.onGround && Math.abs(h.vx) < 6 && this.nextRoom < 0 && !this.discoing();
    // In the finale, her mark is her place in the band: there, she plays.
    const onStage =
      this.showOn &&
      this.things.some(
        (t) =>
          t.kind === 'mark' && Math.abs(feet - t.bottom) < 1 && Math.abs(hx - t.cx) <= TILE * 1.5,
      );
    this.musicT = (onMushroom || onStage) && still ? this.musicT + dt : 0;

    // Playing: on every beat, the mushroom under her bounces and gives off a
    // few sparks.
    const beat = Math.floor(this.time * MUSIC_BEAT);
    if (this.playing() && beat !== this.lastBeat) {
      for (const t of this.things) {
        if (t.kind === 'mushroom' && t.touching) this.spark(t.cx, t.bottom - 7, 3, 55);
      }
    }
    this.lastBeat = beat;

    if (this.playing()) {
      this.noteT -= dt;
      if (this.noteT <= 0) {
        this.noteT = 0.45 + Math.random() * 0.3;
        this.notes.push({
          x: hx + h.facing * 5,
          y: h.y + 4,
          life: 0,
          max: 1.8 + Math.random() * 0.6,
          seed: Math.random() * 10,
          pair: Math.random() < 0.35,
          color: NOTE_COLORS[this.noteCount++ % NOTE_COLORS.length],
        });
      }
    } else {
      this.noteT = 0;
    }
    for (const n of this.notes) {
      n.life += dt;
      n.y -= 15 * dt;
      n.x += Math.sin(n.life * 3 + n.seed) * 9 * dt;
    }
    this.notes = this.notes.filter((n) => n.life < n.max);

    for (const sp of this.sparks) {
      sp.life += dt;
      if (sp.star) continue;
      sp.vy += 120 * dt;
      sp.vx *= 0.96;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
    }
    this.sparks = this.sparks.filter((sp) => sp.life < sp.max);
  }

  // --- The show (the finale, a room with `show: true`)

  /**
   * The show is on once the hero is on her mark: a blast of confetti and
   * fireworks when it starts (again after every reload - an applied change),
   * then the pyro jets fire every 4 beats, and fireworks go up now and then.
   */
  private updateShow(dt: number) {
    if (!this.showFx) return;
    const on = this.markReached;
    if (on && !this.showOn) {
      this.showFx.kickoff();
      for (const t of this.things) if (t.kind === 'pyro') this.spark(t.cx, t.bottom - 8, 10, 90);
    }
    this.showOn = on;
    const beat = Math.floor(showBeat(this.time));
    if (on && beat !== this.showBeatSeen) {
      if (beat % 4 === 0) {
        for (const t of this.things) if (t.kind === 'pyro') this.spark(t.cx, t.bottom - 8, 8, 110);
      }
      if (beat % 2 === 0 && Math.random() < 0.5) this.showFx.firework();
    }
    this.showBeatSeen = beat;
    this.showFx.update(dt, on);
  }

  /**
   * Music drifts out of a concert entrance (a door with `look: 'concert'`): a
   * note every half second or so.
   */
  private updateConcert(dt: number) {
    this.concertNoteT -= dt;
    if (this.concertNoteT > 0) return;
    this.concertNoteT = 0.5 + Math.random() * 0.35;
    for (const t of this.things) {
      if (t.kind !== 'door' || t.look !== 'concert') continue;
      this.notes.push({
        // From just above the marquee, to one side or the other (so "LIVE"
        // stays readable).
        x: t.cx + (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 8),
        y: t.bottom - 35,
        life: 0,
        max: 2 + Math.random() * 0.6,
        seed: Math.random() * 10,
        pair: Math.random() < 0.35,
        color: NOTE_COLORS[this.noteCount++ % NOTE_COLORS.length],
      });
    }
  }

  private discoing() {
    return this.discoT < DISCO.end;
  }

  /**
   * She just touched a mushroom: she stops and strikes the disco pose (see
   * drawDisco), then plays.
   */
  private startDisco() {
    const h = this.hero;
    this.discoT = 0;
    this.starT = 0;
    h.vx = 0;
    h.squashX = 1;
    h.squashY = 1;
  }

  /**
   * Sparks out of (x, y), in a narrow cone upward.
   */
  private spark(x: number, y: number, count: number, speed: number) {
    for (let n = 0; n < count; n++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
      const v = speed * (0.55 + Math.random() * 0.45);
      this.sparks.push({
        x: x + (Math.random() - 0.5) * 4,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        life: 0,
        max: 0.4 + Math.random() * 0.35,
        color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
      });
    }
  }

  /**
   * The sparks and the disco twinkles (a little cross that shrinks to a dot),
   * in flat steps (the pixel look).
   */
  private drawFx() {
    const ctx = this.sctx;
    const palette = this.look.palette as unknown as Record<string, string>;
    for (const sp of this.sparks) {
      const k = sp.life / sp.max;
      const x = Math.round(sp.x);
      const y = Math.round(sp.y);
      ctx.fillStyle = palette[sp.color];
      if (sp.star) {
        ctx.globalAlpha = 1;
        const arm = k < 0.35 ? 2 : k < 0.7 ? 1 : 0;
        ctx.fillRect(x - arm, y, arm * 2 + 1, 1);
        ctx.fillRect(x, y - arm, 1, arm * 2 + 1);
        continue;
      }
      ctx.globalAlpha = k < 0.6 ? 1 : Math.ceil(((1 - k) / 0.4) * 2) / 2;
      const size = k < 0.4 ? 2 : 1;
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
  }

  private drawNotes() {
    const ctx = this.sctx;
    for (const n of this.notes) {
      const grid = n.pair ? SPR.NOTE_PAIR : SPR.NOTE;
      const name = n.pair ? 'note-pair' : 'note';
      const shadow = this.sprite(
        `${name}:k`,
        grid.map((row) => row.replace(/i/g, 'k')),
      );
      const img = this.sprite(
        `${name}:${n.color}`,
        grid.map((row) => row.replace(/i/g, n.color)),
      );
      // Fade out over the last third of its life, in steps (the pixel look).
      const left = 1 - n.life / n.max;
      ctx.globalAlpha = left > 0.33 ? 1 : Math.ceil((left / 0.33) * 3) / 3;
      const x = Math.round(n.x - img.width / 2);
      const y = Math.round(n.y - img.height);
      ctx.drawImage(shadow, x + 1, y + 1);
      ctx.drawImage(img, x, y);
    }
    ctx.globalAlpha = 1;
  }

  private overlaps(r: Rect) {
    const h = this.hero;
    return h.x < r.x + r.w && h.x + h.w > r.x && h.y < r.y + r.h && h.y + h.h > r.y;
  }

  // --- Particles -------------------------------------------------------------

  /**
   * The pollen drifting in the air.
   */
  private resetAmbient() {
    const rand = seeded(99);
    this.particles = [];
    this.notes = [];
    this.sparks = [];
    this.discoT = Infinity;
    this.musicT = 0;
    for (let n = 0; n < 28; n++) {
      this.particles.push({
        x: rand() * VIEW_W,
        y: rand() * VIEW_H * 0.85,
        vx: 0,
        vy: 0,
        life: 0,
        max: 0,
        seed: rand() * 100,
        dust: false,
      });
    }
  }

  private puff(x: number, y: number, count: number) {
    for (let n = 0; n < count; n++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y - 1,
        vx: (Math.random() - 0.5) * 40,
        vy: -10 - Math.random() * 20,
        life: 0,
        max: 0.3 + Math.random() * 0.25,
        seed: 0,
        dust: true,
      });
    }
  }

  private updateParticles(dt: number) {
    const t = this.time;
    for (const p of this.particles) {
      if (p.dust) {
        p.life += dt;
        p.vy += 40 * dt;
        p.vx *= 0.92;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        continue;
      }
      p.x += (5 + (p.seed % 5)) * dt;
      p.y += Math.sin(t + p.seed) * 3 * dt;
      if (p.x > VIEW_W + 2) p.x = -2;
      if (p.x < -2) p.x = VIEW_W + 2;
      if (p.y < -2) p.y = VIEW_H - 4;
      if (p.y > VIEW_H + 2) p.y = -2;
    }
    this.particles = this.particles.filter((p) => !p.dust || p.life < p.max);
  }

  // --- Drawing ---------------------------------------------------------------

  private draw() {
    const ctx = this.sctx;
    const p = this.look.palette;
    const t = this.time;

    if (this.room.show) {
      const arena = this.built('show-arena', () => buildShowBackdrop(this.look));
      ctx.drawImage(arena, 0, 0);
    } else {
      if (this.backdrop) ctx.drawImage(this.backdrop, 0, 0);
      for (const cloud of this.clouds) {
        ctx.drawImage(this.cloudShapes[cloud.shape], Math.round(cloud.x), Math.round(cloud.y));
      }
    }
    if (this.terrain) ctx.drawImage(this.terrain, 0, 0);
    if (this.room.show) {
      drawFootlights(ctx, this.stageFloor() + TILE, t, this.showOn, this.look);
    }

    // Behind the hero.
    const inFront = (kind: ThingKind) =>
      kind === 'grass' || kind === 'flowers' || kind === 'mushroom' || kind === 'audience';
    for (const thing of this.things) {
      if (!inFront(thing.kind)) this.drawThing(thing);
    }
    this.showFx?.drawFireworks(ctx);
    this.drawHero();
    // In front of the hero: grass and flowers, so the hero walks through them,
    // and mushrooms, so their boing shows when she touches one.
    for (const thing of this.things) {
      if (inFront(thing.kind)) this.drawThing(thing);
    }
    this.drawNotes();
    this.drawFx();
    this.showFx?.drawConfetti(ctx);

    // Particles.
    const dustColor = mix(p.d, p.i, 0.45);
    for (const part of this.particles) {
      const x = Math.round(part.x);
      const y = Math.round(part.y);
      if (part.dust) {
        ctx.globalAlpha = 1 - part.life / part.max;
        ctx.fillStyle = dustColor;
        ctx.fillRect(x, y, part.life < part.max / 2 ? 2 : 1, 1);
        continue;
      }
      const twinkle = 0.5 + 0.5 * Math.sin(t * 2.2 + part.seed * 4);
      ctx.globalAlpha = 0.5 + 0.4 * twinkle;
      ctx.fillStyle = part.seed % 2 > 1 ? p.y : p.i;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;

    // The black-out between rooms, in steps.
    if (this.fade > 0) {
      ctx.globalAlpha = Math.ceil(this.fade * 5) / 5;
      ctx.fillStyle = this.look.frame;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalAlpha = 1;
    }

    // Onto the page, scaled up by a whole number.
    const { offX, offY, scale } = this.device;
    this.ctx.fillStyle = this.look.frame;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(this.scene, offX, offY, VIEW_W * scale, VIEW_H * scale);
  }

  private drawThing(thing: Placed) {
    const ctx = this.sctx;
    const t = this.time;
    const { cx, bottom } = thing;
    switch (thing.kind) {
      case 'tree': {
        const tree = this.built(`tree:${thing.seed}`, () =>
          buildTree(this.look.palette, thing.seed + 5),
        );
        ctx.drawImage(tree, cx - 24, bottom - 64);
        break;
      }
      case 'bush':
        ctx.drawImage(
          this.built('bush', () => buildBush(this.look.palette)),
          cx - 12,
          bottom - 14,
        );
        break;
      case 'door':
        if (thing.look === 'concert') {
          ctx.drawImage(this.sprite('concert-door', SPR.CONCERT_DOOR), cx - 8, bottom - 24);
          // The marquee's bulbs blink: every other one lit, in turn.
          const blink = Math.floor(t * 3) % 2 === 1;
          const marquee = blink
            ? this.sprite(
                'marquee:blink',
                SPR.MARQUEE.map((row) => row.replace(/[yM]/g, (c) => (c === 'y' ? 'M' : 'y'))),
              )
            : this.sprite('marquee', SPR.MARQUEE);
          ctx.drawImage(marquee, cx - 12, bottom - 33);
        } else if (thing.look === 'backstage') {
          ctx.drawImage(this.sprite('backstage-door', SPR.BACKSTAGE_DOOR), cx - 8, bottom - 24);
        } else if (thing.look === 'steel') {
          ctx.drawImage(this.sprite('steel-door', SPR.STEEL_DOOR), cx - 8, bottom - 24);
        } else {
          ctx.drawImage(this.sprite('door', SPR.DOOR), cx - 8, bottom - 24);
        }
        // Locked (shut by the page: room 5's poster, room 13's keypad - or
        // until Edit-mode): a padlock on
        // its handle.
        if (this.doorLocked(thing))
          ctx.drawImage(this.sprite('padlock', SPR.PADLOCK), cx, bottom - 16);
        break;
      case 'sign': {
        ctx.drawImage(this.sprite('sign', SPR.SIGN), cx - 8, bottom - 16);
        if (!thing.read) {
          const bob = Math.round(Math.sin(t * 3 + thing.seed) * 1.5);
          ctx.drawImage(this.sprite('bubble', SPR.BUBBLE), cx - 4, bottom - 25 + bob);
        }
        break;
      }
      case 'guardian':
        ctx.drawImage(this.sprite('statue', SPR.STATUE), cx - 8, bottom - 32);
        break;
      case 'lantern':
        ctx.drawImage(this.sprite('lantern', SPR.LANTERN), cx - 4, bottom - 16);
        break;
      case 'glowworm':
        this.drawGlowworm(thing);
        break;
      case 'bouncer':
        ctx.drawImage(this.sprite('bouncer', SPR.BOUNCER), cx - 8, bottom - 32);
        this.drawPoster(cx + 3, bottom - 30);
        break;
      case 'stylist':
        ctx.drawImage(
          this.sprite('stylist', SPR.STYLIST),
          cx - 8 - this.asideBy(thing),
          bottom - 32,
        );
        break;
      case 'manager':
        ctx.drawImage(
          this.sprite('manager', SPR.MANAGER),
          cx - 8 - this.asideBy(thing),
          bottom - 32,
        );
        break;
      case 'robot': {
        const r = thing.robot;
        if (!r) break;
        const frame = Math.floor(t * 4) % 2;
        ctx.drawImage(
          frame ? this.sprite('robot-b', SPR.ROBOT_B) : this.sprite('robot-a', SPR.ROBOT_A),
          Math.round(r.x),
          bottom - 16,
        );
        break;
      }
      case 'vending':
        ctx.drawImage(this.sprite('vending', SPR.VENDING), cx - 8, bottom - 32);
        break;
      case 'guard': {
        ctx.drawImage(this.sprite('guard', SPR.GUARD), cx - 8, bottom - 32);
        // He snores: "z"s float up from his open mouth.
        const z = this.sprite('snore-z', SPR.SNORE_Z);
        for (let n = 0; n < 2; n++) {
          const k = (t * 0.45 + thing.seed + n / 2) % 1;
          ctx.globalAlpha = k < 0.7 ? 1 : Math.ceil(((1 - k) / 0.3) * 2) / 2;
          ctx.drawImage(
            z,
            Math.round(cx + 2 + k * 6 + Math.sin(k * 6) * 1.5),
            Math.round(bottom - 24 - k * 14),
          );
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'neon':
        this.drawNeon(thing, t);
        break;
      case 'sandbag':
        ctx.drawImage(this.sprite('sandbag', SPR.SANDBAG), cx - 8, bottom - 16);
        break;
      case 'keypad':
        ctx.drawImage(
          this.keypadOpen
            ? this.sprite('keypad-open', SPR.KEYPAD_OPEN)
            : this.sprite('keypad-locked', SPR.KEYPAD_LOCKED),
          cx - 8,
          bottom - 16,
        );
        break;
      case 'securitydesk':
        ctx.drawImage(this.sprite('security-desk', SPR.SECURITY_DESK), cx - 8, bottom - 32);
        break;
      case 'cabinet': {
        // Its lights blink: two frames, swapped twice a second.
        const frame = Math.floor(t * 2 + thing.seed) % 2;
        ctx.drawImage(
          frame ? this.sprite('cabinet-b', SPR.CABINET_B) : this.sprite('cabinet-a', SPR.CABINET_A),
          cx - 8,
          bottom - 32,
        );
        break;
      }
      case 'turnstile':
        // Shut (red light, the arm across) until the hero has a new look.
        if (this.newLook()) {
          ctx.drawImage(this.sprite('turnstile-open', SPR.TURNSTILE_OPEN), cx - 8, bottom - 32);
        } else {
          ctx.drawImage(this.sprite('turnstile-shut', SPR.TURNSTILE_SHUT), cx - 8, bottom - 32);
        }
        break;
      case 'rack':
        ctx.drawImage(this.sprite('rack', SPR.RACK), cx - 8, bottom - 32);
        break;
      case 'dressform':
        ctx.drawImage(this.sprite('dress-form', SPR.DRESS_FORM), cx - 8, bottom - 32);
        break;
      case 'sewing':
        ctx.drawImage(this.sprite('sewing', SPR.SEWING), cx - 8, bottom - 16);
        break;
      case 'fabric':
        ctx.drawImage(this.sprite('fabric', SPR.FABRIC), cx - 8, bottom - 16);
        break;
      case 'lamp': {
        // It hangs from the top of its tile; a soft warm glow under it.
        const top = bottom - 16;
        const glow = ctx.createRadialGradient(cx, top + 12, 1, cx, top + 12, 22);
        glow.addColorStop(0, 'rgba(255, 226, 140, 0.45)');
        glow.addColorStop(1, 'rgba(255, 226, 140, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(cx - 22, top - 10, 44, 44);
        ctx.drawImage(this.sprite('lamp', SPR.LAMP), cx - 8, top);
        break;
      }
      case 'designer':
        ctx.drawImage(this.sprite('designer', SPR.DESIGNER), cx - 8, bottom - 32);
        break;
      case 'easel':
        ctx.drawImage(this.sprite('easel', SPR.EASEL), cx - 12, bottom - 32);
        break;
      case 'soundengineer':
        ctx.drawImage(this.sprite('sound-engineer', SPR.SOUND_ENGINEER), cx - 8, bottom - 32);
        break;
      case 'mixingdesk':
        this.drawMixingDesk(thing, t);
        break;
      case 'curtain':
        this.drawCurtain(thing);
        break;
      case 'singer':
      case 'bassist':
      case 'drummer':
        this.drawBandMember(thing, t);
        break;
      case 'screen':
        drawScreen(
          ctx,
          thing.cx,
          thing.bottom,
          thing.text
            ? translate(
                this.lang,
                thing.text.en,
                thing.text.fr,
                thing.text.de,
                thing.text.es,
                thing.text.ja,
              )
            : '',
          this.heroName ? `♥ ${this.heroName} ♥` : null,
          t,
          this.showOn,
          this.look,
        );
        break;
      case 'movinglight':
        this.drawMovingLight(thing, t);
        break;
      case 'discoball':
        drawDiscoBall(ctx, thing.cx, Math.max(10, thing.bottom), t, this.showOn, this.look);
        break;
      case 'pyro':
        this.drawPyro(thing, t);
        break;
      case 'audience':
        drawAudience(
          ctx,
          thing.cx,
          thing.toX ?? thing.cx,
          thing.bottom,
          t,
          this.showOn,
          CROWD_WORMS.map((grid, i) => this.sprite(`worm:crowd:${i}`, grid)),
          CROWD_WORMS.map((grid, i) => this.sprite(`worm:crowd:${i}`, grid, true)),
          this.look,
        );
        break;
      case 'photowall':
        // It hangs on the wall, centered on its tile; a bookmark pins tonight's
        // photo in its empty slot.
        this.drawShrineBulbs(cx, bottom, t);
        ctx.drawImage(this.sprite('photo-wall', SPR.PHOTO_WALL), cx - 24, bottom - 20);
        if (this.bookmarks.length) {
          ctx.drawImage(this.sprite('photo-new', SPR.PHOTO_NEW), cx + 12, bottom - 15);
        }
        break;
      case 'orchestra':
        this.drawOrchestra(cx, t);
        break;
      case 'spotlight':
        this.drawSpotlights(thing, t);
        break;
      case 'mark':
        this.drawMark(thing, t);
        break;
      case 'bridge':
        this.drawBridge(thing);
        break;
      case 'speakers':
        this.drawSpeakers(thing);
        break;
      case 'crowd':
        this.drawCrowd(thing, t);
        break;
      case 'mirror':
        ctx.drawImage(this.sprite('mirror', SPR.MIRROR), cx - 10, bottom - 30);
        this.drawReflection(cx, bottom);
        break;
      case 'amp':
        ctx.drawImage(this.sprite('amp', SPR.AMP), cx - 8, bottom - 16);
        break;
      case 'lift': {
        const l = thing.lift;
        if (!l) break;
        // Two chains from the ceiling, their links in turn, then the platform.
        const p = this.look.palette;
        for (const x of [l.left + 4, l.left + l.w - 6]) {
          for (let y = l.chainTop, n = 0; y < l.y; y += 3, n++) {
            ctx.fillStyle = n % 2 ? p.S : p.x;
            ctx.fillRect(x, y, 2, Math.min(2, l.y - y));
          }
        }
        ctx.drawImage(this.sprite('lift', SPR.LIFT), l.left, Math.round(l.y));
        break;
      }
      case 'garland': {
        // It hangs from the top of its tile; its bulbs pass their colors along,
        // twice a second.
        const shift = Math.floor(t * 2 + thing.seed) % 5;
        const next = (c: string) => BULB_COLORS[(BULB_COLORS.indexOf(c) + shift) % 5];
        const img = this.sprite(
          `garland:${shift}`,
          SPR.GARLAND.map((row) => row.replace(/[rycfp]/g, next)),
        );
        ctx.drawImage(img, cx - 24, bottom - 16);
        break;
      }
      case 'bandposter':
        // It hangs on the wall, centered on its tile.
        ctx.drawImage(
          thing.look === 'singer'
            ? this.sprite('band-poster-singer', SPR.BAND_POSTER_SINGER)
            : thing.look === 'shades'
              ? this.sprite('band-poster-shades', SPR.BAND_POSTER_SHADES)
              : this.sprite('band-poster', SPR.BAND_POSTER),
          cx - 8,
          bottom - 19,
        );
        break;
      case 'clock':
        this.drawClock(thing);
        break;
      case 'crest':
        // It hangs on the wall, centered on its tile.
        ctx.drawImage(this.sprite('crest', SPR.CREST), cx - 10, bottom - 18);
        break;
      case 'grass':
        this.drawSwaying(this.sprite('tuft', SPR.TUFT), cx - 4, bottom - 4, 2, thing.seed);
        break;
      case 'flowers':
        this.drawSwaying(this.sprite('flowers', SPR.FLOWERS), cx - 4, bottom - 8, 5, thing.seed);
        break;
      case 'rock':
        ctx.drawImage(this.sprite('rock', SPR.ROCK), cx - 6, bottom - 6);
        break;
      case 'mushroom':
        this.drawMushroom(thing);
        break;
    }
  }

  /**
   * The worm orchestra down in the orchestra pit (room 9): three worms poking
   * up from the bottom of the room - a tuba, a violin, a drum - each bobbing on
   * the beat, and music notes rising out of the pit and fading.
   */
  private drawOrchestra(cx: number, t: number) {
    const ctx = this.sctx;
    const players: [string, SPR.Grid][] = [
      ['pit-tuba', SPR.PIT_TUBA],
      ['pit-violin', SPR.PIT_VIOLIN],
      ['pit-drum', SPR.PIT_DRUM],
    ];
    players.forEach(([name, grid], i) => {
      const bob = Math.round(Math.abs(Math.sin(t * 4 + i * 1.3)) * 3);
      ctx.drawImage(this.sprite(name, grid), cx - 26 + i * 18, VIEW_H - grid.length + 3 - bob);
    });
    const note = this.sprite('note', SPR.NOTE);
    for (let k = 0; k < 3; k++) {
      const phase = (t * 0.45 + k / 3) % 1;
      ctx.globalAlpha = 1 - phase;
      ctx.drawImage(
        note,
        Math.round(cx - 20 + k * 18 + Math.sin(phase * 6 + k) * 4),
        Math.round(VIEW_H - 22 - phase * 70),
      );
    }
    ctx.globalAlpha = 1;
  }

  /**
   * Two stage spotlights on a stretch of truss (room 10), 32 pixels wide,
   * hanging from the top of their tile: soft beams down to the stage, and under
   * each lens the heat, shimmering down to where it stops (thing.hot).
   */
  private drawSpotlights(thing: Placed, t: number) {
    const ctx = this.sctx;
    const p = this.look.palette;
    const left = thing.cx - TILE;
    const top = thing.bottom - TILE;
    const beam = this.built('spot-beam', () => {
      const canvas = makeCanvas(28, 84);
      const c = ctx2d(canvas);
      c.fillStyle = p.L;
      for (let y = 0; y < 84; y++) {
        const half = 3 + Math.floor(y / 8);
        // Two flat steps: brighter near the lens.
        c.globalAlpha = y < 30 ? 0.22 : 0.12;
        c.fillRect(14 - half, y, half * 2, 1);
      }
      return canvas;
    });
    for (const dx of [8, 24]) ctx.drawImage(beam, left + dx - 14, top + 15);
    // The truss: two rails, a zigzag between them.
    ctx.fillStyle = p.k;
    ctx.fillRect(left, top, TILE * 2, 5);
    ctx.fillStyle = p.x;
    ctx.fillRect(left, top + 1, TILE * 2, 1);
    ctx.fillRect(left, top + 3, TILE * 2, 1);
    ctx.fillStyle = p.S;
    for (let x = 0; x < TILE * 2; x += 2) ctx.fillRect(left + x, top + (x % 4 ? 1 : 3), 1, 1);
    const can = this.sprite('spotlight', SPR.SPOTLIGHT);
    for (const dx of [3, 19]) ctx.drawImage(can, left + dx, top + 4);
    // The heat under each lens: little wavy lines, flickering, fading as they
    // go down.
    const hot = thing.hot;
    if (!hot) return;
    const from = top + 16;
    const to = hot.y + hot.h;
    const pal = p as unknown as Record<string, string>;
    for (const lens of [8, 24]) {
      for (let k = 0; k < 3; k++) {
        for (let y = from; y < to; y++) {
          if ((y + k + Math.floor(t * 10)) % 3 === 0) continue;
          const x = left + lens - 3 + k * 3 + Math.round(Math.sin(y * 0.8 + t * 9 + k * 2) * 1.2);
          ctx.globalAlpha = 1 - ((y - from) / Math.max(1, to - from)) * 0.6;
          ctx.fillStyle = pal[(y + k) % 2 ? 'y' : 'r'];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  /**
   * A wooden bridge (room 11): its planks side by side, a post at each end with
   * a rope along the plank tops.
   */
  private drawBridge(thing: Placed) {
    const ctx = this.sctx;
    const p = this.look.palette;
    const planks = thing.planks ?? [];
    if (!planks.length) return;
    const left = planks[0].x;
    const right = planks[planks.length - 1].x + planks[planks.length - 1].w;
    const top = planks[0].y;
    // The ropes under the planks, from post to post.
    ctx.fillStyle = p.W;
    ctx.fillRect(left, top + PLANK_H, right - left, 1);
    for (const r of planks) {
      ctx.fillStyle = p.k;
      ctx.fillRect(r.x + 1, r.y, r.w - 2, r.h);
      ctx.fillStyle = p.d;
      ctx.fillRect(r.x + 2, r.y + 1, r.w - 4, r.h - 2);
      ctx.fillStyle = p.e;
      ctx.fillRect(r.x + 2, r.y, r.w - 4, 1);
      ctx.fillStyle = p.D;
      for (const nx of [r.x + 4, r.x + r.w - 5]) ctx.fillRect(nx, r.y + 1, 1, 1);
      ctx.fillRect(r.x + 9, r.y + 2, 9, 1);
    }
    // A post at each end, on the bank.
    for (const x of [left - 3, right]) {
      ctx.fillStyle = p.k;
      ctx.fillRect(x, top - 9, 3, 9);
      ctx.fillStyle = p.D;
      ctx.fillRect(x + 1, top - 8, 1, 8);
    }
  }

  /**
   * A stack of speaker cabinets (room 11), two tiles wide, from the ceiling
   * down to its bottom: solid.
   */
  private drawSpeakers(thing: Placed) {
    const box = thing.speakersBox;
    if (!box) return;
    const ctx = this.sctx;
    const amp = this.sprite('amp', SPR.AMP);
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    for (let y = box.y + box.h - TILE; y > box.y - TILE; y -= TILE) {
      for (let x = box.x; x < box.x + box.w; x += TILE) ctx.drawImage(amp, x, y);
    }
    ctx.restore();
  }

  /**
   * The sound engineer's mixing desk (room 14): two tiles wide, its lights
   * blinking in turn.
   */
  private drawMixingDesk(thing: Placed, t: number) {
    const ctx = this.sctx;
    const x0 = thing.cx - 16;
    const y0 = thing.bottom - 16;
    ctx.drawImage(this.sprite('mixing-desk', SPR.MIXING_DESK), x0, y0);
    // One of its lights at a time shines brighter (row 5 of the sprite: lights
    // every other pixel, from x 11).
    const lit = Math.floor(t * 4) % 9;
    ctx.fillStyle = this.look.palette.L;
    ctx.fillRect(x0 + 11 + lit * 2, y0 + 5, 1, 1);
  }

  /**
   * The stage curtain (room 14): red velvet folds from the ceiling to the
   * floor, a gold hem, under a valance that always stays - rising (easing out)
   * once the sound engineer has announced the hero.
   */
  private drawCurtain(thing: Placed) {
    const box = thing.curtainBox;
    if (!box) return;
    const ctx = this.sctx;
    const p = this.look.palette;
    const k = thing.asideT === undefined ? 0 : Math.min(1, thing.asideT / CURTAIN_RISE.time);
    const up = 1 - (1 - k) * (1 - k);
    const h = Math.max(
      CURTAIN_RISE.valance,
      Math.round(box.h - (box.h - CURTAIN_RISE.valance) * up),
    );
    // The folds: light and shade in stripes.
    for (let x = 0; x < box.w; x++) {
      const fold = x % 8;
      ctx.fillStyle = fold === 0 || fold >= 6 ? p.P : p.r;
      ctx.fillRect(box.x + x, box.y, 1, h);
    }
    // Outlined at both sides, and where its two halves meet in the middle.
    ctx.fillStyle = p.k;
    ctx.fillRect(box.x, box.y, 1, h);
    ctx.fillRect(box.x + box.w / 2, box.y, 1, h);
    ctx.fillRect(box.x + box.w - 1, box.y, 1, h);
    // Its gold hem (the bottom of what hangs down)...
    if (h > CURTAIN_RISE.valance) {
      ctx.fillStyle = p.m;
      ctx.fillRect(box.x + 1, box.y + h - 3, box.w - 2, 2);
      ctx.fillStyle = p.k;
      ctx.fillRect(box.x, box.y + h - 1, box.w, 1);
    }
    // ...and the valance across the top, a little wider, with its gold fringe.
    ctx.fillStyle = p.k;
    ctx.fillRect(box.x - 2, box.y, box.w + 4, CURTAIN_RISE.valance);
    ctx.fillStyle = p.P;
    ctx.fillRect(box.x - 1, box.y, box.w + 2, CURTAIN_RISE.valance - 3);
    ctx.fillStyle = p.m;
    ctx.fillRect(box.x - 1, box.y + CURTAIN_RISE.valance - 3, box.w + 2, 1);
    for (let x = box.x - 1; x < box.x + box.w + 1; x += 2) {
      ctx.fillRect(x, box.y + CURTAIN_RISE.valance - 2, 1, 1);
    }
  }

  /**
   * Three worms of the audience (room 11), bobbing to the music at the bottom
   * of the pit.
   */
  /**
   * Where the finale's stage floor is: the y the hero stands on (the bottom of
   * her start's row).
   */
  private stageFloor(): number {
    return (this.room.start.y + 1) * TILE;
  }

  /**
   * A member of The Spaggs (the finale): the singer, the bassist or the
   * drummer behind her kit. Before the show they warm up, swaying slowly; once
   * it is on they bob on the beat - the singer sings, the drummer's sticks
   * hit the toms, her cymbals shake.
   */
  private drawBandMember(thing: Placed, t: number) {
    const ctx = this.sctx;
    const beat = showBeat(t);
    const onBeat = this.showOn && beat % 1 < 0.3;
    if (thing.kind === 'drummer') {
      const kit = this.sprite('drum-kit', SPR.DRUM_KIT);
      const x = thing.cx - 16;
      const y = thing.bottom - kit.height;
      ctx.drawImage(kit, x, y);
      // Her sticks: one hits on each beat, the other is up - slowly before the
      // show.
      const hits = this.showOn ? Math.floor(beat * 2) % 2 : Math.floor(t * 1.5) % 2;
      ctx.fillStyle = this.look.palette.L;
      for (const side of [0, 1]) {
        const down = side === hits;
        const hand = side ? x + 21 : x + 11;
        const dir = side ? 1 : -1;
        for (let i = 0; i < 6; i++) {
          const sx = hand + dir * Math.round(i * (down ? 0.5 : 0.4));
          const sy = down ? y + 7 + Math.round(i * 0.4) : y + 7 - i;
          ctx.fillRect(sx, sy, 1, 1);
        }
      }
      return;
    }
    const bob = onBeat ? 1 : 0;
    const sway = this.showOn ? 0 : Math.round(Math.sin(t * 1.2 + thing.seed) * 0.6);
    // The singer and the bassist turn to the hero (their drawings face right).
    if (thing.kind === 'singer') {
      const sings = this.showOn ? Math.floor(beat * 2) % 2 === 0 : Math.floor(t / 2.5) % 3 === 0;
      const img = sings
        ? this.sprite('singer-b', SPR.SINGER_B, true)
        : this.sprite('singer-a', SPR.SINGER_A, true);
      ctx.drawImage(img, thing.cx - 8 + sway, thing.bottom - img.height + 1 - bob);
      return;
    }
    const img = this.sprite('bassist', SPR.BASSIST, true);
    const offBeat = this.showOn && (beat + 0.5) % 1 < 0.3 ? 1 : 0;
    ctx.drawImage(img, thing.cx - 8 + sway, thing.bottom - img.height + 1 - offBeat);
  }

  /**
   * A moving stage light (the finale), under the truss: its beam sweeps to and
   * fro - slow and dim before the show, fast and bright once it is on, a new
   * color every two beats.
   */
  private drawMovingLight(thing: Placed, t: number) {
    const ctx = this.sctx;
    const colors = this.look.stageLights;
    const top = Math.max(10, thing.bottom - TILE);
    const angle = this.showOn
      ? Math.sin(t * 1.7 + thing.seed) * 0.6
      : Math.sin(t * 0.5 + thing.seed) * 0.3;
    const color = this.showOn
      ? colors[(Math.floor(showBeat(t) / 2) + thing.seed) % colors.length]
      : colors[thing.seed % colors.length];
    drawBeam(ctx, thing.cx, top + 7, angle, this.stageFloor(), color, this.showOn ? 0.3 : 0.14);
    ctx.drawImage(this.sprite('moving-head', SPR.MOVING_HEAD), thing.cx - 4, top);
  }

  /**
   * A pyro jet at the front of the stage (the finale): a pilot flame before
   * the show; once it is on, a tall burst of flame every 4 beats.
   */
  private drawPyro(thing: Placed, t: number) {
    const ctx = this.sctx;
    const nozzle = this.sprite('pyro', SPR.PYRO_NOZZLE);
    const top = thing.bottom - nozzle.height;
    let power = 0.04 + 0.02 * Math.sin(t * 20 + thing.seed);
    if (this.showOn) {
      const since = (showBeat(t) % 4) / SHOW_BEAT;
      if (since < 0.7) power = 1 - since / 0.7;
    }
    drawFlame(ctx, thing.cx, top, power, t, this.look);
    ctx.drawImage(nozzle, thing.cx - 5, top);
  }

  private drawCrowd(thing: Placed, t: number) {
    const ctx = this.sctx;
    const worm = this.sprite('worm', SPR.WORM);
    const wormFlipped = this.sprite('worm:flip', SPR.WORM, true);
    for (let i = 0; i < 3; i++) {
      const bob = Math.round(Math.abs(Math.sin(t * 5 + thing.seed + i * 1.7)) * 3);
      const img = (i + thing.seed) % 2 ? wormFlipped : worm;
      ctx.drawImage(img, thing.cx - 25 + i * 18, thing.bottom - img.height + 1 - bob);
    }
  }

  /**
   * The big clock (room 4): its face, and its hands at the player's real time
   * - the second hand ticks once a second. Hangs centered on (cx, middle of
   * its row).
   */
  private drawClock(thing: Placed) {
    const ctx = this.sctx;
    const p = this.look.palette;
    const r = CLOCK_SIZE / 2;
    const cx = thing.cx;
    const cy = thing.bottom - TILE / 2;
    ctx.drawImage(
      this.built('clock-face', () => buildClockFace(p, CLOCK_SIZE)),
      cx - r,
      cy - r,
    );
    const now = new Date();
    const s = now.getSeconds();
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    // A hand from the center, `turn` = 0..1 clockwise from 12 o'clock.
    const hand = (turn: number, length: number, width: number, color: string) => {
      const a = turn * Math.PI * 2;
      const dx = Math.sin(a);
      const dy = -Math.cos(a);
      ctx.fillStyle = color;
      for (let d = 0; d <= length; d += 0.5) {
        const x = Math.round(cx - 0.5 + dx * d - (width - 1) / 2);
        const y = Math.round(cy - 0.5 + dy * d - (width - 1) / 2);
        ctx.fillRect(x, y, width, width);
      }
    };
    hand(h / 12, r * 0.45, 2, p.k);
    hand(m / 60, r * 0.68, 2, p.k);
    hand(s / 60, r * 0.74, 1, p.r);
    // The pin in the middle.
    ctx.fillStyle = p.M;
    ctx.fillRect(Math.round(cx) - 2, Math.round(cy) - 2, 3, 3);
  }

  /**
   * The hero's mark (room 10): an X of yellow tape on the stage floor, blinking
   * until she has stood on it, then steady. In the finale (a show room) it
   * goes away once she has stood on it: the show is on, she needs it no more.
   */
  private drawMark(thing: Placed, t: number) {
    if (this.room.show && this.markReached) return;
    const ctx = this.sctx;
    const p = this.look.palette;
    const rows = ['yy.....yy', '..yy.yy..', '....y....', '..yy.yy..', 'yy.....yy'];
    const color = !this.markReached && Math.floor(t * 2.5) % 2 ? p.i : p.y;
    const x0 = thing.cx - 4;
    const y0 = thing.bottom - rows.length;
    rows.forEach((row, ry) => {
      [...row].forEach((c, rx) => {
        if (c === '.') return;
        ctx.fillStyle = p.k;
        ctx.fillRect(x0 + rx + 1, y0 + ry + 1, 1, 1);
      });
    });
    rows.forEach((row, ry) => {
      [...row].forEach((c, rx) => {
        if (c === '.') return;
        ctx.fillStyle = color;
        ctx.fillRect(x0 + rx, y0 + ry, 1, 1);
      });
    });
  }

  /**
   * The marquee bulbs around the band's photo wall (the shrine, room 8): a ring
   * of bulbs just outside its frame, chasing around it in the garland's
   * colors - two lit, one dark, stepping on 6 times a second - so the eye goes
   * to the wall first.
   */
  private drawShrineBulbs(cx: number, bottom: number, t: number) {
    const ctx = this.sctx;
    const p = this.look.palette as unknown as Record<string, string>;
    // The ring, clockwise from the top left corner, 3 pixels outside the 48 x
    // 20 board, a bulb every 5 pixels.
    const left = cx - 27;
    const top = bottom - 23;
    const right = cx + 25;
    const low = bottom + 1;
    const spots: [number, number][] = [];
    for (let x = left; x < right; x += 5) spots.push([x, top]);
    for (let y = top; y < low; y += 5) spots.push([right, y]);
    for (let x = right; x > left; x -= 5) spots.push([x, low]);
    for (let y = low; y > top; y -= 5) spots.push([left, y]);
    const step = Math.floor(t * 6);
    spots.forEach(([x, y], i) => {
      const lit = (i + step) % 3 !== 0;
      ctx.fillStyle = p.k;
      ctx.fillRect(x - 1, y - 1, 4, 4);
      ctx.fillStyle = lit ? p[BULB_COLORS[i % BULB_COLORS.length]] : p.x;
      ctx.fillRect(x, y, 2, 2);
      if (lit) {
        ctx.fillStyle = p.i;
        ctx.fillRect(x, y, 1, 1);
      }
    });
  }

  /**
   * A mushroom, squashed and springing back after the hero touched it (a flash
   * of white first), bouncing on the beat while she plays on it - anchored at
   * its foot.
   */
  private drawMushroom(thing: Placed) {
    const { cx, bottom } = thing;
    const since = thing.boingT ?? Infinity;
    let sx = 1;
    let sy = 1;
    if (since < BOING_TIME) {
      const k = since / BOING_TIME;
      const wobble = Math.cos(k * Math.PI * 3) * (1 - k) * (1 - k);
      sx = 1 + 0.4 * wobble;
      sy = 1 - 0.45 * wobble;
    } else if (this.playing() && thing.touching) {
      const beat = Math.floor(this.time * MUSIC_BEAT) % 2;
      sx = beat ? 1.15 : 1;
      sy = beat ? 0.85 : 1;
    }
    const w = Math.round(8 * sx);
    const h = Math.round(8 * sy);
    const white = since < 0.07;
    const img = white
      ? this.sprite(
          'mushroom:flash',
          SPR.MUSHROOM.map((row) => row.replace(/[^.]/g, 'i')),
        )
      : this.sprite('mushroom', SPR.MUSHROOM);
    this.sctx.drawImage(img, cx - Math.round(w / 2), bottom - h, w, h);
  }

  /**
   * A neon sign (room 13): a guitar in one glowing tube, two tiles wide. Its
   * color changes every second (pink, blue, purple), with a short flicker off
   * now and then, and a soft glow of the same color around it.
   */
  private drawNeon(thing: Placed, t: number) {
    const ctx = this.sctx;
    const { cx, bottom } = thing;
    const step = Math.floor(t + thing.seed);
    // A flicker: off for a tenth of a second, every few seconds.
    if ((t + thing.seed) % 4.3 < 0.1) return;
    const keys = ['p', 'c', 'v'] as const;
    const key = keys[step % keys.length];
    const grid = SPR.NEON_GUITAR.map((row) => row.replace(/p/g, key));
    const left = cx - 8;
    const top = bottom - 16;
    const color = this.look.palette[key];
    const glow = ctx.createRadialGradient(left + 16, top + 9, 2, left + 16, top + 9, 24);
    glow.addColorStop(0, `${color}66`);
    glow.addColorStop(1, `${color}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(left - 8, top - 12, 48, 40);
    ctx.drawImage(this.sprite(`neon:${key}`, grid), left, top);
  }

  /**
   * Phil the glow-worm: he wiggles (his head bobs), his tail shining.
   */
  private drawGlowworm(thing: Placed) {
    const ctx = this.sctx;
    const { cx, bottom } = thing;
    const t = this.time + thing.seed;
    const bob = Math.round(Math.sin(t * 4) * 0.8);
    const img = this.sprite('glowworm', SPR.GLOWWORM);
    // The head and neck (columns 11-15) bob; the body and tail stay on the
    // ground.
    ctx.drawImage(img, 0, 0, 11, 8, cx - 8, bottom - 8, 11, 8);
    ctx.drawImage(img, 11, 0, 5, 7, cx + 3, bottom - 8 + bob, 5, 7);
    ctx.drawImage(img, 11, 7, 5, 1, cx + 3, bottom - 1, 5, 1);
  }

  /**
   * Draw a plant whose top `rows` sway one pixel left and right in the wind.
   */
  private drawSwaying(img: HTMLCanvasElement, x: number, y: number, rows: number, seed: number) {
    const sway = Math.round(Math.sin(this.time * 1.6 + seed) * 0.7);
    this.sctx.drawImage(img, 0, 0, img.width, rows, x + sway, y, img.width, rows);
    this.sctx.drawImage(
      img,
      0,
      rows,
      img.width,
      img.height - rows,
      x,
      y + rows,
      img.width,
      img.height - rows,
    );
  }

  private drawHero() {
    const ctx = this.sctx;
    const h = this.hero;
    const p = this.look.palette;
    const flip = h.facing < 0;

    if (this.discoing()) {
      this.drawDisco();
      return;
    }
    const { name, bob } = this.heroFrame();
    const img = this.sprite(`hero-${this.heroLook.id}-${name}`, this.heroFrames[name], flip);

    // Breathing while standing, squash and stretch on jumps and landings -
    // anchored at the feet.
    const breathe =
      h.onGround && !h.walkT && !this.playing() ? 1 + 0.035 * Math.sin(this.time * 3) : 1;
    const sx = h.squashX;
    const sy = h.squashY * breathe;
    const feetX = Math.round(h.x + h.w / 2);
    const feetY = Math.round(h.y + h.h) + bob;
    const w = Math.round(16 * sx);
    const hh = Math.round(16 * sy);
    // The sprite's feet are on its row 14 (0-based), so its bottom row 15 is
    // below them.
    const top = feetY - Math.round(15 * sy);
    const left = feetX - Math.round(w / 2);

    // A scarf end or a tail trails behind, fluttering more when running.
    const tail = this.heroLook.tail;
    if (tail) {
      const colors = tail.keys.map((key) => (p as unknown as Record<string, string>)[key]);
      const startX = flip ? left + 15 - tail.col : left + tail.col;
      const startY = top + Math.round(tail.row * sy);
      const speed = Math.min(1, Math.abs(h.vx) / RUN_SPEED + (h.onGround ? 0 : 0.6));
      for (let i = 1; i <= 4; i++) {
        const wave = Math.sin(this.time * 12 - i * 0.9) * (0.3 + speed) * (i / 3) * tail.flutter;
        const lift = i * (tail.droop * (1 - speed) + tail.rise);
        ctx.fillStyle = colors[i % 2 ? 0 : 1];
        ctx.fillRect(startX - h.facing * (i - 1), startY + Math.round(wave + lift), 1, 2);
      }
    }
    ctx.drawImage(img, left, top, w, hh);
  }

  /**
   * The hero's frame right now (jumping, playing, walking, blinking or
   * standing), and how far it bobs up.
   */
  private heroFrame(): { name: keyof SPR.HeroFrames; bob: number } {
    const h = this.hero;
    if (!h.onGround) return { name: h.vy < 0 ? 'tuck' : 'step', bob: 0 };
    if (this.playing()) {
      // Strum on the beat, swaying with it.
      const beat = Math.floor(this.time * MUSIC_BEAT) % 2;
      return { name: beat ? 'strumUp' : 'strumDown', bob: beat ? -1 : 0 };
    }
    if (h.walkT > 0) {
      const frame = Math.floor(h.walkT * 10) % 4;
      return { name: (['step', 'idle', 'tuck', 'idle'] as const)[frame], bob: frame % 2 ? -1 : 0 };
    }
    return { name: this.time % 3.6 < 0.13 ? 'blink' : 'idle', bob: 0 };
  }

  /**
   * The hero in a mirror (`cx`, `bottom` = the mirror's place) while she stands
   * near it: her frame right now, turned the other way, inside the glass
   * (MIRROR's columns 4-15, rows 4-21).
   */
  private drawReflection(cx: number, bottom: number) {
    const h = this.hero;
    const hx = h.x + h.w / 2;
    const feet = h.y + h.h;
    if (this.discoing() || Math.abs(hx - cx) > 24 || Math.abs(feet - bottom) > 20) return;
    const { name, bob } = this.heroFrame();
    const img = this.sprite(
      `hero-${this.heroLook.id}-${name}`,
      this.heroFrames[name],
      h.facing > 0,
    );
    const ctx = this.sctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - 6, bottom - 26, 12, 18);
    ctx.clip();
    // She shows half as far off-center as she stands, her feet at the bottom of
    // the glass.
    ctx.drawImage(img, Math.round(cx - 8 + (hx - cx) / 2), bottom - 23 + bob);
    ctx.restore();
  }

  /**
   * The copy of the band's poster the backstage bouncer holds (20 x 22, its top
   * left at x, y): a pink band on top, and the hero as she looked when she came
   * into the room (nothing while unknown).
   */
  private drawPoster(x: number, y: number) {
    const picture = this.entryLook;
    if (!picture) return;
    const p = this.look.palette;
    const img = this.built(`poster:${JSON.stringify(picture)}`, () => {
      const canvas = makeCanvas(20, 22);
      const c = ctx2d(canvas);
      c.fillStyle = p.k;
      c.fillRect(0, 0, 20, 22);
      c.fillStyle = '#fff8ee';
      c.fillRect(1, 1, 18, 20);
      c.fillStyle = p.p;
      c.fillRect(1, 1, 18, 3);
      c.fillStyle = p.i;
      for (let dx = 3; dx < 18; dx += 3) c.fillRect(dx, 2, 1, 1);
      picture.rows.forEach((row, ry) => {
        [...row].forEach((code, rx) => {
          const color = pictureColor(picture, code);
          if (!color) return;
          c.fillStyle = color;
          c.fillRect(2 + rx, 4 + ry, 1, 1);
        });
      });
      return canvas;
    });
    const ctx = this.sctx;
    ctx.drawImage(img, x, y);
    // His hand on its edge.
    ctx.fillStyle = p.k;
    ctx.fillRect(x - 2, y + 11, 4, 4);
    ctx.fillStyle = p.u;
    ctx.fillRect(x - 1, y + 12, 2, 2);
  }

  /**
   * The disco move: she pops up to twice her size (through one and a half, in
   * whole steps on the way, so it keeps the pixel look), dabs - one arm
   * stretched out and up, the face tucked behind the other - holds it, and
   * shrinks back. Anchored at her feet.
   */
  private drawDisco() {
    const h = this.hero;
    const t = this.discoT;
    const scale = t < DISCO.grown || t >= DISCO.shrink ? 1.5 : 2;
    const img = this.sprite(
      `hero-${this.heroLook.id}-disco`,
      this.heroFrames.discoPose,
      h.facing < 0,
    );
    const pad = SPR.DISCO_PAD;
    const feetX = Math.round(h.x + h.w / 2);
    const feetY = Math.round(h.y + h.h);
    const size = Math.round(img.width * scale);
    // As in drawHero: the frame's column 8 is over the feet, its row 15 just
    // below them.
    const left = feetX - Math.round((8 + pad) * scale);
    const top = feetY - Math.round((15 + pad) * scale);
    this.sctx.drawImage(img, left, top, size, Math.round(img.height * scale));
  }
}
