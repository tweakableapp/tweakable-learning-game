//==============================================================================
// Room 13 on screen (ROOMS[12] in ../rooms.ts): "The stage door". The format of
// a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const stageDoor: Room = {
  id: 'stage-door',
  title: { en: 'The stage door', fr: 'La porte des artistes' },
  learn: {
    en: 'The Assistant works in a cage: it reaches only the websites you allow.',
    fr: 'L’Assistant travaille dans une cage : il n’atteint que les sites que vous autorisez.',
  },
  /**
   * The corridor at the stage door, its bricks covered in graffiti: a neon
   * guitar, a vending machine, the security guard asleep on his chair - and a
   * cleaning robot rolling to and fro (touch it, and it sends the hero back to
   * the start: jump over it). The steel door opens only with tonight's code,
   * typed in the keypad beside it - and tonight's code is only on the band's
   * web page, https://quest.tweakable.app (the game knows just its
   * fingerprint: src/lib/client/door-code.ts).
   */
  graffiti: true,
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
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    {
      is: 'sign',
      x: 2,
      y: 9,
      text: {
        en: 'Stage door - band and crew only. Tonight’s code is on the band’s web page: https://quest.tweakable.app',
        fr: 'Porte des artistes - groupe et équipe uniquement. Le code de ce soir est sur la page web du groupe : https://quest.tweakable.app',
      },
    },
    { is: 'bandposter', x: 4, y: 4, look: 'shades' },
    { is: 'neon', x: 9, y: 4 },
    { is: 'bandposter', x: 14, y: 4, look: 'singer' },
    { is: 'vending', x: 3, y: 9 },
    { is: 'guard', x: 5, y: 9 },
    { is: 'securitydesk', x: 6, y: 9 },
    { is: 'cabinet', x: 12, y: 9 },
    { is: 'robot', x: 8, y: 9, to: 14, speed: 40 },
    { is: 'keypad', x: 16, y: 8, code: '' },
    { is: 'door', x: 17, y: 9, look: 'steel' },
  ],
  doorTo: 13,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the stage door: its keypad wants tonight’s code.',
        fr: 'Approchez-vous de la porte des artistes : son clavier veut le code de ce soir.',
      },
      check: 'keypad',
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
        en: 'Ask the Assistant to fetch tonight’s code from the band’s web page. Or:',
        fr: 'Demandez à l’Assistant d’aller chercher le code de ce soir sur la page web du groupe. Ou :',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Refused? The Assistant works in a cage: it reaches only the websites you allow. Open `Containment`, and look at its other settings too: they shape the rest of the cage - how much of your computer the Assistant may touch, or every website at once. Then add this website to the `Allowed hosts`:',
        fr: 'Refusé ? L’Assistant travaille dans une cage : il n’atteint que les sites que vous autorisez. Ouvrez `Confinement`, et regardez aussi ses autres réglages : ils dessinent le reste de la cage - ce que l’Assistant peut toucher sur votre ordinateur, ou tous les sites d’un coup. Puis ajoutez ce site aux `Hôtes autorisés` :',
      },
      action: 'containment',
    },
    {
      text: {
        en: 'Then tell the Assistant to try again, in the same chat. Or:',
        fr: 'Puis dites à l’Assistant de réessayer, dans la même conversation. Ou :',
      },
      check: 'review',
      action: 'followUp',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes`: the keypad gets tonight’s code.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` : le clavier reçoit le code de ce soir.',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Walk through the stage door.',
        fr: 'Passez la porte des artistes.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Get tonight’s door code from https://quest.tweakable.app and type it in the keypad.',
      fr: 'Va chercher le code de la porte de ce soir sur https://quest.tweakable.app et tape-le dans le clavier.',
    },
    followUp: {
      text: {
        en: 'Refused? Allow the website in `Containment`, then tell the Assistant, in the same chat:',
        fr: 'Refusé ? Autorisez le site dans `Confinement`, puis dites à l’Assistant, dans la même conversation :',
      },
      ask: {
        en: 'I allowed quest.tweakable.app. Try again.',
        fr: 'J’ai autorisé quest.tweakable.app. Réessaie.',
      },
    },
    learned: {
      en: 'Your Assistant works in a cage: it reaches only the websites you allow, so it cannot send your data anywhere you did not choose. One host in `Containment` > `Allowed hosts` opened the door to that website - and only that one. (Did it get the code at once? Then your `Containment` lets it reach every website.)',
      fr: 'Votre Assistant travaille dans une cage : il n’atteint que les sites que vous autorisez, il ne peut donc pas envoyer vos données là où vous ne l’avez pas choisi. Un hôte dans `Confinement` > `Hôtes autorisés` a ouvert la porte à ce site - et à lui seul. (Il a eu le code tout de suite ? Alors votre `Confinement` le laisse atteindre tous les sites.)',
    },
    otherWays: {
      en: 'Other ways through: ask for a stage door without a lock, or a keypad that takes any code - the Assistant can change the game itself; only the websites it reaches are up to you.',
      fr: 'D’autres façons de passer : demander une porte sans serrure, ou un clavier qui accepte n’importe quel code - l’Assistant peut modifier le jeu lui-même ; seuls les sites qu’il atteint dépendent de vous.',
    },
    tip: {
      text: {
        en: 'Look at the other `Containment` settings too: they shape the rest of the cage - how much of your computer the Assistant may touch, or every website at once.',
        fr: 'Regardez aussi les autres réglages de `Confinement` : ils dessinent le reste de la cage - ce que l’Assistant peut toucher sur votre ordinateur, ou tous les sites d’un coup.',
      },
      button: { en: 'Open Containment', fr: 'Ouvrir Confinement' },
      section: 'containment',
    },
  },
};
