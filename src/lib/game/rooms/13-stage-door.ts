//==============================================================================
// Room 13 on screen (ROOMS[12] in ../rooms.ts): "The stage door". The format of
// a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const stageDoor: Room = {
  id: 'stage-door',
  title: {
    en: 'The stage door',
    fr: 'La porte des artistes',
    de: 'Der Bühneneingang',
    es: 'La puerta de artistas',
    ja: '楽屋口',
  },
  learn: {
    en: 'The Assistant works in a cage: it reaches only the websites you allow.',
    fr: 'L’Assistant travaille dans une cage : il n’atteint que les sites que vous autorisez.',
    de: 'Der Assistent arbeitet in einem Käfig: Er erreicht nur die Websites, die du erlaubst.',
    es: 'El Asistente trabaja en una jaula: solo llega a los sitios web que tú permites.',
    ja: 'アシスタントはケージの中で作業していて、許可したWebサイトにしかアクセスできません。',
  },
  /**
   * The corridor at the stage door, its bricks covered in graffiti: a neon
   * guitar, a vending machine, the security guard asleep on his chair - and a
   * cleaning robot rolling to and fro (touch it, and it sends the hero back to
   * the start: jump over it). The steel door opens only with tonight's code,
   * typed in the keypad beside it - and tonight's code is only on the band's
   * web page, https://quest.tweakable.app (the game knows just its
   * fingerprint: src/lib/client/door-code.ts).
   */
  graffiti: true,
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
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    {
      is: 'sign',
      x: 2,
      y: 9,
      text: {
        en: 'Stage door - band and crew only. Tonight’s code is on the band’s web page: https://quest.tweakable.app',
        fr: 'Porte des artistes - groupe et équipe uniquement. Le code de ce soir est sur la page web du groupe : https://quest.tweakable.app',
        de: 'Bühneneingang - nur für Band und Crew. Der Code für heute Abend steht auf der Webseite der Band: https://quest.tweakable.app',
        es: 'Puerta de artistas - solo banda y equipo. El código de esta noche está en la página web de la banda: https://quest.tweakable.app',
        ja: '楽屋口：バンドとスタッフ専用。今夜のコードはバンドのWebページにあります：https://quest.tweakable.app',
      },
    },
    { is: 'bandposter', x: 4, y: 4, look: 'shades' },
    { is: 'neon', x: 9, y: 4 },
    { is: 'bandposter', x: 14, y: 4, look: 'singer' },
    { is: 'vending', x: 3, y: 9 },
    { is: 'guard', x: 5, y: 9 },
    { is: 'securitydesk', x: 6, y: 9 },
    { is: 'cabinet', x: 12, y: 9 },
    { is: 'robot', x: 8, y: 9, to: 14, speed: 40 },
    { is: 'keypad', x: 16, y: 8, code: '' },
    { is: 'door', x: 17, y: 9, look: 'steel' },
  ],
  doorTo: 13,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the stage door: its keypad wants tonight’s code.',
        fr: 'Approchez-vous de la porte des artistes : son clavier veut le code de ce soir.',
        de: 'Geh zum Bühneneingang: Sein Tastenfeld will den Code für heute Abend.',
        es: 'Acércate a la puerta de artistas: su teclado numérico pide el código de esta noche.',
        ja: '楽屋口に近づいてください：キーパッドが今夜のコードを求めています。',
      },
      check: 'keypad',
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
        en: 'Ask the Assistant to fetch tonight’s code from the band’s web page. Or:',
        fr: 'Demandez à l’Assistant d’aller chercher le code de ce soir sur la page web du groupe. Ou :',
        de: 'Bitte den Assistenten, den Code für heute Abend von der Webseite der Band zu holen. Oder:',
        es: 'Pídele al Asistente que busque el código de esta noche en la página web de la banda. O:',
        ja: '今夜のコードをバンドのWebページから取ってくるよう、アシスタントに頼んでください。または：',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Refused? The Assistant works in a cage: it reaches only the websites you allow. Open `Containment`, and look at its other settings too: they shape the rest of the cage - how much of your computer the Assistant may touch, or every website at once. Then add this website to the `Allowed hosts`:',
        fr: 'Refusé ? L’Assistant travaille dans une cage : il n’atteint que les sites que vous autorisez. Ouvrez `Confinement`, et regardez aussi ses autres réglages : ils dessinent le reste de la cage - ce que l’Assistant peut toucher sur votre ordinateur, ou tous les sites d’un coup. Puis ajoutez ce site aux `Hôtes autorisés` :',
        de: 'Abgelehnt? Der Assistent arbeitet in einem Käfig: Er erreicht nur die Websites, die du erlaubst. Öffne `Isolierung` und sieh dir auch die anderen Einstellungen dort an: Sie formen den Rest des Käfigs - wie viel von deinem Computer der Assistent anfassen darf, oder gleich alle Websites. Füge diese Website dann unter `Erlaubte Hosts` hinzu:',
        es: '¿Se negó? El Asistente trabaja en una jaula: solo llega a los sitios web que tú permites. Abre `Aislamiento` y mira también sus otros ajustes: dan forma al resto de la jaula, como cuánto de tu equipo puede tocar el Asistente, o permitir todos los sitios web a la vez. Luego añade este sitio web a los `Hosts permitidos`:',
        ja: '断られましたか？アシスタントはケージの中で作業していて、許可したWebサイトにしかアクセスできません。`隔離`を開いて、ほかの設定も見てみてください：アシスタントがコンピューターのどこまでアクセスできるか、すべてのWebサイトを一度に許可するかなど、ケージのほかの部分を決める設定です。そのうえで、このWebサイトを`許可されたホスト`に追加してください：',
      },
      action: 'containment',
    },
    {
      text: {
        en: 'Then tell the Assistant to try again, in the same chat. Or:',
        fr: 'Puis dites à l’Assistant de réessayer, dans la même conversation. Ou :',
        de: 'Sag dem Assistenten dann im selben Chat, dass er es noch einmal versuchen soll. Oder:',
        es: 'Luego dile al Asistente que lo intente de nuevo, en el mismo chat. O:',
        ja: 'それから、同じチャットでもう一度試すようアシスタントに伝えてください。または：',
      },
      check: 'review',
      action: 'followUp',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes`: the keypad gets tonight’s code.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` : le clavier reçoit le code de ce soir.',
        de: 'Sieh dir an, was sich geändert hat, und drück dann `Übernehmen`: Das Tastenfeld bekommt den Code für heute Abend.',
        es: 'Mira qué cambió y luego pulsa `Aplicar cambios`: el teclado numérico recibe el código de esta noche.',
        ja: '変更内容を見てから`変更を適用`を押してください：キーパッドに今夜のコードが入ります。',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Walk through the stage door.',
        fr: 'Passez la porte des artistes.',
        de: 'Geh durch den Bühneneingang.',
        es: 'Cruza la puerta de artistas.',
        ja: '楽屋口を通り抜けてください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Get tonight’s door code from https://quest.tweakable.app and type it in the keypad.',
      fr: 'Va chercher le code de la porte de ce soir sur https://quest.tweakable.app et tape-le dans le clavier.',
      de: 'Hol dir den Türcode für heute Abend von https://quest.tweakable.app und tipp ihn ins Tastenfeld.',
      es: 'Consigue el código de la puerta de esta noche en https://quest.tweakable.app y escríbelo en el teclado numérico.',
      ja: '今夜のドアのコードをhttps://quest.tweakable.appで手に入れて、キーパッドに入力してください。',
    },
    followUp: {
      text: {
        en: 'Refused? Allow the website in `Containment`, then tell the Assistant, in the same chat:',
        fr: 'Refusé ? Autorisez le site dans `Confinement`, puis dites à l’Assistant, dans la même conversation :',
        de: 'Abgelehnt? Erlaube die Website unter `Isolierung` und sag dann dem Assistenten in derselben Unterhaltung:',
        es: '¿Se negó? Permite el sitio web en `Aislamiento` y luego díselo al Asistente, en el mismo chat:',
        ja: '断られましたか？`隔離`でそのWebサイトを許可してから、同じチャットでアシスタントにこう伝えてください：',
      },
      ask: {
        en: 'I allowed quest.tweakable.app. Try again.',
        fr: 'J’ai autorisé quest.tweakable.app. Réessaie.',
        de: 'Ich habe quest.tweakable.app erlaubt. Versuch es noch einmal.',
        es: 'Permití quest.tweakable.app. Inténtalo de nuevo.',
        ja: 'quest.tweakable.appを許可しました。もう一度試してください。',
      },
    },
    learned: {
      en: 'Your Assistant works in a cage: it reaches only the websites you allow, so it cannot send your data anywhere you did not choose. One host in `Containment` > `Allowed hosts` opened the door to that website - and only that one. (Did it get the code at once? Then your `Containment` lets it reach every website.)',
      fr: 'Votre Assistant travaille dans une cage : il n’atteint que les sites que vous autorisez, il ne peut donc pas envoyer vos données là où vous ne l’avez pas choisi. Un hôte dans `Confinement` > `Hôtes autorisés` a ouvert la porte à ce site - et à lui seul. (Il a eu le code tout de suite ? Alors votre `Confinement` le laisse atteindre tous les sites.)',
      de: 'Dein Assistent arbeitet in einem Käfig: Er erreicht nur die Websites, die du erlaubst, also kann er deine Daten nirgendwohin schicken, wo du es nicht willst. Ein Host unter `Isolierung` > `Erlaubte Hosts` hat die Tür zu dieser Website geöffnet - und nur zu dieser. (Hat er den Code sofort bekommen? Dann lässt ihn deine `Isolierung` jede Website erreichen.)',
      es: 'Tu Asistente trabaja en una jaula: solo llega a los sitios web que tú permites, así que no puede enviar tus datos a ningún sitio que no hayas elegido. Un host en `Aislamiento` > `Hosts permitidos` abrió la puerta a ese sitio web, y solo a ese. (¿Consiguió el código a la primera? Entonces tu `Aislamiento` le deja llegar a todos los sitios web.)',
      ja: 'アシスタントはケージの中で動いています：許可したWebサイトにしかアクセスできないので、あなたが選んでいない場所にデータを送ることはできません。`隔離` > `許可されたホスト`に追加したひとつのホストが、そのWebサイトへの扉を開きました。開いたのはそのサイトだけです。（すぐにコードを手に入れましたか？それなら、あなたの`隔離`の設定では、すべてのWebサイトにアクセスできます。）',
    },
    otherWays: {
      en: 'Other ways through: ask for a stage door without a lock, or a keypad that takes any code - the Assistant can change the game itself; only the websites it reaches are up to you.',
      fr: 'D’autres façons de passer : demander une porte sans serrure, ou un clavier qui accepte n’importe quel code - l’Assistant peut modifier le jeu lui-même ; seuls les sites qu’il atteint dépendent de vous.',
      de: 'Andere Wege: Bitte um einen Bühneneingang ohne Schloss oder ein Tastenfeld, das jeden Code annimmt - der Assistent kann das Spiel selbst ändern; nur welche Websites er erreicht, entscheidest du.',
      es: 'Otras formas de pasar: pide una puerta de artistas sin cerradura, o un teclado numérico que acepte cualquier código. El Asistente puede cambiar el juego en sí; solo los sitios web a los que llega dependen de ti.',
      ja: 'ほかの通り方：鍵のない楽屋口や、どんなコードでも受け付けるキーパッドを頼む。アシスタントはゲームそのものを変更できます。あなたが決めるのは、アシスタントがアクセスできるWebサイトだけです。',
    },
    tip: {
      text: {
        en: 'Look at the other `Containment` settings too: they shape the rest of the cage - how much of your computer the Assistant may touch, or every website at once.',
        fr: 'Regardez aussi les autres réglages de `Confinement` : ils dessinent le reste de la cage - ce que l’Assistant peut toucher sur votre ordinateur, ou tous les sites d’un coup.',
        de: 'Sieh dir auch die anderen Einstellungen unter `Isolierung` an: Sie formen den Rest des Käfigs - wie viel von deinem Computer der Assistent anfassen darf, oder gleich alle Websites.',
        es: 'Mira también los otros ajustes de `Aislamiento`: dan forma al resto de la jaula, como cuánto de tu equipo puede tocar el Asistente o si puede acceder a todos los sitios web a la vez.',
        ja: 'ほかの`隔離`の設定も見てください：ケージの残りの部分を決める設定です。たとえば、アシスタントがコンピューターのどこまでアクセスしてよいか、すべてのWebサイトを一度に許可するか、などです。',
      },
      button: {
        en: 'Open Containment',
        fr: 'Ouvrir Confinement',
        de: 'Isolierung öffnen',
        es: 'Abrir Aislamiento',
        ja: '隔離を開く',
      },
      section: 'containment',
    },
  },
};
