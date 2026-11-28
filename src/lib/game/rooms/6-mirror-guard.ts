//==============================================================================
// Room 6 on screen (ROOMS[5] in ../rooms.ts): "The mirror guard". The format of
// a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const mirrorGuard: Room = {
  id: 'mirror-guard',
  title: { en: 'The mirror guard', fr: 'Le gardien du miroir' },
  learn: {
    en: 'A change is kept only once you apply it: look at what changed, and discard what you do not want.',
    fr: 'Une modification n’est gardée que si vous l’appliquez : regardez ce qui a changé, et rejetez ce que vous ne voulez pas.',
  },
  /**
   * Backstage. The stylist stops the hero ("you need green hair to get in")
   * until the Assistant works on a change while the player is in this room -
   * then she laughs: it was a joke, and steps aside. The bouncer lets the hero
   * through only while no change is on its way (the Assistant working, or a
   * change waiting for review) and she looks like on the poster he holds: her
   * look when she came into this room. So "Discard changes" is the way in (or
   * applying, then taking the change back). The low ceiling over them keeps
   * anyone from jumping over.
   */
  wall: 'teal',
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: :::== =====', // y 6
    '::::: ::::: :::== =====', // y 7
    '::::: ::::: ::::: :::::', // y 8
    '::::: ::::: ::::: :::::', // y 9
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 9, y: 1 },
    { is: 'garland', x: 15, y: 1 },
    { is: 'bandposter', x: 5, y: 5, look: 'shades' },
    { is: 'bandposter', x: 13, y: 4, look: 'singer' },
    { is: 'mirror', x: 4, y: 9 },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'Backstage rule: the bouncer only lets in the faces on the band’s poster.',
        fr: 'Règlement des coulisses : le videur ne laisse entrer que les visages de l’affiche du groupe.',
      },
    },
    { is: 'crest', x: 9, y: 4 },
    { is: 'amp', x: 9, y: 9 },
    { is: 'glowworm', x: 9, y: 8 },
    { is: 'amp', x: 11, y: 9 },
    { is: 'stylist', x: 13, y: 9 },
    { is: 'bouncer', x: 16, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 6,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the stylist: she lets nobody pass without a new look.',
        fr: 'Approchez-vous de la styliste : elle ne laisse passer personne sans un nouveau look.',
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
        en: 'Ask the Assistant for green hair - the button in her speech bubble writes the request for you. Or:',
        fr: 'Demandez à l’Assistant des cheveux verts - le bouton dans sa bulle écrit la demande pour vous. Ou :',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed - but do NOT apply it: press `Discard changes`. A change is kept only once you apply it, and the bouncer never lets a new look in.',
        fr: 'Regardez ce qui a changé - mais ne l’appliquez PAS : appuyez sur `Tout annuler`. Une modification n’est gardée que si vous l’appliquez, et le videur ne laisse jamais entrer un nouveau look.',
      },
      check: 'discarded',
      action: 'review',
    },
    {
      text: {
        en: 'Walk past the bouncer to the door: he lets you in, just as you were.',
        fr: 'Passez devant le videur jusqu’à la porte : il vous laisse entrer, telle que vous étiez.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Give my hero green hair.',
      fr: 'Donne des cheveux verts à mon héroïne.',
    },
    review: {
      en: 'The bouncer never lets a new look in. To get through, do not apply this change: look at `What changed` if you like, then press `Discard changes`.',
      fr: 'Le videur ne laisse jamais entrer un nouveau look. Pour passer, n’appliquez pas cette modification : regardez `Ce qui a changé` si vous voulez, puis appuyez sur `Tout annuler`.',
    },
    undo: {
      en: 'The change is applied: the bouncer does not recognize you any more. Take it back: in the `Changes history`, on your green hair change, press `Undo just this` - the Assistant reverses only that change. Or `Restore` the version just before it: instant, no AI needed.',
      fr: 'La modification est appliquée : le videur ne vous reconnaît plus. Défaites-la : dans l’`Historique des modifications`, sur votre changement de cheveux verts, appuyez sur `Annuler seulement ceci` - l’Assistant défait seulement ce changement. Ou `Restaurer` la version juste avant : instantané, sans IA.',
    },
    learned: {
      en: 'A change the Assistant makes is not kept until you apply it: `Discard changes` is a free “no thanks”, and the game stays as it was. Applied by mistake? `Undo just this` in the `Changes history` takes back one change and keeps everything since.',
      fr: 'Une modification de l’Assistant n’est gardée que si vous l’appliquez : `Tout annuler` est un « non merci » gratuit, et le jeu reste comme il était. Appliqué par erreur ? `Annuler seulement ceci` dans l’`Historique des modifications` reprend un changement et garde tout le reste.',
    },
    otherWays: {
      en: 'Other ways through: apply the change, then `Undo just this` or `Restore` the version before it; leave the room and come back (the bouncer takes a new look at you); or ask for a bouncer who loves green hair.',
      fr: 'D’autres façons de passer : appliquer la modification, puis `Annuler seulement ceci` ou `Restaurer` la version d’avant ; sortir de la salle et revenir (le videur vous regarde à nouveau) ; ou demander un videur qui adore les cheveux verts.',
    },
  },
};
