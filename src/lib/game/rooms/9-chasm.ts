//==============================================================================
// Room 9 on screen (ROOMS[8] in ../rooms.ts): "The chasm". The format of a
// room - terrain, things, lights - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const chasm: Room = {
  id: 'chasm',
  title: { en: 'The chasm', fr: 'Le gouffre' },
  learn: {
    en: 'One change can reach the whole app: change a rule of the world, like gravity, and every room changes at once.',
    fr: 'Une seule modification peut toucher toute l’application : changez une règle du monde, comme la gravité, et toutes les salles changent d’un coup.',
  },
  /**
   * The orchestra pit, between the wings (left) and the stage (right): 7 tiles
   * wide (columns 6-12), and no floor at the bottom - a fall sends the hero
   * back to the start. Her best jump carries her about 4 tiles across, with the
   * gravity of rules.ts. The worm orchestra plays down in the pit.
   */
  wall: 'crimson',
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: ::::: :::::', // y 6
    '::::: ::::: ::::: :::::', // y 7
    '::::: ::::: ::::: :::::', // y 8
    '::::: ::::: ::::: :::::', // y 9
    '===== =:::: :::== =====', // y 10
    '===== =:::: :::== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 9, y: 1 },
    { is: 'garland', x: 15, y: 1 },
    { is: 'bandposter', x: 2, y: 5, look: 'singer' },
    {
      is: 'sign',
      x: 4,
      y: 9,
      text: {
        en: 'The orchestra pit. Mind the gap: nobody jumps that far - not with this gravity.',
        fr: 'La fosse d’orchestre. Attention au vide : personne ne saute aussi loin - pas avec cette gravité.',
      },
    },
    { is: 'orchestra', x: 9, y: 11 },
    { is: 'amp', x: 14, y: 9 },
    { is: 'amp', x: 15, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 9,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Try to jump over the orchestra pit: it is too wide.',
        fr: 'Essayez de sauter par-dessus la fosse d’orchestre : elle est trop large.',
      },
      check: 'jump',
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
        en: 'Think bigger than this room: ask the Assistant to change a rule of the world - gravity. Or:',
        fr: 'Voyez plus grand que cette salle : demandez à l’Assistant de changer une règle du monde - la gravité. Ou :',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes`: the room comes back with your change.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` : la salle revient avec votre modification.',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Float over the pit to the door.',
        fr: 'Flottez par-dessus la fosse jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make gravity like on the moon.',
      fr: 'Mets une gravité comme sur la Lune.',
    },
    learned: {
      en: 'You changed a rule of the world, not just this room: every room has moon gravity now. Go back to previous rooms to confirm that if you want! In the next room too, moon gravity comes with you - see what it does there. One rule, one line - and the whole game changed.',
      fr: 'Vous avez changé une règle du monde, pas seulement cette salle : toutes les salles ont maintenant la gravité de la Lune. Retournez dans les salles précédentes pour le vérifier si vous voulez ! Dans la salle suivante aussi, la gravité de la Lune vous suit - voyez ce qu’elle y change. Une règle, une ligne - et tout le jeu a changé.',
    },
    otherWays: {
      en: 'Other ways through: a bridge over the pit, a much longer jump, or a hero who runs much faster.',
      fr: 'D’autres façons de passer : un pont au-dessus de la fosse, un saut bien plus long, ou une héroïne qui court bien plus vite.',
    },
  },
};
