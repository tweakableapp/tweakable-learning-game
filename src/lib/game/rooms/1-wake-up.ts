//==============================================================================
// Room 1 on screen (ROOMS[0] in ../rooms.ts): "Welcome to Tweak Quest". The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts. Each terrain row ends with its row number (y), the y of the
// things.
//==============================================================================

import type { Room } from '../rooms';

export const wakeUp: Room = {
  id: 'wake-up',
  title: {
    en: 'Welcome to Tweak Quest',
    fr: 'Bienvenue dans Tweak Quest',
    de: 'Willkommen bei Tweak Quest',
    es: 'Te damos la bienvenida a Tweak Quest',
    ja: 'Tweak Questへようこそ',
  },
  learn: {
    en: 'Getting around: walking, jumping, reading the signs - and where the Assistant is.',
    fr: 'Vous déplacer : marcher, sauter, lire les panneaux - et trouver l’Assistant.',
    de: 'Sich zurechtfinden: gehen, springen, die Schilder lesen - und wo der Assistent ist.',
    es: 'Moverse: caminar, saltar, leer los carteles y saber dónde está el Asistente.',
    ja: '移動のしかた：歩く、ジャンプする、看板を読む、そしてアシスタントの場所。',
  },
  terrain: [
    '..... ..... ..... .....', // y 0
    '..... ..... ..... .....', // y 1
    '..... ..... ..... .....', // y 2
    '..... ..... ..... .....', // y 3
    '..... ..... ..... .....', // y 4
    '..... ..... ..==. .....', // y 5
    '..... ..... ..... .....', // y 6
    '..... ..=== ..... .....', // y 7
    '..... ..... ..... .....', // y 8
    '..... ..... ..... .....', // y 9
    '##### ##### ##### #####', // y 10
    '##### ##### ##### #####', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'mushroom', x: 12, y: 4 },
    { is: 'grass', x: 8, y: 6 },
    { is: 'tree', x: 3, y: 9 },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: '♪ The Spaggs ♪ play tonight, and their guitarist is late - that is you! Use the arrow keys to walk, and Space to jump. Walk into the door to go on.',
        fr: '♪ The Spaggs ♪ jouent ce soir, et leur guitariste est en retard - c’est vous ! Utilisez les flèches pour marcher, et Espace pour sauter. Entrez dans la porte pour continuer.',
        de: '♪ The Spaggs ♪ spielen heute Abend, und ihre Gitarristin kommt zu spät - das bist du! Geh mit den Pfeiltasten und spring mit Space. Geh durch die Tür, um weiterzukommen.',
        es: '♪ The Spaggs ♪ tocan esta noche, y su guitarrista llega tarde: ¡esa eres tú! Usa las flechas para caminar y la tecla Space para saltar. Entra por la puerta para seguir.',
        ja: '今夜は♪ The Spaggs ♪のライブです。なのに、ギタリストが遅刻しています。それはあなたです！矢印キーで歩き、Spaceでジャンプします。ドアに入ると先へ進めます。',
      },
    },
    { is: 'grass', x: 8, y: 9 },
    { is: 'flowers', x: 10, y: 9 },
    { is: 'rock', x: 13, y: 9 },
    { is: 'lantern', x: 15, y: 9 },
    { is: 'door', x: 18, y: 9 },
  ],
  /**
   * The room guide's steps (the game ticks each one as the hero does it; the
   * Assistant's button, the player ticks).
   */
  steps: [
    {
      text: {
        en: 'Walk with the arrow keys ← →.',
        fr: 'Marchez avec les flèches ← →.',
        de: 'Geh mit den Pfeiltasten ← →.',
        es: 'Camina con las flechas ← →.',
        ja: '矢印キー（← →）で歩きます。',
      },
      check: 'walk',
    },
    {
      text: {
        en: 'Read the sign: walk up to it, and its words appear.',
        fr: 'Lisez le panneau : approchez-vous, et ses mots apparaissent.',
        de: 'Lies das Schild: Geh hin, und sein Text erscheint.',
        es: 'Lee el cartel: acércate y aparecerán sus palabras.',
        ja: '看板を読んでください：近づくと、書かれている言葉が表示されます。',
      },
      check: 'sign',
    },
    {
      text: {
        en: 'Jump with Space (or ↑). Hold it longer to jump higher.',
        fr: 'Sautez avec Espace (ou ↑). Gardez-la enfoncée pour sauter plus haut.',
        de: 'Spring mit Space (oder ↑). Halte länger gedrückt, um höher zu springen.',
        es: 'Salta con Space (o ↑). Mantenlo pulsado más tiempo para saltar más alto.',
        ja: 'Space（または↑）でジャンプします。長く押すほど高く跳べます。',
      },
      check: 'jump',
    },
    {
      text: {
        en: 'Climb the floating stones up to the mushroom, and stand still on it.',
        fr: 'Grimpez sur les pierres flottantes jusqu’au champignon, et restez immobile dessus.',
        de: 'Klettere über die schwebenden Steine hinauf zum Pilz und bleib still darauf stehen.',
        es: 'Sube por las piedras flotantes hasta la seta y quédate quieta encima.',
        ja: '浮かんでいる石を登ってキノコまで行き、その上でじっと立っていてください。',
      },
      check: 'music',
    },
    {
      text: {
        en: 'Find the Assistant: this button, at the top right of the window. In the next rooms, you ask it to change the game.',
        fr: 'Trouvez l’Assistant : ce bouton, en haut à droite de la fenêtre. Dans les prochaines salles, vous lui demandez de modifier le jeu.',
        de: 'Finde den Assistenten: diesen Knopf oben rechts im Fenster. In den nächsten Räumen bittest du ihn, das Spiel zu ändern.',
        es: 'Encuentra el Asistente: este botón, arriba a la derecha de la ventana. En las próximas salas, le pedirás que cambie el juego.',
        ja: 'アシスタントを見つけてください：ウィンドウの右上にあるこのボタンです。次の部屋からは、アシスタントにゲームの変更を頼みます。',
      },
      icon: 'assistant',
    },
    {
      text: {
        en: 'Walk into the door: on to the next room.',
        fr: 'Entrez dans la porte : en route vers la salle suivante.',
        de: 'Geh durch die Tür: weiter zum nächsten Raum.',
        es: 'Entra por la puerta: a la siguiente sala.',
        ja: 'ドアに入ってください：次の部屋へ進みます。',
      },
      check: 'door',
    },
  ],
  doorTo: 1,
};
