//==============================================================================
// Room 11 on screen (ROOMS[10] in ../rooms.ts): "The broken bridge". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const brokenBridge: Room = {
  id: 'broken-bridge',
  title: {
    en: 'The broken bridge',
    fr: 'Le pont cassé',
    de: 'Die kaputte Brücke',
    es: 'El puente roto',
    ja: '壊れた橋',
  },
  learn: {
    en: 'Reporting a bug in your own words to the Assistant - and showing it with a screenshot.',
    fr: 'Signaler un bogue à l’Assistant avec vos mots - et le montrer avec une capture d’écran.',
    de: 'Dem Assistenten einen Fehler mit deinen eigenen Worten melden - und ihn mit einem Screenshot zeigen.',
    es: 'Contarle un error al Asistente con tus propias palabras, y mostrárselo con una captura de pantalla.',
    ja: '自分の言葉でバグをアシスタントに報告し、スクリーンショットで見せること。',
  },
  /**
   * In front of the stage: a wooden bridge over the worm crowd, from the wings
   * (left) to the door (right), under the Wall of Sound - stacks of speakers
   * hanging so low that there is no room to jump on the bridge.
   */
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: ::::: :::::', // y 6
    '===== ::::: ::::: =====', // y 7
    '===== ::::: ::::: =====', // y 8
    '===== ::::: ::::: =====', // y 9
    '===== ::::: ::::: =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 6 },
  things: [
    { is: 'bandposter', x: 2, y: 3, look: 'singer' },
    {
      is: 'sign',
      x: 3,
      y: 6,
      text: {
        en: 'The bridge to the front of the stage. Mind your head: the Wall of Sound hangs low - no jumping!',
        fr: 'Le pont vers l’avant-scène. Attention à la tête : le mur d’enceintes pend bas - pas de saut !',
        de: 'Die Brücke zum vorderen Bühnenrand. Kopf einziehen: Die Wall of Sound hängt tief - nicht springen!',
        es: 'El puente hacia la parte delantera del escenario. Cuidado con la cabeza: el Muro de Sonido cuelga bajo. ¡Nada de saltar!',
        ja: 'ステージの前方へ続く橋です。頭上に注意してください：ウォール・オブ・サウンドが低く吊られています。ジャンプは禁止です！',
      },
    },
    { is: 'speakers', x: 5, y: 5 },
    { is: 'speakers', x: 7, y: 5 },
    { is: 'speakers', x: 9, y: 5 },
    { is: 'speakers', x: 11, y: 5 },
    { is: 'speakers', x: 13, y: 5 },
    { is: 'bridge', x: 5, y: 6, planks: 5 },
    { is: 'crowd', x: 6, y: 10 },
    { is: 'crowd', x: 9, y: 10 },
    { is: 'crowd', x: 12, y: 10 },
    { is: 'door', x: 18, y: 6, look: 'backstage' },
  ],
  doorTo: 11,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Try to walk across the bridge to the door.',
        fr: 'Essayez de traverser le pont jusqu’à la porte.',
        de: 'Versuch, über die Brücke zur Tür zu gehen.',
        es: 'Intenta cruzar el puente caminando hasta la puerta.',
        ja: '橋を渡ってドアまで歩いてみてください。',
      },
      whenDone: {
        en: 'Try to walk across the bridge: she fell through a plank that looks fine!',
        fr: 'Essayez de traverser le pont : elle est passée à travers une planche qui a l’air solide !',
        de: 'Versuch, über die Brücke zu gehen: Sie ist durch ein Brett gefallen, das ganz normal aussieht!',
        es: 'Intenta cruzar el puente caminando: ¡se cayó por una tabla que parece estar bien!',
        ja: '橋を歩いて渡ってみてください：なんともなさそうな板を踏み抜いて、落ちてしまいました！',
      },
      check: 'fell',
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
        en: 'That is a bug. Show it to the Assistant with a screenshot, and tell it what happens, in your own words - you do not need to know why.',
        fr: 'C’est un bogue. Montrez-le à l’Assistant avec une capture d’écran, et dites-lui ce qui se passe, avec vos mots - pas besoin de savoir pourquoi.',
        de: 'Das ist ein Fehler. Zeig ihn dem Assistenten mit einem Screenshot und sag ihm mit deinen eigenen Worten, was passiert - du musst nicht wissen, warum.',
        es: 'Eso es un error. Muéstraselo al Asistente con una captura de pantalla y cuéntale qué pasa, con tus propias palabras: no necesitas saber por qué.',
        ja: 'それはバグです。スクリーンショットでアシスタントに見せて、何が起きるかを自分の言葉で伝えてください：原因がわからなくても大丈夫です。',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes`: the room comes back with your change.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` : la salle revient avec votre modification.',
        de: 'Sieh dir an, was sich geändert hat, und drück dann `Übernehmen`: Der Raum kommt mit deiner Änderung zurück.',
        es: 'Mira qué cambió y luego pulsa `Aplicar cambios`: la sala vuelve con tu cambio.',
        ja: '変更内容を見てから`変更を適用`を押してください：変更が反映された部屋に戻ります。',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Walk across to the door.',
        fr: 'Traversez jusqu’à la porte.',
        de: 'Geh hinüber zur Tür.',
        es: 'Cruza caminando hasta la puerta.',
        ja: '向こうのドアまで歩いてください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Something is wrong with the bridge: I fell through it. Please fix it.',
      fr: 'Quelque chose ne va pas avec le pont : je passe à travers. Corrige-le, s’il te plaît.',
      de: 'Mit der Brücke stimmt etwas nicht: Ich bin durchgefallen. Bitte behebe das.',
      es: 'Algo falla en el puente: me caí a través de él. Arréglalo, por favor.',
      ja: '橋がおかしいです：踏み抜いて落ちてしまいました。直してください。',
    },
    screenshot: {
      en: 'This button opens the Assistant: there, click its camera button, beside the paperclip (in a terminal: “Screenshot”, at the top). You see the picture first; then it goes with your message.',
      fr: 'Ce bouton ouvre l’Assistant : là, cliquez sur son bouton appareil photo, à côté du trombone (dans un terminal : « Capture », en haut). Vous voyez l’image d’abord ; elle part ensuite avec votre message.',
      de: 'Dieser Knopf öffnet den Assistenten: Klicke dort auf seinen Kamera-Knopf neben der Büroklammer (in einem Terminal: „Screenshot“, oben). Du siehst das Bild zuerst; dann geht es mit deiner Nachricht mit.',
      es: 'Este botón abre el Asistente: ahí, haz clic en su botón de la cámara, junto al clip (en una terminal: “Captura”, arriba). Primero ves la imagen; luego se envía con tu mensaje.',
      ja: 'このボタンでアシスタントが開きます：そこで、クリップの横にあるカメラボタンをクリックしてください（ターミナルの場合は、上部の「スクリーンショット」）。まず画像が表示され、その後メッセージと一緒に送られます。',
    },
    learned: {
      en: 'You told the Assistant WHAT goes wrong, not how to fix it - and a screenshot shows it exactly what you see. It found the cause in the game’s code: a bug. It may even have played its own throwaway copy of the game, to see it happen and to check its fix.',
      fr: 'Vous avez dit à l’Assistant CE QUI ne va pas, pas comment le corriger - et une capture d’écran lui montre exactement ce que vous voyez. Il a trouvé la cause dans le code du jeu : un bogue. Il a peut-être même joué sa propre copie jetable du jeu, pour le voir arriver et vérifier sa correction.',
      de: 'Du hast dem Assistenten gesagt, WAS schiefgeht, nicht, wie man es behebt - und ein Screenshot zeigt ihm genau, was du siehst. Er hat die Ursache im Code des Spiels gefunden: einen Fehler. Vielleicht hat er sogar eine eigene Wegwerfkopie des Spiels gespielt, um es passieren zu sehen und seine Lösung zu prüfen.',
      es: 'Le dijiste al Asistente QUÉ falla, no cómo arreglarlo, y una captura de pantalla le muestra exactamente lo que ves. Encontró la causa en el código del juego: un error. Puede que incluso haya jugado a su propia copia desechable del juego, para ver cómo ocurre y comprobar su arreglo.',
      ja: 'アシスタントには、直し方ではなく「何が」おかしいかを伝えました。スクリーンショットは、あなたが見ているものをそのまま見せてくれます。アシスタントはゲームのコードの中に原因、つまりバグを見つけました。使い捨てのゲームのコピーを自分でプレイして、問題が起きるのを確かめ、修正をチェックしたかもしれません。',
    },
    otherWays: {
      en: 'Other ways through: ask for the speakers to hang higher (then she can jump over the hole), or for a step under the plank - any change that gets her across counts.',
      fr: 'D’autres façons de passer : demander que les enceintes pendent plus haut (elle peut alors sauter par-dessus le trou), ou une marche sous la planche - toute modification qui la fait traverser compte.',
      de: 'Andere Wege: Bitte darum, dass die Lautsprecher höher hängen (dann kann sie über das Loch springen), oder um eine Stufe unter dem Brett - jede Änderung, die sie hinüberbringt, zählt.',
      es: 'Otras formas de pasar: pide que los altavoces cuelguen más alto (así puede saltar por encima del agujero), o un escalón bajo la tabla. Vale cualquier cambio que la haga cruzar.',
      ja: 'ほかの通り方：スピーカーをもっと高く吊るしてもらう（そうすれば穴を飛び越えられます）、または板の下に足場を作ってもらう。主人公が渡れる変更なら何でもかまいません。',
    },
  },
};
