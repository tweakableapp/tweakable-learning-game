//==============================================================================
// Room 4 on screen (ROOMS[3] in ../rooms.ts): "Against the clock". The format
// of a room - terrain, things - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const againstTheClock: Room = {
  id: 'against-the-clock',
  title: { en: 'Against the clock', fr: 'Contre la montre' },
  learn: {
    en: '`Edit-mode`: your changes land almost instantly, while the game keeps running - perfect for many changes in a row.',
    fr: 'Le `Mode édition` : vos modifications arrivent presque instantanément, pendant que le jeu continue - parfait pour beaucoup de modifications à la suite.',
  },
  /**
   * Two cliffs, and a gap 10 tiles wide between them (columns 5-14) with no
   * floor at the bottom - a fall sends the hero back to the start. Her best
   * jump carries her about 4 tiles across. The big clock hangs in the sky,
   * showing the real time; the door opens only while the game runs in
   * Edit-mode.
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
    '##### ..... ..... #####', // y 9
    '##### ..... ..... #####', // y 10
    '##### ..... ..... #####', // y 11
  ],
  start: { x: 1, y: 8 },
  things: [
    { is: 'clock', x: 9, y: 3 },
    {
      is: 'sign',
      x: 3,
      y: 8,
      text: {
        en: 'Look at the time! The show starts soon - no time to wait for slow changes. The door over there opens only in `Edit-mode`, where a change lands while the game keeps running.',
        fr: 'Regardez l’heure ! Le concert commence bientôt - pas le temps d’attendre des modifications lentes. La porte, là-bas, ne s’ouvre qu’en `Mode édition`, où une modification arrive pendant que le jeu continue.',
      },
    },
    { is: 'grass', x: 0, y: 8 },
    { is: 'flowers', x: 15, y: 8 },
    { is: 'grass', x: 16, y: 8 },
    { is: 'door', x: 18, y: 8, needs: 'edit-mode' },
  ],
  doorTo: 4,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does, the Assistant's settings - except the look at the other
   * settings, which the player ticks.
   */
  steps: [
    {
      text: {
        en: 'Try to jump across: the gap is far too wide.',
        fr: 'Essayez de sauter de l’autre côté : le vide est bien trop large.',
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
        en: 'Turn on `Edit-mode` (`Malleability` > `Runtime`). The game comes back in it, here - and the door now opens. It is heavier than `Stable-mode` (more memory, a slower start), but perfect while you make many changes in a row, as in this game.',
        fr: 'Activez le `Mode édition` (`Malléabilité` > `Mode d’exécution`). Le jeu revient dans ce mode, ici - et la porte s’ouvre désormais. Il est plus lourd que le `Mode stable` (plus de mémoire, un démarrage plus lent), mais parfait quand vous faites beaucoup de modifications à la suite, comme dans ce jeu.',
      },
      check: 'edit-mode',
      action: 'edit-mode',
    },
    {
      text: {
        en: 'While you are there, look at the other `Malleability` settings: `Apply automatically` lands each change without pressing `Apply changes`; `Type-checking`, `Clean up` and `Tests` check the code.',
        fr: 'Tant que vous y êtes, regardez les autres réglages de `Malléabilité` : `Appliquer automatiquement` fait arriver chaque modification sans appuyer sur `Appliquer` ; `Vérification des types`, `Nettoyage` et `Tests` vérifient le code.',
      },
      action: 'edit-mode',
      optional: true,
    },
    {
      text: {
        en: 'Ask the Assistant for a way across. Or let the game ask for you:',
        fr: 'Demandez à l’Assistant un moyen de traverser. Ou laissez le jeu demander pour vous :',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes` - and watch the clock: the game never stops, your change just appears.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` - et regardez l’horloge : le jeu ne s’arrête jamais, votre modification apparaît, tout simplement.',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Cross to the door.',
        fr: 'Traversez jusqu’à la porte.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "Against the clock", fill the gap with stone blocks so the hero can walk across.',
      fr: 'Dans la salle « Contre la montre », remplis le vide avec des blocs de pierre pour que l’héroïne puisse traverser à pied.',
    },
    learned: {
      en: 'In `Edit-mode`, your change landed in a second, while the game kept running: no rebuild, no reload - the clock never stopped.',
      fr: 'En `Mode édition`, votre modification est arrivée en une seconde, pendant que le jeu continuait : pas de reconstruction, pas de rechargement - l’horloge ne s’est jamais arrêtée.',
    },
    otherWays: {
      en: 'Other ways across: a bridge, floating platforms, a longer jump. And with `Apply automatically` on, a change lands without even pressing `Apply changes`.',
      fr: 'D’autres façons de traverser : un pont, des plateformes flottantes, un saut plus long. Et avec `Appliquer automatiquement`, une modification arrive sans même appuyer sur `Appliquer`.',
    },
    tip: {
      text: {
        en: '`Edit-mode`: use it while you make many changes in a row - each change you approve lands almost instantly. Switch back to `Stable-mode` when you are done: it is lighter, the way the game runs day to day. It is the same game either way, and it stays changeable.',
        fr: '`Mode édition` : utilisez-le quand vous faites beaucoup de modifications à la suite - chaque modification approuvée arrive presque instantanément. Revenez au `Mode stable` quand vous avez fini : il est plus léger, celui du jeu au quotidien. C’est le même jeu dans les deux cas, et il reste modifiable.',
      },
    },
  },
};
