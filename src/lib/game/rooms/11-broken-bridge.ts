//==============================================================================
// Room 11 on screen (ROOMS[10] in ../rooms.ts): "The broken bridge". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const brokenBridge: Room = {
  id: 'broken-bridge',
  title: { en: 'The broken bridge', fr: 'Le pont cassé' },
  learn: {
    en: 'Reporting a bug in your own words to the Assistant - and showing it with a screenshot.',
    fr: 'Signaler un bogue à l’Assistant avec vos mots - et le montrer avec une capture d’écran.',
  },
  /**
   * In front of the stage: a wooden bridge over the worm crowd, from the wings
   * (left) to the door (right), under the Wall of Sound - stacks of speakers
   * hanging so low that there is no room to jump on the bridge.
   */
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: ::::: :::::', // y 6
    '===== ::::: ::::: =====', // y 7
    '===== ::::: ::::: =====', // y 8
    '===== ::::: ::::: =====', // y 9
    '===== ::::: ::::: =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 6 },
  things: [
    { is: 'bandposter', x: 2, y: 3, look: 'singer' },
    {
      is: 'sign',
      x: 3,
      y: 6,
      text: {
        en: 'The bridge to the front of the stage. Mind your head: the Wall of Sound hangs low - no jumping!',
        fr: 'Le pont vers l’avant-scène. Attention à la tête : le mur d’enceintes pend bas - pas de saut !',
      },
    },
    { is: 'speakers', x: 5, y: 5 },
    { is: 'speakers', x: 7, y: 5 },
    { is: 'speakers', x: 9, y: 5 },
    { is: 'speakers', x: 11, y: 5 },
    { is: 'speakers', x: 13, y: 5 },
    { is: 'bridge', x: 5, y: 6, planks: 5 },
    { is: 'crowd', x: 6, y: 10 },
    { is: 'crowd', x: 9, y: 10 },
    { is: 'crowd', x: 12, y: 10 },
    { is: 'door', x: 18, y: 6, look: 'backstage' },
  ],
  doorTo: 11,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Try to walk across the bridge to the door.',
        fr: 'Essayez de traverser le pont jusqu’à la porte.',
      },
      whenDone: {
        en: 'Try to walk across the bridge: she fell through a plank that looks fine!',
        fr: 'Essayez de traverser le pont : elle est passée à travers une planche qui a l’air solide !',
      },
      check: 'fell',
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
        en: 'That is a bug. Show it to the Assistant with a screenshot, and tell it what happens, in your own words - you do not need to know why.',
        fr: 'C’est un bogue. Montrez-le à l’Assistant avec une capture d’écran, et dites-lui ce qui se passe, avec vos mots - pas besoin de savoir pourquoi.',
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
        en: 'Walk across to the door.',
        fr: 'Traversez jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Something is wrong with the bridge: I fell through it. Please fix it.',
      fr: 'Quelque chose ne va pas avec le pont : je passe à travers. Corrige-le, s’il te plaît.',
    },
    screenshot: {
      en: 'This button opens the Assistant: there, click its camera button, beside the paperclip (in a terminal: “Screenshot”, at the top). You see the picture first; then it goes with your message.',
      fr: 'Ce bouton ouvre l’Assistant : là, cliquez sur son bouton appareil photo, à côté du trombone (dans un terminal : « Capture », en haut). Vous voyez l’image d’abord ; elle part ensuite avec votre message.',
    },
    learned: {
      en: 'You told the Assistant WHAT goes wrong, not how to fix it - and a screenshot shows it exactly what you see. It found the cause in the game’s code: a bug. It may even have played its own throwaway copy of the game, to see it happen and to check its fix.',
      fr: 'Vous avez dit à l’Assistant CE QUI ne va pas, pas comment le corriger - et une capture d’écran lui montre exactement ce que vous voyez. Il a trouvé la cause dans le code du jeu : un bogue. Il a peut-être même joué sa propre copie jetable du jeu, pour le voir arriver et vérifier sa correction.',
    },
    otherWays: {
      en: 'Other ways through: ask for the speakers to hang higher (then she can jump over the hole), or for a step under the plank - any change that gets her across counts.',
      fr: 'D’autres façons de passer : demander que les enceintes pendent plus haut (elle peut alors sauter par-dessus le trou), ou une marche sous la planche - toute modification qui la fait traverser compte.',
    },
  },
};
