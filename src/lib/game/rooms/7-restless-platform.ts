//==============================================================================
// Room 7 on screen (ROOMS[6] in ../rooms.ts): "The restless platform". The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts. Each terrain row ends with its row number (y), the y of the
// things.
//==============================================================================

import type { Room } from '../rooms';

export const restlessPlatform: Room = {
  id: 'restless-platform',
  title: { en: 'The restless platform', fr: 'La plateforme agitée' },
  learn: {
    en: 'Going on in the same chat: the Assistant remembers what you asked before.',
    fr: 'Continuer dans la même conversation : l’Assistant se souvient de ce que vous avez demandé.',
  },
  /**
   * Under the stage. The stage (the stone block on the right) is far too high
   * to jump to; the roadies' gear lift (columns 11-12) would carry the hero up
   * to it, but it is jammed - and its motor is stuck on full speed.
   */
  wall: 'brick',
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: :::== =====', // y 4
    '::::: ::::: :::== =====', // y 5
    '::::: ::::: :::== =====', // y 6
    '::::: ::::: :::== =====', // y 7
    '::::: ::::: :::== =====', // y 8
    '::::: ::::: :::== =====', // y 9
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 9, y: 1 },
    { is: 'bandposter', x: 4, y: 5 },
    { is: 'bandposter', x: 8, y: 4, look: 'singer' },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'The roadies’ gear lift: up to the stage. JAMMED!',
        fr: 'Le monte-charge des roadies : vers la scène. BLOQUÉ !',
      },
    },
    { is: 'amp', x: 8, y: 9 },
    { is: 'amp', x: 9, y: 9 },
    { is: 'lift', x: 11, y: 9, top: 3, moving: false, speed: 400 },
    { is: 'door', x: 17, y: 3, look: 'concert' },
  ],
  doorTo: 7,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Step onto the roadies’ gear lift: it is jammed.',
        fr: 'Montez sur le monte-charge des roadies : il est bloqué.',
      },
      check: 'lift',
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
        en: 'Ask the Assistant to make it move. Or:',
        fr: 'Demandez à l’Assistant de le faire bouger. Ou :',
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
        en: 'Too fast to ride? Tell the Assistant, in the same chat - no need to say which lift, it remembers. Then apply its change. Or:',
        fr: 'Trop rapide pour monter dessus ? Dites-le à l’Assistant, dans la même conversation - pas besoin de dire quel monte-charge, il s’en souvient. Puis appliquez sa modification. Ou :',
      },
      check: 'applied-again',
      action: 'followUp',
    },
    {
      text: {
        en: 'Ride the lift up to the door.',
        fr: 'Montez avec le monte-charge jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make the lift move.',
      fr: 'Fais bouger le monte-charge.',
    },
    followUp: {
      text: {
        en: 'Too fast to ride? Tell the Assistant, in the same chat - no need to say which lift, it remembers:',
        fr: 'Trop rapide pour monter dessus ? Dites-le à l’Assistant, dans la même conversation - pas besoin de dire quel monte-charge, il s’en souvient :',
      },
      ask: {
        en: 'It’s too fast. Make it slower, so I can ride it.',
        fr: 'C’est trop rapide. Ralentis-le, pour que je puisse monter dessus.',
      },
    },
    learned: {
      en: 'The Assistant remembers your conversation: “slower” was enough - no need to say again which lift. Start a New chat when you change topic: its answers stay sharp, and cost less.',
      fr: 'L’Assistant se souvient de votre conversation : « plus lent » a suffi - pas besoin de redire quel monte-charge. Commencez une Nouvelle conversation quand vous changez de sujet : ses réponses restent précises, et coûtent moins cher.',
    },
    otherWays: {
      en: 'Other ways through: stairs up to the stage, a much higher jump, or a lift that waits for you at the top.',
      fr: 'D’autres façons de passer : un escalier jusqu’à la scène, un saut bien plus haut, ou un monte-charge qui vous attend en haut.',
    },
  },
};
