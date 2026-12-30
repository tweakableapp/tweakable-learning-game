//==============================================================================
// Room 15 on screen (ROOMS[14] in ../rooms.ts): "The show" - the finale. The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts. Each terrain row ends with its row number (y), the y of the
// things.
//==============================================================================

import type { Room } from '../rooms';

export const theShow: Room = {
  id: 'the-show',
  title: { en: 'The show', fr: 'Le concert', de: 'Die Show', es: 'El concierto', ja: 'ライブ' },
  learn: {
    en: 'The final show: have fun! Change anything you want - this is Tweakable. The sky is the limit.',
    fr: 'Le grand concert final : amusez-vous ! Changez tout ce que vous voulez - c’est ça, Tweakable. Tout est permis.',
    de: 'Die große Schluss-Show: Viel Spaß! Ändere alles, was du willst - das ist Tweakable. Dir sind keine Grenzen gesetzt.',
    es: 'El concierto final: ¡diviértete! Cambia lo que quieras: esto es Tweakable. No hay límites.',
    ja: '最後のライブです：楽しんでください！好きなものを何でも変えてください：これがTweakableです。可能性は無限大です。',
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
    {
      is: 'screen',
      x: 9,
      y: 6,
      text: {
        en: 'The Spaggs',
        fr: 'The Spaggs',
        de: 'The Spaggs',
        es: 'The Spaggs',
        ja: 'The Spaggs',
      },
    },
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
        de: 'Geh auf der Bühne zu deiner Markierung, dem X neben der Sängerin: Die Show beginnt!',
        es: 'Camina por el escenario hasta tu marca, la X junto al cantante: ¡empieza el concierto!',
        ja: 'ステージ上の立ち位置、シンガーの横のXまで歩いてください：ライブが始まります！',
      },
      check: 'mark',
    },
    {
      text: {
        en: 'Connect an AI: the Assistant needs one to change the game.',
        fr: 'Connectez une IA : l’Assistant en a besoin pour modifier le jeu.',
        de: 'Verbinde eine KI: Der Assistent braucht eine, um das Spiel zu ändern.',
        es: 'Conecta una IA: el Asistente la necesita para cambiar el juego.',
        ja: 'AIを接続してください：アシスタントがゲームを変更するには、AIが必要です。',
      },
      check: 'ai',
      action: 'connect',
    },
    {
      text: {
        en: 'For many changes in a row, turn on `Edit-mode` (`Malleability` > `Runtime`): each change you approve lands in seconds, while the band keeps playing.',
        fr: 'Pour beaucoup de modifications à la chaîne, activez le `Mode édition` (`Malléabilité` > `Mode d’exécution`) : chaque modification approuvée arrive en quelques secondes, pendant que le groupe continue de jouer.',
        de: 'Für viele Änderungen hintereinander schalte den `Bearbeitungsmodus` ein (`Formbarkeit` > `Ausführungsmodus`): Jede Änderung, die du genehmigst, ist in Sekunden da, während die Band weiterspielt.',
        es: 'Para muchos cambios seguidos, activa el `Modo de edición` (`Maleabilidad` > `Modo de ejecución`): cada cambio que apruebas llega en segundos, mientras la banda sigue tocando.',
        ja: '続けて何度も変更するときは、`編集モード`をオンにしてください（`可変性` > `実行モード`）：承認した変更は数秒で反映され、その間もバンドは演奏を続けます。',
      },
      check: 'edit-mode',
      action: 'edit-mode',
      optional: true,
    },
    {
      text: {
        en: 'Make the show yours: ask the Assistant for anything - as many times as you like. Some ideas:',
        fr: 'Faites-en votre concert : demandez à l’Assistant tout ce que vous voulez - autant de fois que vous voulez. Quelques idées :',
        de: 'Mach die Show zu deiner: Bitte den Assistenten um alles Mögliche - so oft du willst. Ein paar Ideen:',
        es: 'Haz tuyo el concierto: pídele al Asistente lo que quieras, tantas veces como quieras. Algunas ideas:',
        ja: 'ライブを自分のものにしましょう：アシスタントに何でも、何度でも頼んでください。アイデアの例：',
      },
      check: 'asked',
      action: 'ask',
      encore: true,
    },
    {
      text: {
        en: 'Each time, look at what changed, then press `Apply changes`: the show goes on with it.',
        fr: 'À chaque fois, regardez ce qui a changé, puis appuyez sur `Appliquer` : le concert continue avec.',
        de: 'Sieh dir jedes Mal an, was sich geändert hat, und drück dann `Übernehmen`: Die Show geht damit weiter.',
        es: 'Cada vez, mira qué cambió y luego pulsa `Aplicar cambios`: el concierto sigue con tu cambio.',
        ja: '毎回、変更内容を確認してから`変更を適用`を押してください：ライブはその変更とともに続きます。',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'All done? Switch back to `Stable-mode`, the everyday mode: lighter, quicker to start - and the game stays just as changeable.',
        fr: 'Fini ? Revenez au `Mode stable`, le mode de tous les jours : plus léger, plus rapide au démarrage - et le jeu reste tout aussi modifiable.',
        de: 'Alles erledigt? Stell wieder auf `Stabiler Modus` um, den Alltagsmodus: schlanker, schneller gestartet - und das Spiel bleibt genauso veränderbar.',
        es: '¿Todo listo? Vuelve al `Modo estable`, el modo de todos los días: más ligero, arranca más rápido, y el juego sigue siendo igual de modificable.',
        ja: 'すべて終わりましたか？普段使いのモードである`安定モード`に戻してください：より軽く、起動も速く、ゲームはそれまでと同じように変更できます。',
      },
      check: 'stable-mode',
      action: 'edit-mode',
    },
  ],
  lesson: {
    ask: {
      en: 'Make a mosh pit form in the middle of the audience.',
      fr: 'Fais se former un pogo géant au milieu du public.',
      de: 'Lass mitten im Publikum einen Moshpit entstehen.',
      es: 'Haz que se forme un pogo en medio del público.',
      ja: '観客の真ん中にモッシュピットができるようにしてください。',
    },
    otherAsks: [
      {
        en: 'Put psychedelic images on the big screen behind the band: swirls, spirals and melting colors.',
        fr: 'Mets des images psychédéliques sur le grand écran derrière le groupe : des tourbillons, des spirales et des couleurs qui fondent.',
        de: 'Zeig psychedelische Bilder auf der großen Leinwand hinter der Band: Wirbel, Spiralen und zerfließende Farben.',
        es: 'Pon imágenes psicodélicas en la pantalla gigante detrás de la banda: remolinos, espirales y colores que se derriten.',
        ja: 'バンドの後ろの大型スクリーンに、渦巻きやらせん、溶けていくような色のサイケデリックな映像を映してください。',
      },
      {
        en: 'Draw the whole show like a doodle in a school notebook: lined paper, clean blue-ink outlines with a little wobble, no shading in the background, and the band and the hero colored in with felt-tip pens so they stand out.',
        fr: 'Dessine tout le concert comme un gribouillage dans un cahier d’école : papier ligné, contours nets à l’encre bleue un peu tremblants, pas d’ombres dans le décor, et le groupe et l’héroïne coloriés au feutre pour qu’ils ressortent.',
        de: 'Zeichne die ganze Show wie eine Kritzelei in einem Schulheft: liniertes Papier, saubere Umrisse in blauer Tinte, ein bisschen wackelig, keine Schattierung im Hintergrund, und die Band und die Heldin mit Filzstiften ausgemalt, damit sie hervorstechen.',
        es: 'Dibuja todo el concierto como un garabato en un cuaderno escolar: papel de rayas, contornos limpios en tinta azul con un ligero temblor, sin sombreado en el fondo, y la banda y la heroína coloreadas con rotuladores para que destaquen.',
        ja: 'ライブ全体を、学校のノートの落書きのように描いてください：罫線入りの紙、少し揺れたきれいな青インクの輪郭線、背景には陰影なし、そしてバンドと主人公はフェルトペンで色を塗って目立たせてください。',
      },
    ],
    learned: {
      en: '`Edit-mode` is for many changes in a row: each one you approve lands almost instantly, while the game keeps running. `Stable-mode` is the everyday mode, lighter. Either way, the game stays yours to change.',
      fr: 'Le `Mode édition` sert aux modifications à la chaîne : chacune que vous approuvez arrive presque aussitôt, pendant que le jeu continue. Le `Mode stable` est le mode de tous les jours, plus léger. Dans les deux cas, le jeu reste à vous de le modifier.',
      de: 'Der `Bearbeitungsmodus` ist für viele Änderungen hintereinander: Jede, die du genehmigst, ist fast sofort da, während das Spiel weiterläuft. `Stabiler Modus` ist der Alltagsmodus, schlanker. So oder so kannst du das Spiel weiter ändern.',
      es: 'El `Modo de edición` es para muchos cambios seguidos: cada cambio que apruebas se aplica casi al instante, mientras el juego sigue en marcha. El `Modo estable` es el modo de todos los días, más ligero. En cualquier caso, el juego sigue siendo tuyo y puedes cambiarlo.',
      ja: '`編集モード`は、変更を続けて何度も行うためのモードです：承認した変更は、ゲームが動いたままほぼ一瞬で反映されます。`安定モード`は普段使いのモードで、より軽量です。どちらのモードでも、ゲームは自由に変えられます。',
    },
    otherWays: {
      en: 'No wrong answer here: anything you ask for becomes part of the show.',
      fr: 'Pas de mauvaise réponse ici : tout ce que vous demandez fait partie du concert.',
      de: 'Hier gibt es keine falsche Antwort: Alles, worum du bittest, wird Teil der Show.',
      es: 'Aquí no hay respuestas incorrectas: todo lo que pidas pasa a formar parte del concierto.',
      ja: 'ここに間違った答えはありません：頼んだことはすべてライブの一部になります。',
    },
  },
};
