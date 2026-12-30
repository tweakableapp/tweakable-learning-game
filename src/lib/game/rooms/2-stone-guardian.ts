//==============================================================================
// Room 2 on screen (ROOMS[1] in ../rooms.ts): "The stone guardian". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const stoneGuardian: Room = {
  id: 'stone-guardian',
  title: {
    en: 'The stone guardian',
    fr: 'Le gardien de pierre',
    de: 'Der Steinwächter',
    es: 'El guardián de piedra',
    ja: '石の守護者',
  },
  learn: {
    en: 'Asking the Assistant to change the game - then looking at its change and applying it.',
    fr: 'Demander à l’Assistant de modifier le jeu - puis regarder sa modification et l’appliquer.',
    de: 'Den Assistenten bitten, das Spiel zu ändern - dann seine Änderung ansehen und übernehmen.',
    es: 'Pedirle al Asistente que cambie el juego, y luego mirar su cambio y aplicarlo.',
    ja: 'アシスタントにゲームの変更を頼み、その変更を確認して適用すること。',
  },
  terrain: [
    '..... ..... ..... .....', // y 0
    '..... ..... ..... .....', // y 1
    '..... ..... ..... .....', // y 2
    '..... ..... ..... ====.', // y 3
    '..... ..... ....= =====', // y 4
    '..... ..... ....= =====', // y 5
    '..... ..... ....= =====', // y 6
    '..... ..... ....= =:::=', // y 7
    '..... ..... ....: ::::=', // y 8
    '..... ..... ....: ::::=', // y 9
    '##### ##### ##### #####', // y 10
    '##### ##### ##### #####', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'tree', x: 3, y: 9 },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'A stone guardian blocks the shortcut to the show, and the roof is far too high to jump. Only one thing works here: ask the Assistant (the button at the top of the window) to take the statue away.',
        fr: 'Un gardien de pierre bloque le raccourci vers le concert, et le toit est bien trop haut pour sauter. Une seule chose marche ici : demander à l’Assistant (le bouton en haut de la fenêtre) d’enlever la statue.',
        de: 'Ein Steinwächter versperrt die Abkürzung zur Show, und das Dach ist viel zu hoch zum Springen. Hier hilft nur eins: Bitte den Assistenten (den Knopf oben im Fenster), die Statue wegzunehmen.',
        es: 'Un guardián de piedra bloquea el atajo hacia el concierto, y el techo está demasiado alto para saltarlo. Aquí solo funciona una cosa: pedirle al Asistente (el botón de la parte superior de la ventana) que quite la estatua.',
        ja: '石の守護者がライブ会場への近道をふさいでいて、屋根は高すぎて跳び越えられません。ここで使える方法はひとつだけです：アシスタント（ウィンドウ上部のボタン）に、像を取り除くよう頼んでください。',
      },
    },
    { is: 'grass', x: 9, y: 9 },
    { is: 'flowers', x: 11, y: 9 },
    { is: 'bush', x: 13, y: 9 },
    { is: 'guardian', x: 14, y: 9 },
    { is: 'lantern', x: 16, y: 9 },
    { is: 'door', x: 17, y: 9 },
  ],
  doorTo: 2,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the statue: it blocks the only door, and no jump gets over the roof.',
        fr: 'Approchez-vous de la statue : elle bloque la seule porte, et aucun saut ne passe par-dessus le toit.',
        de: 'Geh zur Statue: Sie versperrt die einzige Tür, und kein Sprung kommt über das Dach.',
        es: 'Acércate a la estatua: bloquea la única puerta, y ningún salto pasa por encima del techo.',
        ja: '像に近づいてください：唯一のドアをふさいでいて、ジャンプしても屋根を越えられません。',
      },
      check: 'blocked',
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
        en: 'Open the Assistant with this button, at the top right of the window, and ask it to change this room, in your own words. Or let the game ask for you:',
        fr: 'Ouvrez l’Assistant avec ce bouton, en haut à droite de la fenêtre, et demandez-lui de changer cette salle, avec vos mots. Ou laissez le jeu demander pour vous :',
        de: 'Öffne den Assistenten mit diesem Knopf oben rechts im Fenster und bitte ihn mit deinen eigenen Worten, diesen Raum zu ändern. Oder lass das Spiel für dich fragen:',
        es: 'Abre el Asistente con este botón, arriba a la derecha de la ventana, y pídele que cambie esta sala, con tus propias palabras. O deja que el juego lo pida por ti:',
        ja: 'このボタン（ウィンドウの右上）でアシスタントを開き、この部屋を変更するよう、自分の言葉で頼んでください。または、ゲームに代わりに頼んでもらうこともできます：',
      },
      icon: 'assistant',
      check: 'asked',
      action: 'ask',
      note: {
        en: 'The Assistant needs some time to make a change. The more complex the request, the longer it takes: a minute or so for a small change like this one, several minutes for a big one.',
        fr: 'L’Assistant a besoin d’un peu de temps pour faire une modification. Plus la demande est complexe, plus c’est long : une minute environ pour une petite modification comme celle-ci, plusieurs minutes pour une grosse.',
        de: 'Der Assistent braucht etwas Zeit für eine Änderung. Je komplexer die Bitte, desto länger dauert es: etwa eine Minute für eine kleine Änderung wie diese, mehrere Minuten für eine große.',
        es: 'El Asistente necesita algo de tiempo para hacer un cambio. Cuanto más compleja es la petición, más tarda: más o menos un minuto para un cambio pequeño como este, varios minutos para uno grande.',
        ja: 'アシスタントが変更を行うには少し時間がかかります。リクエストが複雑なほど時間がかかります：今回のような小さな変更なら1分ほど、大きな変更なら数分です。',
      },
    },
    {
      text: {
        en: 'Look at the files that changed: the Assistant shows you its change before anything is kept. The room itself changes only once you apply it.',
        fr: 'Regardez les fichiers modifiés : l’Assistant vous montre sa modification avant que rien ne soit gardé. La salle ne change qu’une fois la modification appliquée.',
        de: 'Sieh dir die geänderten Dateien an: Der Assistent zeigt dir seine Änderung, bevor etwas davon übernommen wird. Der Raum selbst ändert sich erst, wenn du sie übernimmst.',
        es: 'Mira los archivos que cambiaron: el Asistente te muestra su cambio antes de conservar nada. La sala solo cambia cuando lo aplicas.',
        ja: '変更されたファイルを見てください：アシスタントは、何かを残す前に変更内容を見せてくれます。部屋そのものが変わるのは、変更を適用したときだけです。',
      },
      check: 'review',
      action: 'review',
    },
    {
      text: {
        en: 'Press `Apply changes`: the room comes back with your change.',
        fr: 'Appuyez sur `Appliquer` : la salle revient avec votre modification.',
        de: 'Drück `Übernehmen`: Der Raum kommt mit deiner Änderung zurück.',
        es: 'Pulsa `Aplicar cambios`: la sala vuelve con tu cambio.',
        ja: '`変更を適用`を押してください：変更が反映された部屋に戻ります。',
      },
      check: 'applied',
    },
    {
      text: {
        en: 'Walk through the door.',
        fr: 'Passez la porte.',
        de: 'Geh durch die Tür.',
        es: 'Cruza la puerta.',
        ja: 'ドアを通り抜けてください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "The stone guardian", remove the stone statue that blocks the door.',
      fr: 'Dans la salle « Le gardien de pierre », enlève la statue de pierre qui bloque la porte.',
      de: 'Entferne im Raum „Der Steinwächter“ die Steinstatue, die die Tür versperrt.',
      es: 'En la sala “El guardián de piedra”, quita la estatua de piedra que bloquea la puerta.',
      ja: '「石の守護者」の部屋で、ドアをふさいでいる石像を取り除いてください。',
    },
    learned: {
      en: 'You asked the Assistant for a change, checked it and applied it. Every Tweakable application changes this way: you ask, you check, you keep it.',
      fr: 'Vous avez demandé une modification à l’Assistant, vous l’avez vérifiée et appliquée. Toutes les applications Tweakable se modifient ainsi : vous demandez, vous vérifiez, vous gardez.',
      de: 'Du hast den Assistenten um eine Änderung gebeten, sie geprüft und übernommen. So ändert sich jede Tweakable-App: Du bittest, du prüfst, du behältst.',
      es: 'Le pediste un cambio al Asistente, lo revisaste y lo aplicaste. Toda app de Tweakable cambia así: pides, revisas, conservas.',
      ja: 'アシスタントに変更を頼み、確認して、適用しました。どのTweakableアプリもこうして変わります：頼んで、確認して、残す。',
    },
    otherWays: {
      en: 'Other ways to get through: stairs over the guardian, a guardian who steps aside, a hero who walks through stone. Any change that gets you to the door counts.',
      fr: 'D’autres façons de passer : un escalier par-dessus le gardien, un gardien qui s’écarte, une héroïne qui traverse la pierre. Toute modification qui vous mène à la porte compte.',
      de: 'Andere Wege: eine Treppe über den Wächter, ein Wächter, der zur Seite tritt, eine Heldin, die durch Stein geht. Jede Änderung, die dich zur Tür bringt, zählt.',
      es: 'Otras formas de pasar: unas escaleras por encima del guardián, un guardián que se aparte, una heroína que atraviese la piedra. Vale cualquier cambio que te lleve hasta la puerta.',
      ja: 'ほかの通り方：守護者を越える階段、脇によける守護者、石をすり抜ける主人公。ドアまでたどり着ける変更なら何でもかまいません。',
    },
  },
};
