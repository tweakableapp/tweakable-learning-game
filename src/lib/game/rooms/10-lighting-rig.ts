//==============================================================================
// Room 10 on screen (ROOMS[9] in ../rooms.ts): "The lighting rig". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const lightingRig: Room = {
  id: 'lighting-rig',
  title: {
    en: 'The lighting rig',
    fr: 'Les projecteurs',
    de: 'Das Lichtrig',
    es: 'La estructura de luces',
    ja: '照明リグ',
  },
  learn: {
    en: 'Taking a change back yourself: `Restore` an earlier version in the `Changes history` - no AI, no cost.',
    fr: 'Revenir en arrière vous-même : `Restaurer` une version précédente dans l’`Historique des modifications` - sans IA, sans frais.',
    de: 'Eine Änderung selbst zurücknehmen: eine frühere Version im `Änderungsverlauf` mit `Wiederherstellen` zurückholen - ohne KI, ohne Kosten.',
    es: 'Deshacer un cambio por tu cuenta: `Restaurar` una versión anterior en el `Historial de cambios`, sin IA y sin coste.',
    ja: '自分で変更を取り消すこと：`変更履歴`で以前のバージョンを`復元`する（AIなし、コストなし）。',
  },
  /**
   * Stage left, the last step before the show. The stage (columns 7-19,
   * standing row 6) is 4 tiles above the wings: too high for her jump with the
   * gravity of rules.ts. Over it hangs the lighting rig - hot spotlights (see
   * "Hot lights" in rules.ts) - and two trapdoors are open in the stage floor
   * (columns 10-12 and 15-17, a fall = back to her mark). With normal gravity
   * her highest jump from the stage floor keeps her head out of the heat (by
   * about 5 pixels: nothing on the stage to climb onto); with a much weaker
   * gravity even her shortest hop floats her up into it. Her mark (the X on the
   * stage front) is where she starts again, once she has stood on it.
   */
  wall: 'navy',
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: ::::: :::::', // y 6
    '::::: ::=== :::== :::==', // y 7
    '::::: ::=== :::== :::==', // y 8
    '::::: ::=== :::== :::==', // y 9
    '::::: ::=== :::== :::==', // y 10
    '===== ===== :::== :::==', // y 11
  ],
  start: { x: 1, y: 10 },
  things: [
    { is: 'bandposter', x: 2, y: 7, look: 'shades' },
    {
      is: 'sign',
      x: 4,
      y: 10,
      text: {
        en: 'Stage left. The stairs are gone for the show and the trapdoors are open - and mind the rig: those spotlights are HOT.',
        fr: 'Côté cour. L’escalier est rangé pour le concert et les trappes sont ouvertes - et attention aux projecteurs : ils sont BRÛLANTS.',
        de: 'Linke Bühnenseite. Die Treppe ist für die Show weg und die Falltüren sind offen - und Vorsicht mit dem Rig: Diese Scheinwerfer sind HEISS.',
        es: 'Lado izquierdo del escenario. Han quitado las escaleras para el concierto y las trampillas están abiertas. Y cuidado con la estructura de luces: esos focos QUEMAN.',
        ja: 'ステージの左手です。本番のために階段は撤去され、落とし戸は開いています。照明リグにも注意してください：あのスポットライトは本当に熱いです！',
      },
    },
    { is: 'spotlight', x: 6, y: 1 },
    { is: 'spotlight', x: 8, y: 1 },
    { is: 'spotlight', x: 10, y: 1 },
    { is: 'spotlight', x: 12, y: 1 },
    { is: 'spotlight', x: 14, y: 1 },
    { is: 'spotlight', x: 16, y: 1 },
    { is: 'spotlight', x: 18, y: 1 },
    { is: 'mark', x: 8, y: 6 },
    { is: 'door', x: 18, y: 6, look: 'backstage' },
  ],
  doorTo: 10,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Get up on the stage, onto your mark (the X). Too high to jump? Room 9’s moon gravity is not on here (you came straight to this room, or got past room 9 another way): ask for it.',
        fr: 'Montez sur la scène, sur votre marque (le X). Trop haut pour sauter ? La gravité de la Lune de la salle 9 n’est pas là (vous êtes arrivé ici directement, ou avez passé la salle 9 autrement) : demandez-la.',
        de: 'Steig auf die Bühne, auf deine Markierung (das X). Zu hoch zum Springen? Die Mondschwerkraft aus Raum 9 ist hier nicht an (du bist direkt in diesen Raum gekommen oder anders an Raum 9 vorbei): Bitte darum.',
        es: 'Sube al escenario, a tu marca (la X). ¿Demasiado alto para saltar? La gravedad lunar de la sala 9 no está activada aquí (viniste directamente a esta sala o superaste la sala 9 de otra forma): pídela.',
        ja: 'ステージに上がって、自分の立ち位置（X）に立ってください。高すぎて跳べませんか？ここでは部屋9の月の重力が有効になっていません（この部屋に直接来たか、別の方法で部屋9を抜けたため）：アシスタントに頼んでください。',
      },
      whenReachable: {
        en: 'Jump up onto the stage, onto your mark (the X): moon gravity is still on - it floats you up there.',
        fr: 'Sautez sur la scène, sur votre marque (le X) : la gravité de la Lune est toujours là - elle vous fait flotter jusqu’en haut.',
        de: 'Spring hinauf auf die Bühne, auf deine Markierung (das X): Die Mondschwerkraft ist noch an - sie lässt dich hinaufschweben.',
        es: 'Salta al escenario, a tu marca (la X): la gravedad lunar sigue activada y te hace flotar hasta arriba.',
        ja: 'ステージの上、自分の立ち位置（X）までジャンプしてください：月の重力がまだ有効なので、ふわりと上まで浮かび上がれます。',
      },
      check: 'mark',
      action: 'ask',
    },
    {
      text: {
        en: 'Hop toward the door: the hot lights scorch you - every hop floats you into them.',
        fr: 'Sautez vers la porte : les projecteurs vous brûlent - chaque saut vous fait flotter jusqu’à eux.',
        de: 'Hüpf zur Tür: Die heißen Scheinwerfer verbrennen dich - jeder Hüpfer lässt dich zu ihnen hinaufschweben.',
        es: 'Salta hacia la puerta: las luces calientes te queman; cada salto te hace flotar hasta ellas.',
        ja: 'ドアに向かってジャンプしてください：熱いライトに焼かれます。ジャンプするたびに、ライトまで浮かび上がってしまいます。',
      },
      check: 'scorched',
    },
    {
      text: {
        en: 'Take the change back yourself - no AI, no cost:',
        fr: 'Revenez en arrière vous-même - sans IA, sans frais :',
        de: 'Nimm die Änderung selbst zurück - ohne KI, ohne Kosten:',
        es: 'Deshaz el cambio por tu cuenta, sin IA y sin coste:',
        ja: '変更は自分で取り消してください（AIなし、コストなし）：',
      },
      check: 'safe',
      action: 'history',
    },
    {
      text: {
        en: 'Hop under the lights to the door.',
        fr: 'Sautez sous les projecteurs jusqu’à la porte.',
        de: 'Hüpf unter den Scheinwerfern hindurch zur Tür.',
        es: 'Salta bajo las luces hasta la puerta.',
        ja: '照明の下をジャンプして、ドアまで行ってください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make gravity like on the moon.',
      fr: 'Mets une gravité comme sur la Lune.',
      de: 'Mach die Schwerkraft wie auf dem Mond.',
      es: 'Haz que la gravedad sea como la de la Luna.',
      ja: '重力を月のようにしてください。',
    },
    history: {
      en: 'Once she is on her mark: open the `Changes history` and press `Restore` on the version just BEFORE the gravity change (the row under it, or your “Before the show” save point). She starts again on her mark, with normal gravity.',
      fr: 'Une fois sur sa marque : ouvrez l’`Historique des modifications` et appuyez sur `Restaurer` sur la version juste AVANT le changement de gravité (la ligne en dessous, ou votre point de sauvegarde « Avant le concert »). Elle repart de sa marque, avec la gravité normale.',
      de: 'Sobald sie auf ihrer Markierung steht: Öffne den `Änderungsverlauf` und drück `Wiederherstellen` bei der Version direkt VOR der Schwerkraft-Änderung (die Zeile darunter oder dein Speicherpunkt „Vor der Show“). Sie fängt wieder auf ihrer Markierung an, mit normaler Schwerkraft.',
      es: 'Cuando esté en su marca: abre el `Historial de cambios` y pulsa `Restaurar` en la versión justo ANTES del cambio de gravedad (la fila de debajo, o tu punto de guardado “Antes del concierto”). Vuelve a empezar en su marca, con la gravedad normal.',
      ja: '主人公が立ち位置に着いたら：`変更履歴`を開き、重力を変更する直前のバージョン（そのすぐ下の行、または「ライブの前」のセーブポイント）で`復元`を押してください。主人公は通常の重力で、立ち位置から再スタートします。',
    },
    undo: {
      en: 'Scorched! With this gravity, every hop floats her into the hot lights. Take the change back yourself - no AI, no cost: in the `Changes history`, press `Restore` on the version just before the gravity change (or on your “Before the show” save point). She starts again on her mark.',
      fr: 'Brûlée ! Avec cette gravité, chaque saut la fait flotter jusqu’aux projecteurs. Revenez en arrière vous-même - sans IA, sans frais : dans l’`Historique des modifications`, appuyez sur `Restaurer` sur la version juste avant le changement de gravité (ou sur votre point de sauvegarde « Avant le concert »). Elle repart de sa marque.',
      de: 'Verbrannt! Mit dieser Schwerkraft lässt jeder Hüpfer sie in die heißen Scheinwerfer schweben. Nimm die Änderung selbst zurück - ohne KI, ohne Kosten: Drück im `Änderungsverlauf` auf `Wiederherstellen` bei der Version direkt vor der Schwerkraft-Änderung (oder bei deinem Speicherpunkt „Vor der Show“). Sie fängt wieder auf ihrer Markierung an.',
      es: '¡Chamuscada! Con esta gravedad, cada salto la hace flotar hasta las luces calientes. Deshaz el cambio por tu cuenta, sin IA y sin coste: en el `Historial de cambios`, pulsa `Restaurar` en la versión justo antes del cambio de gravedad (o en tu punto de guardado “Antes del concierto”). Vuelve a empezar en su marca.',
      ja: 'アチチ！この重力では、ジャンプするたびに主人公が熱いライトまでふわりと浮かんでしまいます。変更は自分で取り消してください（AIなし、コストなし）：`変更履歴`で、重力を変える直前のバージョン（または「ライブの前」のセーブポイント）の`復元`を押してください。主人公は立ち位置からやり直します。',
    },
    learned: {
      en: 'You took a change back yourself: `Restore` put the whole game back to an earlier version - instantly, free, no AI. And nothing was lost: the version with moon gravity is still in the `Changes history`, one `Restore` away.',
      fr: 'Vous avez fait marche arrière vous-même : `Restaurer` a remis tout le jeu dans une version précédente - instantané, gratuit, sans IA. Et rien n’est perdu : la version avec la gravité de la Lune est toujours dans l’`Historique des modifications`, à un `Restaurer` près.',
      de: 'Du hast eine Änderung selbst zurückgenommen: `Wiederherstellen` hat das ganze Spiel auf eine frühere Version zurückgesetzt - sofort, kostenlos, ohne KI. Und nichts ging verloren: Die Version mit Mondschwerkraft ist noch im `Änderungsverlauf`, nur ein `Wiederherstellen` entfernt.',
      es: 'Retiraste un cambio tú misma: `Restaurar` devolvió todo el juego a una versión anterior, al instante, gratis, sin IA. Y no se perdió nada: la versión con gravedad lunar sigue en el `Historial de cambios`, a un `Restaurar` de distancia.',
      ja: '変更を自分で取り消しました：`復元`で、ゲーム全体が以前のバージョンに戻りました。一瞬で、無料で、AIなしです。しかも何も失われていません：月の重力のバージョンは今も`変更履歴`に残っていて、`復元`ひとつで戻せます。',
    },
    otherWays: {
      en: 'Other ways through: ask the Assistant to put gravity back to normal, to cool the lights down, or to close the trapdoors - or stairs up to the stage, and no floating at all.',
      fr: 'D’autres façons de passer : demander à l’Assistant de remettre la gravité normale, de refroidir les projecteurs ou de fermer les trappes - ou un escalier jusqu’à la scène, et pas de flottement du tout.',
      de: 'Andere Wege: Bitte den Assistenten, die Schwerkraft wieder normal zu machen, die Scheinwerfer abzukühlen oder die Falltüren zu schließen - oder bitte um eine Treppe zur Bühne und gar kein Schweben.',
      es: 'Otras formas de pasar: pídele al Asistente que vuelva a poner la gravedad normal, que enfríe las luces o que cierre las trampillas, o pide unas escaleras hasta el escenario, sin flotar en absoluto.',
      ja: 'ほかの通り方：重力を元に戻す、照明を冷ます、落とし戸を閉じるよう、アシスタントに頼む。または、ステージまでの階段を作って、まったく浮かないようにする。',
    },
  },
};
