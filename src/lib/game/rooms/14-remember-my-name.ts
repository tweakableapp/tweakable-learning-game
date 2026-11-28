//==============================================================================
// Room 14 on screen (ROOMS[13] in ../rooms.ts): "Remember my name". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const rememberMyName: Room = {
  id: 'remember-my-name',
  title: { en: 'Remember my name', fr: 'Retenez mon nom' },
  learn: {
    en: 'The Assistant’s **instructions**: what it remembers about this app, in every conversation.',
    fr: 'Les **instructions** de l’Assistant : ce dont il se souvient sur cette application, à chaque conversation.',
  },
  /**
   * The stage wings, right behind the closed stage curtain: road cases piled
   * high, sandbags on their ropes. The sound engineer's booth is up on the
   * truss - the lighting truss lift carries the hero there (her best jump does
   * not reach it). At his mixing desk he is ready to announce the band - but
   * he does not know the hero's name. The game reads it in the Assistant's
   * instructions (the "Hero name:" line of AGENTS.md); once she has one - and
   * no change is still on its way - he announces her, and the curtain rises.
   * Velvet drapes, colored stage lights, strings of bulbs: the show is close.
   */
  wings: true,
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: :%%%% :::::', // y 6
    '::::: ::::: ::::: :::::', // y 7
    '::::% %:::: ::::: :::::', // y 8
    ':::%% %:::: ::::: :::::', // y 9
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 13, y: 1 },
    { is: 'sandbag', x: 8, y: 1 },
    { is: 'sandbag', x: 17, y: 1 },
    { is: 'bandposter', x: 1, y: 4, look: 'shades' },
    { is: 'bandposter', x: 6, y: 4, look: 'singer' },
    {
      is: 'sign',
      x: 2,
      y: 9,
      text: {
        en: 'Side stage. The show starts when the sound engineer announces the band - his booth is up on the truss.',
        fr: 'Côté scène. Le concert commence quand l’ingénieur du son annonce le groupe - sa cabine est en haut, sur la structure.',
      },
    },
    { is: 'lift', x: 9, y: 9, top: 5, moving: true, speed: 40 },
    { is: 'mixingdesk', x: 11, y: 5 },
    { is: 'soundengineer', x: 13, y: 5 },
    { is: 'amp', x: 12, y: 9 },
    { is: 'amp', x: 13, y: 9 },
    { is: 'curtain', x: 16, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  /**
   * Through the curtain, onto the stage: the show (room 15, the finale).
   */
  doorTo: 14,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Climb to the sound engineer’s booth - over the road cases, then up with the truss lift: he announces the band, but he needs your name.',
        fr: 'Montez jusqu’à la cabine de l’ingénieur du son - par-dessus les flight-cases, puis avec l’élévateur de la structure : il annonce le groupe, mais il lui faut votre nom.',
      },
      check: 'engineer',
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
        en: 'Tell the Assistant your hero’s name, to keep in its instructions - change “Dottie” to any name you like. Or:',
        fr: 'Donnez à l’Assistant le nom de votre héroïne, à garder dans ses instructions - remplacez « Dottie » par le nom de votre choix. Ou :',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed - only its instructions, AGENTS.md: no code - then press `Apply changes`.',
        fr: 'Regardez ce qui a changé - seulement ses instructions, AGENTS.md : pas de code - puis appuyez sur `Appliquer`.',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Start a New chat in the Assistant, and ask it: “What is my hero’s name?” - it remembers.',
        fr: 'Commencez une Nouvelle discussion dans l’Assistant, et demandez-lui : « Comment s’appelle mon héroïne ? » - il s’en souvient.',
      },
      optional: true,
    },
    {
      text: {
        en: 'Go through the curtain, onto the stage.',
        fr: 'Passez le rideau, direction la scène.',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Remember in your instructions that my hero is called Dottie.',
      fr: 'Retiens dans tes instructions que mon héroïne s’appelle Dottie.',
    },
    instructions: {
      en: 'Or write it yourself, no AI needed: in the Assistant’s `Settings`, `Instructions` - on the line “Hero name:”, then `Save instructions`.',
      fr: 'Ou écrivez-le vous-même, sans IA : dans les `Paramètres` de l’Assistant, `Instructions` - sur la ligne « Hero name: », puis `Enregistrer les instructions`.',
    },
    learned: {
      en: 'The Assistant’s instructions (AGENTS.md) are its lasting memory for this app: it reads them at the start of every conversation. What it should always know - a name, your taste, a rule - goes there: ask it, or write it yourself.',
      fr: 'Les instructions de l’Assistant (AGENTS.md) sont sa mémoire durable pour cette application : il les lit au début de chaque conversation. Ce qu’il doit toujours savoir - un nom, vos goûts, une règle - va là : demandez-le-lui, ou écrivez-le vous-même.',
    },
    otherWays: {
      en: 'Other ways through: write the name yourself in the Assistant’s `Settings` (`Instructions`), or ask for a sound engineer who announces the band without a name.',
      fr: 'D’autres façons de passer : écrire le nom vous-même dans les `Paramètres` de l’Assistant (`Instructions`), ou demander un ingénieur du son qui annonce le groupe sans nom.',
    },
    tip: {
      text: {
        en: 'Your hero’s name is in `Instructions`: read them, change them - no AI, no cost.',
        fr: 'Le nom de votre héroïne est dans `Instructions` : lisez-les, modifiez-les - sans IA, sans frais.',
      },
      button: { en: 'Open the instructions', fr: 'Ouvrir les instructions' },
      section: 'assistant',
    },
  },
};
