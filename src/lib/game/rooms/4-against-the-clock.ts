//==============================================================================
// Room 4 on screen (ROOMS[3] in ../rooms.ts): "Against the clock". The format
// of a room - terrain, things - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const againstTheClock: Room = {
  id: 'against-the-clock',
  title: {
    en: 'Against the clock',
    fr: 'Contre la montre',
    de: 'Gegen die Uhr',
    es: 'Contra reloj',
    ja: '時間との勝負',
  },
  learn: {
    en: '`Edit-mode`: your changes land almost instantly, while the game keeps running - perfect for many changes in a row.',
    fr: 'Le `Mode édition` : vos modifications arrivent presque instantanément, pendant que le jeu continue - parfait pour beaucoup de modifications à la suite.',
    de: '`Bearbeitungsmodus`: Deine Änderungen sind fast sofort da, während das Spiel weiterläuft - perfekt für viele Änderungen hintereinander.',
    es: '`Modo de edición`: tus cambios llegan casi al instante, mientras el juego sigue en marcha. Perfecto para muchos cambios seguidos.',
    ja: '`編集モード`：ゲームが動いたまま、変更がほぼ一瞬で反映されます。変更を続けて何度も行うのに最適です。',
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
        de: 'Sieh dir die Uhrzeit an! Die Show fängt gleich an - keine Zeit, auf langsame Änderungen zu warten. Die Tür da drüben geht nur im `Bearbeitungsmodus` auf, wo eine Änderung ankommt, während das Spiel weiterläuft.',
        es: '¡Mira la hora! El concierto empieza pronto: no hay tiempo para esperar cambios lentos. Esa puerta de ahí solo se abre en el `Modo de edición`, donde un cambio llega mientras el juego sigue en marcha.',
        ja: '時間を見てください！ライブはもうすぐ始まります：遅い変更を待っている暇はありません。あそこのドアは`編集モード`でしか開きません。編集モードでは、ゲームが動いたまま変更が反映されます。',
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
        de: 'Versuch, hinüberzuspringen: Die Lücke ist viel zu breit.',
        es: 'Intenta saltar al otro lado: el hueco es demasiado ancho.',
        ja: '向こうへジャンプしてみてください：すき間が広すぎます。',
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
        en: 'Turn on `Edit-mode` (`Malleability` > `Runtime`). The game comes back in it, here - and the door now opens. It is heavier than `Stable-mode` (more memory, a slower start), but perfect while you make many changes in a row, as in this game.',
        fr: 'Activez le `Mode édition` (`Malléabilité` > `Mode d’exécution`). Le jeu revient dans ce mode, ici - et la porte s’ouvre désormais. Il est plus lourd que le `Mode stable` (plus de mémoire, un démarrage plus lent), mais parfait quand vous faites beaucoup de modifications à la suite, comme dans ce jeu.',
        de: 'Schalte den `Bearbeitungsmodus` ein (`Formbarkeit` > `Ausführungsmodus`). Das Spiel kommt darin zurück, genau hier - und die Tür geht jetzt auf. Er ist aufwendiger als `Stabiler Modus` (mehr Speicher, langsamerer Start), aber perfekt, solange du viele Änderungen hintereinander machst, wie in diesem Spiel.',
        es: 'Activa el `Modo de edición` (`Maleabilidad` > `Modo de ejecución`). El juego vuelve en ese modo, aquí mismo, y ahora la puerta se abre. Es más pesado que el `Modo estable` (más memoria, un inicio más lento), pero perfecto mientras haces muchos cambios seguidos, como en este juego.',
        ja: '`編集モード`をオンにしてください（`可変性` > `実行モード`）。ゲームはここに編集モードで戻ってきて、ドアが開くようになります。`安定モード`より重い（メモリを多く使い、起動が遅い）ですが、このゲームのように変更を続けて何度も行うときに最適です。',
      },
      check: 'edit-mode',
      action: 'edit-mode',
    },
    {
      text: {
        en: 'While you are there, look at the other `Malleability` settings: `Apply automatically` lands each change without pressing `Apply changes`; `Type-checking`, `Clean up` and `Tests` check the code.',
        fr: 'Tant que vous y êtes, regardez les autres réglages de `Malléabilité` : `Appliquer automatiquement` fait arriver chaque modification sans appuyer sur `Appliquer` ; `Vérification des types`, `Nettoyage` et `Tests` vérifient le code.',
        de: 'Wenn du schon dort bist, sieh dir die anderen Einstellungen unter `Formbarkeit` an: `Automatisch übernehmen` übernimmt jede Änderung, ohne dass du `Übernehmen` drückst; `Typprüfung`, `Aufräumen` und `Tests` prüfen den Code.',
        es: 'Ya que estás ahí, mira los otros ajustes de `Maleabilidad`: `Aplicar automáticamente` aplica cada cambio sin pulsar `Aplicar cambios`; `Comprobación de tipos`, `Limpiar` y `Pruebas` revisan el código.',
        ja: 'ついでに、ほかの`可変性`の設定も見てみてください：`自動的に適用`にすると、`変更を適用`を押さなくても変更が反映されます。`型チェック`、`クリーンアップ`、`テスト`はコードをチェックします。',
      },
      action: 'edit-mode',
      optional: true,
    },
    {
      text: {
        en: 'Ask the Assistant for a way across. Or let the game ask for you:',
        fr: 'Demandez à l’Assistant un moyen de traverser. Ou laissez le jeu demander pour vous :',
        de: 'Bitte den Assistenten um einen Weg hinüber. Oder lass das Spiel für dich fragen:',
        es: 'Pídele al Asistente una forma de cruzar. O deja que el juego lo pida por ti:',
        ja: '向こう側へ渡る方法を、アシスタントに頼んでください。または、ゲームに代わりに頼んでもらうこともできます：',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes` - and watch the clock: the game never stops, your change just appears.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` - et regardez l’horloge : le jeu ne s’arrête jamais, votre modification apparaît, tout simplement.',
        de: 'Sieh dir an, was sich geändert hat, und drück dann `Übernehmen` - und behalte die Uhr im Blick: Das Spiel hält nie an, deine Änderung erscheint einfach.',
        es: 'Mira qué cambió, luego pulsa `Aplicar cambios` y fíjate en el reloj: el juego nunca se detiene, tu cambio simplemente aparece.',
        ja: '変更内容を見てから`変更を適用`を押して、時計に注目してください：ゲームは止まらず、変更がそのまま現れます。',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Cross to the door.',
        fr: 'Traversez jusqu’à la porte.',
        de: 'Geh hinüber zur Tür.',
        es: 'Cruza hasta la puerta.',
        ja: 'ドアまで渡ってください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "Against the clock", fill the gap with stone blocks so the hero can walk across.',
      fr: 'Dans la salle « Contre la montre », remplis le vide avec des blocs de pierre pour que l’héroïne puisse traverser à pied.',
      de: 'Füll im Raum „Gegen die Uhr“ die Lücke mit Steinblöcken, damit die Heldin hinübergehen kann.',
      es: 'En la sala “Contra reloj”, rellena el hueco con bloques de piedra para que la heroína pueda cruzar caminando.',
      ja: '「時間との勝負」の部屋で、主人公が歩いて渡れるように、隙間を石のブロックで埋めてください。',
    },
    learned: {
      en: 'In `Edit-mode`, your change landed in a second, while the game kept running: no rebuild, no reload - the clock never stopped.',
      fr: 'En `Mode édition`, votre modification est arrivée en une seconde, pendant que le jeu continuait : pas de reconstruction, pas de rechargement - l’horloge ne s’est jamais arrêtée.',
      de: 'Im `Bearbeitungsmodus` war deine Änderung in einer Sekunde da, während das Spiel weiterlief: kein Neubauen, kein Neuladen - die Uhr ist nie stehen geblieben.',
      es: 'En el `Modo de edición`, tu cambio llegó en un segundo, mientras el juego seguía en marcha: sin recompilar, sin recargar. El reloj nunca se detuvo.',
      ja: '`編集モード`では、ゲームが動いたまま、変更が1秒で反映されました：再ビルドも再読み込みもなく、時計は一度も止まりませんでした。',
    },
    otherWays: {
      en: 'Other ways across: a bridge, floating platforms, a longer jump. And with `Apply automatically` on, a change lands without even pressing `Apply changes`.',
      fr: 'D’autres façons de traverser : un pont, des plateformes flottantes, un saut plus long. Et avec `Appliquer automatiquement`, une modification arrive sans même appuyer sur `Appliquer`.',
      de: 'Andere Wege hinüber: eine Brücke, schwebende Plattformen, ein längerer Sprung. Und mit `Automatisch übernehmen` wird eine Änderung übernommen, ohne dass du `Übernehmen` überhaupt drücken musst.',
      es: 'Otras formas de cruzar: un puente, plataformas flotantes, un salto más largo. Y con `Aplicar automáticamente` activado, un cambio llega sin pulsar siquiera `Aplicar cambios`.',
      ja: 'ほかの渡り方：橋、浮かぶ足場、もっと長いジャンプ。また、`自動的に適用`をオンにすると、`変更を適用`を押さなくても変更が反映されます。',
    },
    tip: {
      text: {
        en: '`Edit-mode`: use it while you make many changes in a row - each change you approve lands almost instantly. Switch back to `Stable-mode` when you are done: it is lighter, the way the game runs day to day. It is the same game either way, and it stays changeable.',
        fr: '`Mode édition` : utilisez-le quand vous faites beaucoup de modifications à la suite - chaque modification approuvée arrive presque instantanément. Revenez au `Mode stable` quand vous avez fini : il est plus léger, celui du jeu au quotidien. C’est le même jeu dans les deux cas, et il reste modifiable.',
        de: '`Bearbeitungsmodus`: Nutze ihn, solange du viele Änderungen hintereinander machst - jede Änderung, die du genehmigst, ist fast sofort da. Stell wieder auf `Stabiler Modus` um, wenn du fertig bist: Er ist schlanker, so läuft das Spiel im Alltag. Es ist so oder so dasselbe Spiel, und es bleibt veränderbar.',
        es: '`Modo de edición`: úsalo mientras haces muchos cambios seguidos; cada cambio que apruebas llega casi al instante. Vuelve al `Modo estable` cuando termines: es más ligero, el modo en que el juego funciona día a día. Es el mismo juego en ambos modos, y sigue siendo modificable.',
        ja: '`編集モード`：変更を続けて何度も行う間に使ってください。承認した変更はほぼ一瞬で反映されます。終わったら`安定モード`に戻してください：こちらのほうが軽く、普段はこのモードでゲームが動きます。どちらでも同じゲームで、変更できることに変わりはありません。',
      },
    },
  },
};
