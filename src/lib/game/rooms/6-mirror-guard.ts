//==============================================================================
// Room 6 on screen (ROOMS[5] in ../rooms.ts): "The mirror guard". The format of
// a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const mirrorGuard: Room = {
  id: 'mirror-guard',
  title: {
    en: 'The mirror guard',
    fr: 'Le gardien du miroir',
    de: 'Die Spiegelwache',
    es: 'El guardia del espejo',
    ja: '鏡の門番',
  },
  learn: {
    en: 'A change is kept only once you apply it: look at what changed, and discard what you do not want.',
    fr: 'Une modification n’est gardée que si vous l’appliquez : regardez ce qui a changé, et rejetez ce que vous ne voulez pas.',
    de: 'Eine Änderung bleibt erst, wenn du sie übernimmst: Sieh dir an, was sich geändert hat, und verwirf, was du nicht willst.',
    es: 'Un cambio solo se conserva cuando lo aplicas: mira qué cambió y descarta lo que no quieras.',
    ja: '変更は、適用して初めて保持されます：変更内容を確認して、不要なものは破棄してください。',
  },
  /**
   * Backstage. The stylist stops the hero ("you need green hair to get in")
   * until the Assistant works on a change while the player is in this room -
   * then she laughs: it was a joke, and steps aside. The bouncer lets the hero
   * through only while no change is on its way (the Assistant working, or a
   * change waiting for review) and she looks like on the poster he holds: her
   * look when she came into this room. So "Discard changes" is the way in (or
   * applying, then taking the change back). The low ceiling over them keeps
   * anyone from jumping over.
   */
  wall: 'teal',
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: :::== =====', // y 6
    '::::: ::::: :::== =====', // y 7
    '::::: ::::: ::::: :::::', // y 8
    '::::: ::::: ::::: :::::', // y 9
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 9, y: 1 },
    { is: 'garland', x: 15, y: 1 },
    { is: 'bandposter', x: 5, y: 5, look: 'shades' },
    { is: 'bandposter', x: 13, y: 4, look: 'singer' },
    { is: 'mirror', x: 4, y: 9 },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'Backstage rule: the bouncer only lets in the faces on the band’s poster.',
        fr: 'Règlement des coulisses : le videur ne laisse entrer que les visages de l’affiche du groupe.',
        de: 'Backstage-Regel: Der Türsteher lässt nur die Gesichter vom Plakat der Band rein.',
        es: 'Regla del backstage: el portero solo deja pasar a las caras del póster de la banda.',
        ja: 'バックステージのルール：用心棒は、バンドのポスターに載っている顔しか通しません。',
      },
    },
    { is: 'crest', x: 9, y: 4 },
    { is: 'amp', x: 9, y: 9 },
    { is: 'glowworm', x: 9, y: 8 },
    { is: 'amp', x: 11, y: 9 },
    { is: 'stylist', x: 13, y: 9 },
    { is: 'bouncer', x: 16, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 6,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the stylist: she lets nobody pass without a new look.',
        fr: 'Approchez-vous de la styliste : elle ne laisse passer personne sans un nouveau look.',
        de: 'Geh zur Stylistin: Sie lässt niemanden ohne neuen Look vorbei.',
        es: 'Acércate a la estilista: no deja pasar a nadie sin un look nuevo.',
        ja: 'スタイリストに近づいてください：新しいスタイルにしないと、誰も通してくれません。',
      },
      check: 'blocked',
    },
    {
      text: {
        en: 'Connect an AI: the Assistant needs one to change the game.',
        fr: 'Connectez une IA : l’Assistant en a besoin pour modifier le jeu.',
        de: 'Verbinde eine KI: Der Assistent braucht eine, um das Spiel zu ändern.',
        es: 'Conecta una IA: el Asistente la necesita para cambiar el juego.',
        ja: 'AIを接続してください：アシスタントがゲームを変更するには、AIが必要です。',
      },
      check: 'ai',
      action: 'connect',
    },
    {
      text: {
        en: 'Ask the Assistant for green hair - the button in her speech bubble writes the request for you. Or:',
        fr: 'Demandez à l’Assistant des cheveux verts - le bouton dans sa bulle écrit la demande pour vous. Ou :',
        de: 'Bitte den Assistenten um grüne Haare - der Knopf in ihrer Sprechblase schreibt die Bitte für dich. Oder:',
        es: 'Pídele al Asistente el pelo verde: el botón de su bocadillo escribe la petición por ti. O:',
        ja: 'アシスタントに緑の髪を頼んでください（彼女の吹き出しにあるボタンが、依頼文を代わりに書いてくれます）。または：',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed - but do NOT apply it: press `Discard changes`. A change is kept only once you apply it, and the bouncer never lets a new look in.',
        fr: 'Regardez ce qui a changé - mais ne l’appliquez PAS : appuyez sur `Tout annuler`. Une modification n’est gardée que si vous l’appliquez, et le videur ne laisse jamais entrer un nouveau look.',
        de: 'Sieh dir an, was sich geändert hat - aber übernimm es NICHT: Drück `Änderungen verwerfen`. Eine Änderung bleibt erst, wenn du sie übernimmst, und der Türsteher lässt nie einen neuen Look rein.',
        es: 'Mira qué cambió, pero NO lo apliques: pulsa `Descartar cambios`. Un cambio solo se conserva cuando lo aplicas, y el portero nunca deja pasar un look nuevo.',
        ja: '変更内容を見てください。ただし、適用はしないでください：`変更を破棄`を押してください。変更は適用して初めて残ります。そして用心棒は、新しい見た目の人を決して通しません。',
      },
      check: 'discarded',
      action: 'review',
    },
    {
      text: {
        en: 'Walk past the bouncer to the door: he lets you in, just as you were.',
        fr: 'Passez devant le videur jusqu’à la porte : il vous laisse entrer, telle que vous étiez.',
        de: 'Geh am Türsteher vorbei zur Tür: Er lässt dich rein, genau so, wie du warst.',
        es: 'Pasa junto al portero hasta la puerta: te deja entrar, tal como estabas.',
        ja: '用心棒の横を通ってドアまで歩いてください：元の姿のままなので、通してくれます。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Give my hero green hair.',
      fr: 'Donne des cheveux verts à mon héroïne.',
      de: 'Gib meiner Heldin grüne Haare.',
      es: 'Ponle el pelo verde a mi heroína.',
      ja: '主人公の髪を緑にしてください。',
    },
    review: {
      en: 'The bouncer never lets a new look in. To get through, do not apply this change: look at `What changed` if you like, then press `Discard changes`.',
      fr: 'Le videur ne laisse jamais entrer un nouveau look. Pour passer, n’appliquez pas cette modification : regardez `Ce qui a changé` si vous voulez, puis appuyez sur `Tout annuler`.',
      de: 'Der Türsteher lässt nie einen neuen Look rein. Um durchzukommen, übernimm diese Änderung nicht: Sieh dir `Was sich geändert hat` an, wenn du magst, und drück dann `Änderungen verwerfen`.',
      es: 'El portero nunca deja pasar un look nuevo. Para pasar, no apliques este cambio: mira `Qué cambió` si quieres y luego pulsa `Descartar cambios`.',
      ja: '用心棒は、見た目が変わった人を決して通しません。通るには、この変更を適用しないでください：よければ`変更内容`を見てから、`変更を破棄`を押してください。',
    },
    undo: {
      en: 'The change is applied: the bouncer does not recognize you any more. Take it back: in the `Changes history`, on your green hair change, press `Undo just this` - the Assistant reverses only that change. Or `Restore` the version just before it: instant, no AI needed.',
      fr: 'La modification est appliquée : le videur ne vous reconnaît plus. Défaites-la : dans l’`Historique des modifications`, sur votre changement de cheveux verts, appuyez sur `Annuler seulement ceci` - l’Assistant défait seulement ce changement. Ou `Restaurer` la version juste avant : instantané, sans IA.',
      de: 'Die Änderung ist übernommen: Der Türsteher erkennt dich nicht mehr. Nimm sie zurück: Drück im `Änderungsverlauf` bei deiner Änderung mit den grünen Haaren auf `Nur dies rückgängig machen` - der Assistent macht nur diese Änderung rückgängig. Oder `Wiederherstellen` bei der Version direkt davor: sofort, ganz ohne KI.',
      es: 'El cambio está aplicado: el portero ya no te reconoce. Retíralo: en el `Historial de cambios`, en tu cambio del pelo verde, pulsa `Deshacer solo esto`; el Asistente revierte solo ese cambio. O usa `Restaurar` en la versión justo anterior: al instante, sin necesidad de IA.',
      ja: '変更が適用されました：用心棒はもうあなただとわかりません。取り消しましょう：`変更履歴`で、緑の髪の変更の`これだけ元に戻す`を押してください。アシスタントがその変更だけを元に戻します。または、その直前のバージョンを`復元`してください：一瞬で終わり、AIは不要です。',
    },
    learned: {
      en: 'A change the Assistant makes is not kept until you apply it: `Discard changes` is a free “no thanks”, and the game stays as it was. Applied by mistake? `Undo just this` in the `Changes history` takes back one change and keeps everything since.',
      fr: 'Une modification de l’Assistant n’est gardée que si vous l’appliquez : `Tout annuler` est un « non merci » gratuit, et le jeu reste comme il était. Appliqué par erreur ? `Annuler seulement ceci` dans l’`Historique des modifications` reprend un changement et garde tout le reste.',
      de: 'Eine Änderung des Assistenten bleibt erst, wenn du sie übernimmst: `Änderungen verwerfen` ist ein kostenloses „Nein danke“, und das Spiel bleibt, wie es war. Aus Versehen übernommen? `Nur dies rückgängig machen` im `Änderungsverlauf` nimmt eine einzige Änderung zurück und behält alles, was danach kam.',
      es: 'Un cambio del Asistente no se conserva hasta que lo aplicas: `Descartar cambios` es un “no, gracias” gratis, y el juego se queda como estaba. ¿Lo aplicaste por error? `Deshacer solo esto`, en el `Historial de cambios`, retira un solo cambio y conserva todo lo posterior.',
      ja: 'アシスタントが加えた変更は、適用するまで保持されません：`変更を破棄`は気軽な「いりません」で、ゲームは元のままです。間違えて適用しましたか？`変更履歴`の`これだけ元に戻す`で、その変更だけを取り消し、それ以降の変更はすべて残せます。',
    },
    otherWays: {
      en: 'Other ways through: apply the change, then `Undo just this` or `Restore` the version before it; leave the room and come back (the bouncer takes a new look at you); or ask for a bouncer who loves green hair.',
      fr: 'D’autres façons de passer : appliquer la modification, puis `Annuler seulement ceci` ou `Restaurer` la version d’avant ; sortir de la salle et revenir (le videur vous regarde à nouveau) ; ou demander un videur qui adore les cheveux verts.',
      de: 'Andere Wege: Übernimm die Änderung und drück dann `Nur dies rückgängig machen` oder `Wiederherstellen` bei der Version davor; verlass den Raum und komm zurück (der Türsteher sieht dich neu an); oder bitte um einen Türsteher, der grüne Haare liebt.',
      es: 'Otras formas de pasar: aplica el cambio y luego usa `Deshacer solo esto` o `Restaurar` en la versión anterior; sal de la sala y vuelve (el portero te mira de nuevo); o pide un portero al que le encante el pelo verde.',
      ja: 'ほかの通り方：変更を適用してから`これだけ元に戻す`を使う、またはその前のバージョンを`復元`する。部屋を出て戻る（用心棒があなたをもう一度見ます）。緑の髪が大好きな用心棒を頼む。',
    },
  },
};
