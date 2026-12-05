//==============================================================================
// Room 2 on screen (ROOMS[1] in ../rooms.ts): "The stone guardian". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const stoneGuardian: Room = {
  id: 'stone-guardian',
  title: { en: 'The stone guardian', fr: 'Le gardien de pierre' },
  learn: {
    en: 'Asking the Assistant to change the game - then looking at its change and applying it.',
    fr: 'Demander à l’Assistant de modifier le jeu - puis regarder sa modification et l’appliquer.',
  },
  terrain: [
    '..... ..... ..... .....', // y 0
    '..... ..... ..... .....', // y 1
    '..... ..... ..... .....', // y 2
    '..... ..... ..... ====.', // y 3
    '..... ..... ....= =====', // y 4
    '..... ..... ....= =====', // y 5
    '..... ..... ....= =====', // y 6
    '..... ..... ....= =:::=', // y 7
    '..... ..... ....: ::::=', // y 8
    '..... ..... ....: ::::=', // y 9
    '##### ##### ##### #####', // y 10
    '##### ##### ##### #####', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'tree', x: 3, y: 9 },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'A stone guardian blocks the shortcut to the show, and the roof is far too high to jump. Only one thing works here: ask the Assistant (the button at the top of the window) to take the statue away.',
        fr: 'Un gardien de pierre bloque le raccourci vers le concert, et le toit est bien trop haut pour sauter. Une seule chose marche ici : demander à l’Assistant (le bouton en haut de la fenêtre) d’enlever la statue.',
      },
    },
    { is: 'grass', x: 9, y: 9 },
    { is: 'flowers', x: 11, y: 9 },
    { is: 'bush', x: 13, y: 9 },
    { is: 'guardian', x: 14, y: 9 },
    { is: 'lantern', x: 16, y: 9 },
    { is: 'door', x: 17, y: 9 },
  ],
  doorTo: 2,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the statue: it blocks the only door, and no jump gets over the roof.',
        fr: 'Approchez-vous de la statue : elle bloque la seule porte, et aucun saut ne passe par-dessus le toit.',
      },
      check: 'blocked',
    },
    {
      text: {
        en: 'Connect an AI: the Assistant needs one to change the game.',
        fr: 'Connectez une IA : l’Assistant en a besoin pour modifier le jeu.',
      },
      check: 'ai',
      action: 'connect',
    },
    {
      text: {
        en: 'Open the Assistant with this button, at the top right of the window, and ask it to change this room, in your own words. Or let the game ask for you:',
        fr: 'Ouvrez l’Assistant avec ce bouton, en haut à droite de la fenêtre, et demandez-lui de changer cette salle, avec vos mots. Ou laissez le jeu demander pour vous :',
      },
      icon: 'assistant',
      check: 'asked',
      action: 'ask',
      note: {
        en: 'The Assistant needs some time to make a change. The more complex the request, the longer it takes: a minute or so for a small change like this one, several minutes for a big one.',
        fr: 'L’Assistant a besoin d’un peu de temps pour faire une modification. Plus la demande est complexe, plus c’est long : une minute environ pour une petite modification comme celle-ci, plusieurs minutes pour une grosse.',
      },
    },
    {
      text: {
        en: 'Look at the files that changed: the Assistant shows you its change before anything is kept. The room itself changes only once you apply it.',
        fr: 'Regardez les fichiers modifiés : l’Assistant vous montre sa modification avant que rien ne soit gardé. La salle ne change qu’une fois la modification appliquée.',
      },
      check: 'review',
      action: 'review',
    },
    {
      text: {
        en: 'Press `Apply changes`: the room comes back with your change.',
        fr: 'Appuyez sur `Appliquer` : la salle revient avec votre modification.',
      },
      check: 'applied',
    },
    {
      text: {
        en: 'Walk through the door.',
        fr: 'Passez la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "The stone guardian", remove the stone statue that blocks the door.',
      fr: 'Dans la salle « Le gardien de pierre », enlève la statue de pierre qui bloque la porte.',
    },
    learned: {
      en: 'You asked the Assistant for a change, checked it and applied it. Every Tweakable application changes this way: you ask, you check, you keep it.',
      fr: 'Vous avez demandé une modification à l’Assistant, vous l’avez vérifiée et appliquée. Toutes les applications Tweakable se modifient ainsi : vous demandez, vous vérifiez, vous gardez.',
    },
    otherWays: {
      en: 'Other ways to get through: stairs over the guardian, a guardian who steps aside, a hero who walks through stone. Any change that gets you to the door counts.',
      fr: 'D’autres façons de passer : un escalier par-dessus le gardien, un gardien qui s’écarte, une héroïne qui traverse la pierre. Toute modification qui vous mène à la porte compte.',
    },
  },
};
