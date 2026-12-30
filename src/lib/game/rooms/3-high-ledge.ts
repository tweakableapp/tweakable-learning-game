//==============================================================================
// Room 3 on screen (ROOMS[2] in ../rooms.ts): "The high ledge". The format of a
// room - terrain, things, lights - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const highLedge: Room = {
  id: 'high-ledge',
  title: {
    en: 'The high ledge',
    fr: 'La haute corniche',
    de: 'Der hohe Felsvorsprung',
    es: 'La cornisa alta',
    ja: '高い岩棚',
  },
  learn: {
    en: 'There are many ways to ask for the same thing - and the Assistant can change how the app/game works, not only what is in it.',
    fr: 'Il y a plusieurs façons de demander la même chose - et l’Assistant peut changer le fonctionnement de l’application/du jeu, pas seulement ce qu’il contient.',
    de: 'Man kann auf viele Arten um dasselbe bitten - und der Assistent kann ändern, wie die App / das Spiel funktioniert, nicht nur, was darin ist.',
    es: 'Hay muchas formas de pedir lo mismo, y el Asistente puede cambiar cómo funciona la app/el juego, no solo lo que contiene.',
    ja: '同じことを頼む方法はいくつもあります。そしてアシスタントは、アプリ/ゲームの中身だけでなく、その動き方も変えられます。',
  },
  terrain: [
    '..... ..... ..... .....', // y 0
    '..... ..... ..... .....', // y 1
    '..... ..... ..... .....', // y 2
    '..... ..... ..... .....', // y 3
    '..... ..... ..... .....', // y 4
    '..... ..... ....# #####', // y 5
    '..... ..... ....# #####', // y 6
    '..... ..... ....# #####', // y 7
    '..... ..... ....# #####', // y 8
    '..... ..... ....# #####', // y 9
    '##### ##### ##### #####', // y 10
    '##### ##### ##### #####', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'grass', x: 15, y: 4 },
    { is: 'lantern', x: 16, y: 4 },
    { is: 'door', x: 18, y: 4 },
    {
      is: 'sign',
      x: 5,
      y: 9,
      text: {
        en: 'The road to the show goes on through that door up there, far too high to jump. Ask the Assistant for a way up - any way you like: stairs, a higher jump, something else entirely.',
        fr: 'La route du concert continue par cette porte là-haut, bien trop haut pour sauter. Demandez à l’Assistant un moyen d’y monter - celui que vous voulez : un escalier, un saut plus haut, ou tout autre chose.',
        de: 'Der Weg zur Show geht durch die Tür da oben weiter, viel zu hoch zum Springen. Bitte den Assistenten um einen Weg nach oben - ganz wie du willst: eine Treppe, einen höheren Sprung, etwas ganz anderes.',
        es: 'El camino al concierto sigue por esa puerta de ahí arriba, demasiado alta para saltar. Pídele al Asistente una forma de subir, la que quieras: escaleras, un salto más alto, algo totalmente distinto.',
        ja: 'ライブへの道は、あの上のドアの先に続いています。高すぎてジャンプでは届きません。上に行く方法をアシスタントに頼んでください。方法は自由です：階段、もっと高いジャンプ、まったく別の何か。',
      },
    },
    { is: 'grass', x: 9, y: 9 },
    { is: 'tree', x: 11, y: 9 },
    { is: 'flowers', x: 13, y: 9 },
    { is: 'rock', x: 12, y: 9 },
  ],
  doorTo: 3,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Jump at the ledge: even your best jump stops halfway up.',
        fr: 'Sautez vers la corniche : même votre meilleur saut s’arrête à mi-hauteur.',
        de: 'Spring zum Vorsprung: Selbst dein bester Sprung endet auf halber Höhe.',
        es: 'Salta hacia la cornisa: hasta tu mejor salto se queda a medio camino.',
        ja: '岩棚に向かってジャンプしてください：最高のジャンプでも途中までしか届きません。',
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
        en: 'Ask the Assistant for a way up, your way: stairs, a ladder, a higher jump... There is no single right request. Or let the game ask for you - pick one of these three:',
        fr: 'Demandez à l’Assistant un moyen de monter, à votre façon : un escalier, une échelle, un saut plus haut... Il n’y a pas une seule bonne demande. Ou laissez le jeu demander pour vous - choisissez l’une de ces trois :',
        de: 'Bitte den Assistenten auf deine Art um einen Weg nach oben: eine Treppe, eine Leiter, einen höheren Sprung... Es gibt nicht die eine richtige Bitte. Oder lass das Spiel für dich fragen - wähl eine dieser drei:',
        es: 'Pídele al Asistente una forma de subir, a tu manera: escaleras, una escalera de mano, un salto más alto... No hay una única petición correcta. O deja que el juego lo pida por ti: elige una de estas tres:',
        ja: '上に登る方法を、好きなやり方でアシスタントに頼んでください：階段、はしご、もっと高いジャンプ...正しい頼み方はひとつではありません。または、ゲームに代わりに頼んでもらうこともできます（次の3つから1つ選んでください）：',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'This one can take longer than the statue: a way up often changes how the game works, not only what is in the room, and the Assistant may even try it first in a temporary copy of the game. Then look at what changed and press `Apply changes`: the room comes back with your change.',
        fr: 'Celle-ci peut prendre plus de temps que la statue : un moyen de monter change souvent le fonctionnement du jeu, pas seulement ce que contient la salle, et l’Assistant peut même l’essayer d’abord dans une copie temporaire du jeu. Puis regardez ce qui a changé et appuyez sur `Appliquer` : la salle revient avec votre modification.',
        de: 'Das kann länger dauern als bei der Statue: Ein Weg nach oben ändert oft, wie das Spiel funktioniert, nicht nur, was im Raum ist, und der Assistent probiert es vielleicht sogar zuerst in einer vorübergehenden Kopie des Spiels aus. Sieh dir dann an, was sich geändert hat, und drück `Übernehmen`: Der Raum kommt mit deiner Änderung zurück.',
        es: 'Esto puede tardar más que la estatua: una forma de subir suele cambiar cómo funciona el juego, no solo lo que hay en la sala, y puede que el Asistente incluso la pruebe primero en una copia temporal del juego. Luego mira qué cambió y pulsa `Aplicar cambios`: la sala vuelve con tu cambio.',
        ja: '今回は像のときより時間がかかることがあります：上に行く方法は、部屋の中身だけでなくゲームの動き方を変えることが多く、アシスタントがまずゲームの一時的なコピーで試すこともあります。その後、何が変わったかを見て`変更を適用`を押してください：変更が反映された部屋が戻ってきます。',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Climb up to the door.',
        fr: 'Montez jusqu’à la porte.',
        de: 'Klettere hinauf zur Tür.',
        es: 'Sube hasta la puerta.',
        ja: 'ドアまで登ってください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "The high ledge", add stairs that lead up to the door.',
      fr: 'Dans la salle « La haute corniche », ajoute un escalier qui monte jusqu’à la porte.',
      de: 'Füge im Raum „Der hohe Felsvorsprung“ eine Treppe hinzu, die zur Tür hinaufführt.',
      es: 'En la sala “La cornisa alta”, añade unas escaleras que suban hasta la puerta.',
      ja: '「高い岩棚」の部屋で、ドアまで上れる階段を追加してください。',
    },
    otherAsks: [
      {
        en: 'In the room "The high ledge", add a ladder up to the door that the hero climbs with the up arrow.',
        fr: 'Dans la salle « La haute corniche », ajoute une échelle jusqu’à la porte, que l’héroïne grimpe avec la flèche du haut.',
        de: 'Füge im Raum „Der hohe Felsvorsprung“ eine Leiter zur Tür hinzu, die die Heldin mit der Pfeiltaste nach oben hinaufklettert.',
        es: 'En la sala “La cornisa alta”, añade hasta la puerta una escalera de mano que la heroína suba con la flecha hacia arriba.',
        ja: '「高い岩棚」の部屋で、主人公が上矢印キーで登れる、ドアまでのはしごを追加してください。',
      },
      {
        en: 'In the room "The high ledge", add a trampoline in front of the ledge that bounces the hero up to the door.',
        fr: 'Dans la salle « La haute corniche », ajoute un trampoline devant la corniche, qui fait rebondir l’héroïne jusqu’à la porte.',
        de: 'Füge im Raum „Der hohe Felsvorsprung“ vor dem Vorsprung ein Trampolin hinzu, das die Heldin zur Tür hinaufschleudert.',
        es: 'En la sala “La cornisa alta”, añade delante de la cornisa una cama elástica que haga rebotar a la heroína hasta la puerta.',
        ja: '「高い岩棚」の部屋で、岩棚の手前に、主人公をドアまで跳ね上げるトランポリンを追加してください。',
      },
    ],
    learned: {
      en: 'You described what you wanted in your own words, and the Assistant found how to make it happen. There is never one right way to ask.',
      fr: 'Vous avez décrit ce que vous vouliez avec vos mots, et l’Assistant a trouvé comment le réaliser. Il n’y a jamais une seule bonne façon de demander.',
      de: 'Du hast mit deinen eigenen Worten beschrieben, was du wolltest, und der Assistent hat herausgefunden, wie es geht. Es gibt nie nur eine richtige Art zu fragen.',
      es: 'Describiste lo que querías con tus propias palabras, y el Asistente encontró cómo hacerlo realidad. Nunca hay una única forma correcta de pedir.',
      ja: '自分の言葉でしたいことを説明すると、アシスタントがそれを実現する方法を見つけました。頼み方に、ただひとつの正解はありません。',
    },
    otherWays: {
      en: 'Other ways up: a higher jump (a rule of the whole world - it stays for the next rooms), a ladder, a trampoline, a floating platform, a lower ledge.',
      fr: 'D’autres façons de monter : un saut plus haut (une règle de tout le monde - elle reste pour les salles suivantes), une échelle, un trampoline, une plateforme flottante, une corniche plus basse.',
      de: 'Andere Wege nach oben: ein höherer Sprung (eine Regel der ganzen Welt - sie bleibt für die nächsten Räume), eine Leiter, ein Trampolin, eine schwebende Plattform, ein niedrigerer Vorsprung.',
      es: 'Otras formas de subir: un salto más alto (una regla del mundo entero del juego: se mantiene en las próximas salas), una escalera de mano, una cama elástica, una plataforma flotante, una cornisa más baja.',
      ja: 'ほかの登り方：もっと高いジャンプ（世界全体のルールなので、次の部屋以降もそのままです）、はしご、トランポリン、浮かぶ足場、もっと低い岩棚。',
    },
  },
};
