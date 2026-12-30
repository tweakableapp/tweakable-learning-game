//==============================================================================
// Room 7 on screen (ROOMS[6] in ../rooms.ts): "The restless platform". The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts. Each terrain row ends with its row number (y), the y of the
// things.
//==============================================================================

import type { Room } from '../rooms';

export const restlessPlatform: Room = {
  id: 'restless-platform',
  title: {
    en: 'The restless platform',
    fr: 'La plateforme agitée',
    de: 'Die ruhelose Plattform',
    es: 'La plataforma inquieta',
    ja: '落ち着かない足場',
  },
  learn: {
    en: 'Going on in the same chat: the Assistant remembers what you asked before.',
    fr: 'Continuer dans la même conversation : l’Assistant se souvient de ce que vous avez demandé.',
    de: 'Im selben Chat weitermachen: Der Assistent weiß noch, worum du vorher gebeten hast.',
    es: 'Seguir en el mismo chat: el Asistente recuerda lo que le pediste antes.',
    ja: '同じ会話で続けること：アシスタントは前に頼んだことを覚えています。',
  },
  /**
   * Under the stage. The stage (the stone block on the right) is far too high
   * to jump to; the roadies' gear lift (columns 11-12) would carry the hero up
   * to it, but it is jammed - and its motor is stuck on full speed.
   */
  wall: 'brick',
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: :::== =====', // y 4
    '::::: ::::: :::== =====', // y 5
    '::::: ::::: :::== =====', // y 6
    '::::: ::::: :::== =====', // y 7
    '::::: ::::: :::== =====', // y 8
    '::::: ::::: :::== =====', // y 9
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 9, y: 1 },
    { is: 'bandposter', x: 4, y: 5 },
    { is: 'bandposter', x: 8, y: 4, look: 'singer' },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'The roadies’ gear lift: up to the stage. JAMMED!',
        fr: 'Le monte-charge des roadies : vers la scène. BLOQUÉ !',
        de: 'Der Materiallift der Roadies: hinauf zur Bühne. KLEMMT!',
        es: 'El montacargas de los roadies: sube al escenario. ¡ATASCADO!',
        ja: 'ローディーの機材リフト：ステージ行き。故障中！',
      },
    },
    { is: 'amp', x: 8, y: 9 },
    { is: 'amp', x: 9, y: 9 },
    { is: 'lift', x: 11, y: 9, top: 3, moving: false, speed: 400 },
    { is: 'door', x: 17, y: 3, look: 'concert' },
  ],
  doorTo: 7,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Step onto the roadies’ gear lift: it is jammed.',
        fr: 'Montez sur le monte-charge des roadies : il est bloqué.',
        de: 'Stell dich auf den Materiallift der Roadies: Er klemmt.',
        es: 'Súbete al montacargas de los roadies: está atascado.',
        ja: 'ローディーの機材リフトに乗ってみてください：動かなくなっています。',
      },
      check: 'lift',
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
        en: 'Ask the Assistant to make it move. Or:',
        fr: 'Demandez à l’Assistant de le faire bouger. Ou :',
        de: 'Bitte den Assistenten, ihn in Bewegung zu setzen. Oder:',
        es: 'Pídele al Asistente que lo haga moverse. O:',
        ja: 'リフトを動かすよう、アシスタントに頼んでください。または：',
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
        en: 'Too fast to ride? Tell the Assistant, in the same chat - no need to say which lift, it remembers. Then apply its change. Or:',
        fr: 'Trop rapide pour monter dessus ? Dites-le à l’Assistant, dans la même conversation - pas besoin de dire quel monte-charge, il s’en souvient. Puis appliquez sa modification. Ou :',
        de: 'Zu schnell zum Mitfahren? Sag es dem Assistenten im selben Chat - du musst nicht sagen, welcher Lift, er weiß es noch. Übernimm dann seine Änderung. Oder:',
        es: '¿Demasiado rápido para subirte? Díselo al Asistente, en el mismo chat: no hace falta decir qué montacargas, lo recuerda. Luego aplica su cambio. O:',
        ja: '速すぎて乗れませんか？同じチャットでアシスタントに伝えてください。どのリフトかは言わなくても覚えています。それから、変更を適用してください。または：',
      },
      check: 'applied-again',
      action: 'followUp',
    },
    {
      text: {
        en: 'Ride the lift up to the door.',
        fr: 'Montez avec le monte-charge jusqu’à la porte.',
        de: 'Fahr mit dem Lift hinauf zur Tür.',
        es: 'Sube en el elevador hasta la puerta.',
        ja: 'リフトに乗ってドアまで上がってください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make the lift move.',
      fr: 'Fais bouger le monte-charge.',
      de: 'Setz den Lift in Bewegung.',
      es: 'Haz que el elevador se mueva.',
      ja: 'リフトを動かしてください。',
    },
    followUp: {
      text: {
        en: 'Too fast to ride? Tell the Assistant, in the same chat - no need to say which lift, it remembers:',
        fr: 'Trop rapide pour monter dessus ? Dites-le à l’Assistant, dans la même conversation - pas besoin de dire quel monte-charge, il s’en souvient :',
        de: 'Zu schnell zum Mitfahren? Sag es dem Assistenten im selben Chat - du musst nicht sagen, welcher Lift, er weiß es noch:',
        es: '¿Demasiado rápido para subirte? Díselo al Asistente, en el mismo chat: no hace falta decir qué montacargas, lo recuerda:',
        ja: '速すぎて乗れませんか？同じチャットでアシスタントに伝えてください。どのリフトかは言わなくても覚えています：',
      },
      ask: {
        en: 'It’s too fast. Make it slower, so I can ride it.',
        fr: 'C’est trop rapide. Ralentis-le, pour que je puisse monter dessus.',
        de: 'Er ist zu schnell. Mach ihn langsamer, damit ich mitfahren kann.',
        es: 'Va demasiado rápido. Hazlo más lento para que pueda subirme.',
        ja: '速すぎます。乗れるように、もっと遅くしてください。',
      },
    },
    learned: {
      en: 'The Assistant remembers your conversation: “slower” was enough - no need to say again which lift. Start a New chat when you change topic: its answers stay sharp, and cost less.',
      fr: 'L’Assistant se souvient de votre conversation : « plus lent » a suffi - pas besoin de redire quel monte-charge. Commencez une Nouvelle conversation quand vous changez de sujet : ses réponses restent précises, et coûtent moins cher.',
      de: 'Der Assistent erinnert sich an eure Unterhaltung: „langsamer“ hat gereicht - du musstest nicht noch einmal sagen, welcher Lift. Klicke auf „Neuer Chat“, wenn du das Thema wechselst: Seine Antworten bleiben treffsicher und kosten weniger.',
      es: 'El Asistente recuerda tu conversación: con “más lento” bastó, sin repetir qué montacargas. Empieza un `Nuevo chat` cuando cambies de tema: sus respuestas siguen siendo precisas, y cuestan menos.',
      ja: 'アシスタントは会話を覚えています：「もっと遅く」だけで十分で、どのリフトかをもう一度言う必要はありません。話題を変えるときは「新しいチャット」を始めてください：回答の精度が保たれ、コストも下がります。',
    },
    otherWays: {
      en: 'Other ways through: stairs up to the stage, a much higher jump, or a lift that waits for you at the top.',
      fr: 'D’autres façons de passer : un escalier jusqu’à la scène, un saut bien plus haut, ou un monte-charge qui vous attend en haut.',
      de: 'Andere Wege: eine Treppe zur Bühne, ein viel höherer Sprung oder ein Lift, der oben auf dich wartet.',
      es: 'Otras formas de pasar: unas escaleras hasta el escenario, un salto mucho más alto o un elevador que te espere arriba.',
      ja: 'ほかの通り方：ステージまでの階段、ずっと高いジャンプ、上で待っていてくれるリフト。',
    },
  },
};
