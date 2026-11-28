//==============================================================================
// Room 12 on screen (ROOMS[11] in ../rooms.ts): "The stage outfit". The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const paintYourself: Room = {
  id: 'paint-yourself',
  title: { en: 'The stage outfit', fr: 'La tenue de scène' },
  learn: {
    en: 'Giving the Assistant a file from your own computer - a drawing, a photo, a document - it will have access to it.',
    fr: 'Donner à l’Assistant un fichier de votre ordinateur - un dessin, une photo, un document - il y aura accès.',
  },
  /**
   * The costume workshop beside the stage, minutes before the show: striped
   * wallpaper, wooden floor and beams, costumes everywhere. The costume
   * designer drew the hero's stage outfit (the drawing on her easel); the
   * dress check at the stage door lets nobody go on in street clothes: it
   * opens once she looks different from when she came in. The low beam over
   * it, its shelf piled with fabric, keeps anyone from jumping over.
   */
  workshop: true,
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
    { is: 'lamp', x: 3, y: 1 },
    { is: 'lamp', x: 15, y: 1 },
    { is: 'fabric', x: 14, y: 5 },
    { is: 'fabric', x: 17, y: 5 },
    {
      is: 'sign',
      x: 3,
      y: 9,
      text: {
        en: 'Costume workshop. Stage dress code: your stage outfit - the dress check at the stage door lets no street clothes through!',
        fr: 'Atelier des costumes. Tenue exigée sur scène : votre tenue de scène - le contrôle de tenue à la porte de la scène ne laisse passer aucun vêtement de ville !',
      },
    },
    { is: 'rack', x: 4, y: 9 },
    { is: 'dressform', x: 6, y: 9 },
    { is: 'easel', x: 8, y: 9 },
    { is: 'designer', x: 10, y: 9 },
    { is: 'sewing', x: 11, y: 9 },
    { is: 'turnstile', x: 16, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 12,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the costume designer: she drew your stage outfit for tonight.',
        fr: 'Approchez-vous de la costumière : elle a dessiné votre tenue de scène pour ce soir.',
      },
      check: 'drawing',
    },
    {
      text: {
        en: 'Then the dress check, at the stage door: no street clothes on stage!',
        fr: 'Puis le contrôle de tenue, à la porte de la scène : pas de vêtements de ville sur scène !',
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
        en: 'Save her drawing on your computer: a file of your own, in your Downloads folder.',
        fr: 'Enregistrez son dessin sur votre ordinateur : un fichier à vous, dans votre dossier Téléchargements.',
      },
      whenDone: {
        en: 'Her drawing is saved on your computer.',
        fr: 'Son dessin est enregistré sur votre ordinateur.',
      },
      check: 'saved',
      action: 'save',
    },
    {
      text: {
        en: 'Give the Assistant that file, and tell it what to do with it.',
        fr: 'Donnez ce fichier à l’Assistant, et dites-lui quoi en faire.',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes`: the room comes back with your new look.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` : la salle revient avec votre nouveau look.',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Walk through the dress check, onto the stage.',
        fr: 'Passez le contrôle de tenue, direction la scène.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make my hero look like the drawing I attached.',
      fr: 'Habille mon héroïne comme sur le dessin joint.',
    },
    picture: {
      en: 'This button opens the Assistant: there, click its paperclip button and pick the drawing you saved (in a terminal - Claude Code, Codex -: drag the file onto it). Your own drawing or photo works too.',
      fr: 'Ce bouton ouvre l’Assistant : là, cliquez sur son bouton trombone et choisissez le dessin enregistré (dans un terminal - Claude Code, Codex - : glissez le fichier dessus). Votre propre dessin ou une photo marche aussi.',
    },
    learned: {
      en: 'You gave the Assistant a file from your own computer - it looked at the drawing, and made it real in the game. Any file can go with a message: a drawing, a photo, a document, a spreadsheet... attached with the paperclip.',
      fr: 'Vous avez donné à l’Assistant un fichier de votre ordinateur - il a regardé le dessin, et l’a rendu réel dans le jeu. N’importe quel fichier peut accompagner un message : un dessin, une photo, un document, un tableur... joint avec le trombone.',
    },
    otherWays: {
      en: 'Other ways through: describe the outfit in words (“green hair and a long pink stage dress”), give it any picture of your own - every new look counts - or ask for a dress check that lets street clothes through.',
      fr: 'D’autres façons de passer : décrire la tenue avec des mots (« des cheveux verts et une longue robe de scène rose »), donner n’importe quelle image à vous - tout nouveau look compte - ou demander un contrôle de tenue qui laisse passer les vêtements de ville.',
    },
  },
};
