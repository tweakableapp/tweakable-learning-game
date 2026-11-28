//==============================================================================
// Room 10 on screen (ROOMS[9] in ../rooms.ts): "The lighting rig". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const lightingRig: Room = {
  id: 'lighting-rig',
  title: { en: 'The lighting rig', fr: 'Les projecteurs' },
  learn: {
    en: 'Taking a change back yourself: `Restore` an earlier version in the `Changes history` - no AI, no cost.',
    fr: 'Revenir en arrière vous-même : `Restaurer` une version précédente dans l’`Historique des modifications` - sans IA, sans frais.',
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
      },
      whenReachable: {
        en: 'Jump up onto the stage, onto your mark (the X): moon gravity is still on - it floats you up there.',
        fr: 'Sautez sur la scène, sur votre marque (le X) : la gravité de la Lune est toujours là - elle vous fait flotter jusqu’en haut.',
      },
      check: 'mark',
      action: 'ask',
    },
    {
      text: {
        en: 'Hop toward the door: the hot lights scorch you - every hop floats you into them.',
        fr: 'Sautez vers la porte : les projecteurs vous brûlent - chaque saut vous fait flotter jusqu’à eux.',
      },
      check: 'scorched',
    },
    {
      text: {
        en: 'Take the change back yourself - no AI, no cost:',
        fr: 'Revenez en arrière vous-même - sans IA, sans frais :',
      },
      check: 'safe',
      action: 'history',
    },
    {
      text: {
        en: 'Hop under the lights to the door.',
        fr: 'Sautez sous les projecteurs jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make gravity like on the moon.',
      fr: 'Mets une gravité comme sur la Lune.',
    },
    history: {
      en: 'Once she is on her mark: open the `Changes history` and press `Restore` on the version just BEFORE the gravity change (the row under it, or your “Before the show” save point). She starts again on her mark, with normal gravity.',
      fr: 'Une fois sur sa marque : ouvrez l’`Historique des modifications` et appuyez sur `Restaurer` sur la version juste AVANT le changement de gravité (la ligne en dessous, ou votre point de sauvegarde « Avant le concert »). Elle repart de sa marque, avec la gravité normale.',
    },
    undo: {
      en: 'Scorched! With this gravity, every hop floats her into the hot lights. Take the change back yourself - no AI, no cost: in the `Changes history`, press `Restore` on the version just before the gravity change (or on your “Before the show” save point). She starts again on her mark.',
      fr: 'Brûlée ! Avec cette gravité, chaque saut la fait flotter jusqu’aux projecteurs. Revenez en arrière vous-même - sans IA, sans frais : dans l’`Historique des modifications`, appuyez sur `Restaurer` sur la version juste avant le changement de gravité (ou sur votre point de sauvegarde « Avant le concert »). Elle repart de sa marque.',
    },
    learned: {
      en: 'You took a change back yourself: `Restore` put the whole game back to an earlier version - instantly, free, no AI. And nothing was lost: the version with moon gravity is still in the `Changes history`, one `Restore` away.',
      fr: 'Vous avez fait marche arrière vous-même : `Restaurer` a remis tout le jeu dans une version précédente - instantané, gratuit, sans IA. Et rien n’est perdu : la version avec la gravité de la Lune est toujours dans l’`Historique des modifications`, à un `Restaurer` près.',
    },
    otherWays: {
      en: 'Other ways through: ask the Assistant to put gravity back to normal, to cool the lights down, or to close the trapdoors - or stairs up to the stage, and no floating at all.',
      fr: 'D’autres façons de passer : demander à l’Assistant de remettre la gravité normale, de refroidir les projecteurs ou de fermer les trappes - ou un escalier jusqu’à la scène, et pas de flottement du tout.',
    },
  },
};
