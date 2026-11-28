//==============================================================================
// Room 1 on screen (ROOMS[0] in ../rooms.ts): "Welcome to Tweak Quest". The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts. Each terrain row ends with its row number (y), the y of the
// things.
//==============================================================================

import type { Room } from '../rooms';

export const wakeUp: Room = {
  id: 'wake-up',
  title: { en: 'Welcome to Tweak Quest', fr: 'Bienvenue dans Tweak Quest' },
  learn: {
    en: 'Getting around: walking, jumping, reading the signs - and where the Assistant is.',
    fr: 'Vous déplacer : marcher, sauter, lire les panneaux - et trouver l’Assistant.',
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
      },
      check: 'walk',
    },
    {
      text: {
        en: 'Read the sign: walk up to it, and its words appear.',
        fr: 'Lisez le panneau : approchez-vous, et ses mots apparaissent.',
      },
      check: 'sign',
    },
    {
      text: {
        en: 'Jump with Space (or ↑). Hold it longer to jump higher.',
        fr: 'Sautez avec Espace (ou ↑). Gardez-la enfoncée pour sauter plus haut.',
      },
      check: 'jump',
    },
    {
      text: {
        en: 'Climb the floating stones up to the mushroom, and stand still on it.',
        fr: 'Grimpez sur les pierres flottantes jusqu’au champignon, et restez immobile dessus.',
      },
      check: 'music',
    },
    {
      text: {
        en: 'Find the Assistant: this button, at the top right of the window. In the next rooms, you ask it to change the game.',
        fr: 'Trouvez l’Assistant : ce bouton, en haut à droite de la fenêtre. Dans les prochaines salles, vous lui demandez de modifier le jeu.',
      },
      icon: 'assistant',
    },
    {
      text: {
        en: 'Walk into the door: on to the next room.',
        fr: 'Entrez dans la porte : en route vers la salle suivante.',
      },
      check: 'door',
    },
  ],
  doorTo: 1,
};
