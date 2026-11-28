//==============================================================================
// Room 8 on screen (ROOMS[7] in ../rooms.ts): "The shrine". The format of a
// room - terrain, things, lights - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const shrine: Room = {
  id: 'shrine',
  title: { en: 'The shrine', fr: 'Le sanctuaire' },
  learn: {
    en: 'Keeping a version of the app/game you can come back to: a bookmark in the `Changes history`.',
    fr: 'Garder une version de l’application/du jeu où revenir : un favori dans l’`Historique des modifications`.',
  },
  /**
   * The dressing room, the calm before the show. The band's tour manager lets
   * nobody go on stage before a save point is pinned on the photo wall: he
   * steps aside once the player has bookmarked a version of the game in the
   * Changes history (the core tells the game). Nothing to ask the Assistant
   * here. The low ceiling over him keeps anyone from jumping over.
   */
  wall: 'rose',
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
    { is: 'bandposter', x: 16, y: 4, look: 'shades' },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'The band’s shrine: a photo before every show. If a show goes wrong, it shows us the way back.',
        fr: 'Le sanctuaire du groupe : une photo avant chaque concert. Si un concert tourne mal, elle nous montre le chemin du retour.',
      },
    },
    { is: 'photowall', x: 9, y: 5 },
    { is: 'amp', x: 11, y: 9 },
    { is: 'glowworm', x: 11, y: 8 },
    { is: 'manager', x: 15, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 8,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the tour manager: nobody goes on stage before a save point is on the photo wall.',
        fr: 'Approchez-vous du régisseur : personne ne monte sur scène avant qu’un point de sauvegarde soit sur le mur de photos.',
      },
      check: 'blocked',
    },
    {
      text: {
        en: 'Nothing to ask the Assistant this time: the `Changes history` keeps every version of the app/game. Bookmark one as a save point:',
        fr: 'Rien à demander à l’Assistant cette fois : l’`Historique des modifications` garde chaque version de l’application/du jeu. Marquez-en une comme point de sauvegarde :',
      },
      check: 'bookmarked',
      action: 'history',
    },
    {
      text: {
        en: 'Walk past the tour manager to the door.',
        fr: 'Passez devant le régisseur jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    history: {
      en: 'Open the `Changes history`, press the ☆ on the version marked `Current` - the game as it is now - then, with the pencil next to its title, name it “Before the show”.',
      fr: 'Ouvrez l’`Historique des modifications`, appuyez sur l’☆ de la version marquée `Actuelle` - le jeu tel qu’il est maintenant - puis, avec le crayon à côté de son titre, nommez-la « Avant le concert ».',
    },
    learned: {
      en: 'A bookmark is a save point: before big changes, mark the version that works and give it a name you will recognize. Whatever happens next, it waits for you in the `Changes history` - `Restore` brings it back.',
      fr: 'Un favori est un point de sauvegarde : avant de gros changements, marquez la version qui marche et donnez-lui un nom que vous reconnaîtrez. Quoi qu’il arrive ensuite, elle vous attend dans l’`Historique des modifications` - `Restaurer` la ramène.',
    },
    otherWays: {
      en: 'Other ways through: ask the Assistant to send the tour manager on a break. It cannot bookmark a version for you - the `Changes history` is yours alone - but it can change the room.',
      fr: 'D’autres façons de passer : demander à l’Assistant d’envoyer le régisseur en pause. Il ne peut pas marquer une version pour vous - l’`Historique des modifications` n’appartient qu’à vous - mais il peut modifier la salle.',
    },
  },
};
