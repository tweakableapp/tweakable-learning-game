//==============================================================================
// Room 5 on screen (ROOMS[4] in ../rooms.ts): "The giant banner". The format of
// a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const giantBanner: Room = {
  id: 'giant-banner',
  title: { en: 'The giant banner', fr: 'La bannière géante' },
  learn: {
    en: 'The game’s screen can change too - its buttons and windows, not only the rooms.',
    fr: 'L’écran du jeu peut changer aussi - ses boutons et ses fenêtres, pas seulement les salles.',
  },
  /**
   * The obstacle here is NOT in this room's map: it is the concert poster, in a
   * real window of its own over the game while the player is in this room, its
   * close button out of order (its rules: src/lib/client/poster-window.ts;
   * GiantBanner.svelte opens it) - the interface can be changed too.
   */
  terrain: [
    '..... ..... ..... .....', // y 0
    '..... ..... ..... .....', // y 1
    '..... ..... ..... .....', // y 2
    '..... ..... ..... .....', // y 3
    '..... ..... ..... .....', // y 4
    '..... ..... ..... .....', // y 5
    '..... ..... ..... .....', // y 6
    '..... ..... ..... .....', // y 7
    '..... ..... ..... .....', // y 8
    '..... ...== ===.. .....', // y 9
    '##### ##### ##### #####', // y 10
    '##### ##### ##### #####', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'flowers', x: 3, y: 9 },
    {
      is: 'sign',
      x: 5,
      y: 9,
      text: {
        en: 'Tonight, right through that door: The Spaggs! Their poster is... a little big.',
        fr: 'Ce soir, juste derrière cette porte : The Spaggs ! Leur affiche est... un peu grande.',
      },
    },
    { is: 'lantern', x: 8, y: 8 },
    { is: 'mushroom', x: 10, y: 8 },
    { is: 'lantern', x: 12, y: 8 },
    { is: 'grass', x: 14, y: 9 },
    { is: 'tree', x: 15, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'concert' },
  ],
  doorTo: 5,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'The poster opened in a window of its own. Try its × close button: it is out of order - and the door will not open as long as the poster’s window is open.',
        fr: 'L’affiche s’est ouverte dans sa propre fenêtre. Essayez son bouton × de fermeture : il est hors service - et la porte ne s’ouvrira pas tant que la fenêtre de l’affiche est ouverte.',
      },
      check: 'tried',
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
        en: 'The poster’s window is part of the game’s screen - and the screen can change too. Ask the Assistant to fix it, your way: a close button that works, a smaller window, no poster... Or:',
        fr: 'La fenêtre de l’affiche fait partie de l’écran du jeu - et l’écran peut changer aussi. Demandez à l’Assistant de l’arranger, à votre façon : un bouton de fermeture qui marche, une fenêtre plus petite, pas d’affiche... Ou :',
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
        en: 'Close the poster, then walk to the door.',
        fr: 'Fermez l’affiche, puis marchez jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "The giant banner", make the close button of the poster’s window work.',
      fr: 'Dans la salle « La bannière géante », fais fonctionner le bouton pour fermer la fenêtre de l’affiche.',
    },
    learned: {
      en: 'You changed the game’s interface, not its world. Everything you see in a Tweakable application - screens, buttons, panels - can be changed by asking.',
      fr: 'Vous avez modifié l’interface du jeu, pas son monde. Tout ce que vous voyez dans une application Tweakable - écrans, boutons, panneaux - peut être modifié en le demandant.',
    },
    otherWays: {
      en: 'Other ways through: remove the banner, make it small in a corner, let Escape close it, or show it only once.',
      fr: 'D’autres façons de passer : enlever la bannière, la rendre petite dans un coin, la fermer avec Échap, ou ne la montrer qu’une fois.',
    },
  },
};
