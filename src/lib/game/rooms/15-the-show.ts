//==============================================================================
// Room 15 on screen (ROOMS[14] in ../rooms.ts): "The show" - the finale. The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts. Each terrain row ends with its row number (y), the y of the
// things.
//==============================================================================

import type { Room } from '../rooms';

export const theShow: Room = {
  id: 'the-show',
  title: { en: 'The show', fr: 'Le concert' },
  learn: {
    en: 'The final show: have fun! Change anything you want - this is Tweakable. The sky is the limit.',
    fr: 'Le grand concert final : amusez-vous ! Changez tout ce que vous voulez - c’est ça, Tweakable. Tout est permis.',
  },
  /**
   * The stage seen from the front: The Spaggs warming up under the truss of
   * moving lights, the disco ball, the big LED screen - and the audience. The
   * hero walks on from the left to her mark, the X by the singer: there she
   * plays, and the show is ON - pyro, confetti, fireworks. A mushroom on top
   * of the amps, at the right: climb them, and she does her disco move. No
   * door: the game ends here, with the show.
   */
  show: true,
  terrain: [
    '..... ..... ..... .....', // y 0
    '..... ..... ..... .....', // y 1
    '..... ..... ..... .....', // y 2
    '..... ..... ..... .....', // y 3
    '..... ..... ..... .....', // y 4
    '..... ..... ..... .....', // y 5
    '..... ..... ..... .....', // y 6
    '..... ..... ..... .....', // y 7
    '===== ===== ===== =====', // y 8
    '===== ===== ===== =====', // y 9
    '..... ..... ..... .....', // y 10
    '..... ..... ..... .....', // y 11
  ],
  start: { x: 1, y: 7 },
  things: [
    { is: 'screen', x: 9, y: 6, text: { en: 'The Spaggs', fr: 'The Spaggs' } },
    { is: 'movinglight', x: 1, y: 0 },
    { is: 'movinglight', x: 4, y: 0 },
    { is: 'movinglight', x: 7, y: 0 },
    { is: 'movinglight', x: 12, y: 0 },
    { is: 'movinglight', x: 15, y: 0 },
    { is: 'movinglight', x: 18, y: 0 },
    { is: 'discoball', x: 9, y: 1 },
    { is: 'amp', x: 17, y: 7, solid: true },
    { is: 'amp', x: 18, y: 7, solid: true },
    { is: 'amp', x: 18, y: 6, solid: true },
    { is: 'mushroom', x: 18, y: 5 },
    { is: 'drummer', x: 11, y: 7 },
    { is: 'bassist', x: 14, y: 7 },
    { is: 'singer', x: 9, y: 7 },
    { is: 'mark', x: 6, y: 7 },
    { is: 'pyro', x: 3, y: 7 },
    { is: 'pyro', x: 8, y: 7 },
    { is: 'pyro', x: 13, y: 7 },
    { is: 'pyro', x: 16, y: 7 },
    { is: 'audience', x: 0, y: 11, to: 19 },
  ],
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does, the Assistant's settings. The requests stay (`encore`):
   * the player may change the show again and again.
   */
  steps: [
    {
      text: {
        en: 'Walk on stage to your mark, the X by the singer: the show starts!',
        fr: 'Entrez en scène jusqu’à votre marque, le X près de la chanteuse : le concert commence !',
      },
      check: 'mark',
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
        en: 'For many changes in a row, turn on `Edit-mode` (`Malleability` > `Runtime`): each change you approve lands in seconds, while the band keeps playing.',
        fr: 'Pour beaucoup de modifications à la chaîne, activez le `Mode édition` (`Malléabilité` > `Mode d’exécution`) : chaque modification approuvée arrive en quelques secondes, pendant que le groupe continue de jouer.',
      },
      check: 'edit-mode',
      action: 'edit-mode',
      optional: true,
    },
    {
      text: {
        en: 'Make the show yours: ask the Assistant for anything - as many times as you like. Some ideas:',
        fr: 'Faites-en votre concert : demandez à l’Assistant tout ce que vous voulez - autant de fois que vous voulez. Quelques idées :',
      },
      check: 'asked',
      action: 'ask',
      encore: true,
    },
    {
      text: {
        en: 'Each time, look at what changed, then press `Apply changes`: the show goes on with it.',
        fr: 'À chaque fois, regardez ce qui a changé, puis appuyez sur `Appliquer` : le concert continue avec.',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'All done? Switch back to `Stable-mode`, the everyday mode: lighter, quicker to start - and the game stays just as changeable.',
        fr: 'Fini ? Revenez au `Mode stable`, le mode de tous les jours : plus léger, plus rapide au démarrage - et le jeu reste tout aussi modifiable.',
      },
      check: 'stable-mode',
      action: 'edit-mode',
    },
  ],
  lesson: {
    ask: {
      en: 'Make a mosh pit form in the middle of the audience.',
      fr: 'Fais se former un pogo géant au milieu du public.',
    },
    otherAsks: [
      {
        en: 'Put psychedelic images on the big screen behind the band: swirls, spirals and melting colors.',
        fr: 'Mets des images psychédéliques sur le grand écran derrière le groupe : des tourbillons, des spirales et des couleurs qui fondent.',
      },
      {
        en: 'Draw the whole show like a doodle in a school notebook: lined paper, clean blue-ink outlines with a little wobble, no shading in the background, and the band and the hero colored in with felt-tip pens so they stand out.',
        fr: 'Dessine tout le concert comme un gribouillage dans un cahier d’école : papier ligné, contours nets à l’encre bleue un peu tremblants, pas d’ombres dans le décor, et le groupe et l’héroïne coloriés au feutre pour qu’ils ressortent.',
      },
    ],
    learned: {
      en: '`Edit-mode` is for many changes in a row: each one you approve lands almost instantly, while the game keeps running. `Stable-mode` is the everyday mode, lighter. Either way, the game stays yours to change.',
      fr: 'Le `Mode édition` sert aux modifications à la chaîne : chacune que vous approuvez arrive presque aussitôt, pendant que le jeu continue. Le `Mode stable` est le mode de tous les jours, plus léger. Dans les deux cas, le jeu reste à vous de le modifier.',
    },
    otherWays: {
      en: 'No wrong answer here: anything you ask for becomes part of the show.',
      fr: 'Pas de mauvaise réponse ici : tout ce que vous demandez fait partie du concert.',
    },
  },
};
