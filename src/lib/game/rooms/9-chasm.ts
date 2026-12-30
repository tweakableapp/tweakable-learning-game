//==============================================================================
// Room 9 on screen (ROOMS[8] in ../rooms.ts): "The chasm". The format of a
// room - terrain, things, lights - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const chasm: Room = {
  id: 'chasm',
  title: { en: 'The chasm', fr: 'Le gouffre', de: 'Der Abgrund', es: 'El abismo', ja: '奈落' },
  learn: {
    en: 'One change can reach the whole app: change a rule of the world, like gravity, and every room changes at once.',
    fr: 'Une seule modification peut toucher toute l’application : changez une règle du monde, comme la gravité, et toutes les salles changent d’un coup.',
    de: 'Eine einzige Änderung kann die ganze App betreffen: Ändere eine Regel der Welt, etwa die Schwerkraft, und jeder Raum ändert sich auf einmal.',
    es: 'Un solo cambio puede afectar a toda la app: cambia una regla del mundo, como la gravedad, y todas las salas cambian a la vez.',
    ja: '1つの変更がアプリ全体に及ぶこともあります：重力のような世界のルールを変えると、すべての部屋が一度に変わります。',
  },
  /**
   * The orchestra pit, between the wings (left) and the stage (right): 7 tiles
   * wide (columns 6-12), and no floor at the bottom - a fall sends the hero
   * back to the start. Her best jump carries her about 4 tiles across, with the
   * gravity of rules.ts. The worm orchestra plays down in the pit.
   */
  wall: 'crimson',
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
    '===== =:::: :::== =====', // y 10
    '===== =:::: :::== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 9, y: 1 },
    { is: 'garland', x: 15, y: 1 },
    { is: 'bandposter', x: 2, y: 5, look: 'singer' },
    {
      is: 'sign',
      x: 4,
      y: 9,
      text: {
        en: 'The orchestra pit. Mind the gap: nobody jumps that far - not with this gravity.',
        fr: 'La fosse d’orchestre. Attention au vide : personne ne saute aussi loin - pas avec cette gravité.',
        de: 'Der Orchestergraben. Vorsicht, Lücke: So weit springt niemand - nicht mit dieser Schwerkraft.',
        es: 'El foso de la orquesta. Cuidado con el hueco: nadie salta tan lejos, no con esta gravedad.',
        ja: 'オーケストラピット。すき間に注意：この重力では、誰もそこまで跳べません。',
      },
    },
    { is: 'orchestra', x: 9, y: 11 },
    { is: 'amp', x: 14, y: 9 },
    { is: 'amp', x: 15, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 9,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Try to jump over the orchestra pit: it is too wide.',
        fr: 'Essayez de sauter par-dessus la fosse d’orchestre : elle est trop large.',
        de: 'Versuch, über den Orchestergraben zu springen: Er ist zu breit.',
        es: 'Intenta saltar por encima del foso de la orquesta: es demasiado ancho.',
        ja: 'オーケストラピットを跳び越えてみてください：幅が広すぎます。',
      },
      check: 'jump',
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
        en: 'Think bigger than this room: ask the Assistant to change a rule of the world - gravity. Or:',
        fr: 'Voyez plus grand que cette salle : demandez à l’Assistant de changer une règle du monde - la gravité. Ou :',
        de: 'Denk größer als dieser Raum: Bitte den Assistenten, eine Regel der Welt zu ändern - die Schwerkraft. Oder:',
        es: 'Piensa más allá de esta sala: pídele al Asistente que cambie una regla del mundo, la gravedad. O:',
        ja: 'この部屋より大きく考えましょう：世界のルール、つまり重力を変えるようアシスタントに頼んでください。または：',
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
        en: 'Float over the pit to the door.',
        fr: 'Flottez par-dessus la fosse jusqu’à la porte.',
        de: 'Schwebe über den Graben zur Tür.',
        es: 'Flota sobre el foso hasta la puerta.',
        ja: 'ピットの上を浮かんで、ドアまで行ってください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make gravity like on the moon.',
      fr: 'Mets une gravité comme sur la Lune.',
      de: 'Mach die Schwerkraft wie auf dem Mond.',
      es: 'Haz que la gravedad sea como la de la Luna.',
      ja: '重力を月のようにしてください。',
    },
    learned: {
      en: 'You changed a rule of the world, not just this room: every room has moon gravity now. Go back to previous rooms to confirm that if you want! In the next room too, moon gravity comes with you - see what it does there. One rule, one line - and the whole game changed.',
      fr: 'Vous avez changé une règle du monde, pas seulement cette salle : toutes les salles ont maintenant la gravité de la Lune. Retournez dans les salles précédentes pour le vérifier si vous voulez ! Dans la salle suivante aussi, la gravité de la Lune vous suit - voyez ce qu’elle y change. Une règle, une ligne - et tout le jeu a changé.',
      de: 'Du hast eine Regel der Welt geändert, nicht nur diesen Raum: Jetzt hat jeder Raum Mondschwerkraft. Geh in frühere Räume zurück, um das zu überprüfen, wenn du willst! Auch in den nächsten Raum kommt die Mondschwerkraft mit - sieh, was sie dort anstellt. Eine Regel, eine Zeile - und das ganze Spiel hat sich verändert.',
      es: 'Cambiaste una regla del mundo, no solo esta sala: ahora todas las salas tienen gravedad lunar. ¡Vuelve a las salas anteriores para comprobarlo si quieres! En la siguiente sala, la gravedad lunar también te acompaña: mira lo que hace allí. Una regla, una línea, y todo el juego cambió.',
      ja: 'この部屋だけでなく、世界のルールを変えました：今はどの部屋も月の重力です。確かめたければ、前の部屋に戻ってみてください！次の部屋にも月の重力はついてきます。そこで何が起きるか見てみてください。ルールひとつ、1行だけで、ゲーム全体が変わりました。',
    },
    otherWays: {
      en: 'Other ways through: a bridge over the pit, a much longer jump, or a hero who runs much faster.',
      fr: 'D’autres façons de passer : un pont au-dessus de la fosse, un saut bien plus long, ou une héroïne qui court bien plus vite.',
      de: 'Andere Wege: eine Brücke über den Graben, ein viel längerer Sprung oder eine Heldin, die viel schneller läuft.',
      es: 'Otras formas de pasar: un puente sobre el foso, un salto mucho más largo o una heroína que corra mucho más rápido.',
      ja: 'ほかの通り方：オーケストラピットに架ける橋、ずっと長いジャンプ、ずっと速く走る主人公。',
    },
  },
};
