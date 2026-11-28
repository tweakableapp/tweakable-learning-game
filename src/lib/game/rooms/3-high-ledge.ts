//==============================================================================
// Room 3 on screen (ROOMS[2] in ../rooms.ts): "The high ledge". The format of a
// room - terrain, things, lights - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const highLedge: Room = {
  id: 'high-ledge',
  title: { en: 'The high ledge', fr: 'La haute corniche' },
  learn: {
    en: 'There are many ways to ask for the same thing - and the Assistant can change how the app/game works, not only what is in it.',
    fr: 'Il y a plusieurs façons de demander la même chose - et l’Assistant peut changer le fonctionnement de l’application/du jeu, pas seulement ce qu’il contient.',
  },
  terrain: [
    '..... ..... ..... .....', // y 0
    '..... ..... ..... .....', // y 1
    '..... ..... ..... .....', // y 2
    '..... ..... ..... .....', // y 3
    '..... ..... ..... .....', // y 4
    '..... ..... ....# #####', // y 5
    '..... ..... ....# #####', // y 6
    '..... ..... ....# #####', // y 7
    '..... ..... ....# #####', // y 8
    '..... ..... ....# #####', // y 9
    '##### ##### ##### #####', // y 10
    '##### ##### ##### #####', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'grass', x: 15, y: 4 },
    { is: 'lantern', x: 16, y: 4 },
    { is: 'door', x: 18, y: 4 },
    {
      is: 'sign',
      x: 5,
      y: 9,
      text: {
        en: 'The road to the show goes on through that door up there, far too high to jump. Ask the Assistant for a way up - any way you like: stairs, a higher jump, something else entirely.',
        fr: 'La route du concert continue par cette porte là-haut, bien trop haut pour sauter. Demandez à l’Assistant un moyen d’y monter - celui que vous voulez : un escalier, un saut plus haut, ou tout autre chose.',
      },
    },
    { is: 'grass', x: 9, y: 9 },
    { is: 'tree', x: 11, y: 9 },
    { is: 'flowers', x: 13, y: 9 },
    { is: 'rock', x: 12, y: 9 },
  ],
  doorTo: 3,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Jump at the ledge: even your best jump stops halfway up.',
        fr: 'Sautez vers la corniche : même votre meilleur saut s’arrête à mi-hauteur.',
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
        en: 'Ask the Assistant for a way up, your way: stairs, a ladder, a higher jump... There is no single right request. Or let the game ask for you - pick one of these three:',
        fr: 'Demandez à l’Assistant un moyen de monter, à votre façon : un escalier, une échelle, un saut plus haut... Il n’y a pas une seule bonne demande. Ou laissez le jeu demander pour vous - choisissez l’une de ces trois :',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'This one can take longer than the statue: a way up often changes how the game works, not only what is in the room, and the Assistant may even try it first in a temporary copy of the game. Then look at what changed and press `Apply changes`: the room comes back with your change.',
        fr: 'Celle-ci peut prendre plus de temps que la statue : un moyen de monter change souvent le fonctionnement du jeu, pas seulement ce que contient la salle, et l’Assistant peut même l’essayer d’abord dans une copie temporaire du jeu. Puis regardez ce qui a changé et appuyez sur `Appliquer` : la salle revient avec votre modification.',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Climb up to the door.',
        fr: 'Montez jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "The high ledge", add stairs that lead up to the door.',
      fr: 'Dans la salle « La haute corniche », ajoute un escalier qui monte jusqu’à la porte.',
    },
    otherAsks: [
      {
        en: 'In the room "The high ledge", add a ladder up to the door that the hero climbs with the up arrow.',
        fr: 'Dans la salle « La haute corniche », ajoute une échelle jusqu’à la porte, que l’héroïne grimpe avec la flèche du haut.',
      },
      {
        en: 'In the room "The high ledge", add a trampoline in front of the ledge that bounces the hero up to the door.',
        fr: 'Dans la salle « La haute corniche », ajoute un trampoline devant la corniche, qui fait rebondir l’héroïne jusqu’à la porte.',
      },
    ],
    learned: {
      en: 'You described what you wanted in your own words, and the Assistant found how to make it happen. There is never one right way to ask.',
      fr: 'Vous avez décrit ce que vous vouliez avec vos mots, et l’Assistant a trouvé comment le réaliser. Il n’y a jamais une seule bonne façon de demander.',
    },
    otherWays: {
      en: 'Other ways up: a higher jump (a rule of the whole world - it stays for the next rooms), a ladder, a trampoline, a floating platform, a lower ledge.',
      fr: 'D’autres façons de monter : un saut plus haut (une règle de tout le monde - elle reste pour les salles suivantes), une échelle, un trampoline, une plateforme flottante, une corniche plus basse.',
    },
  },
};
