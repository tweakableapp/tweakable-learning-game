//==============================================================================
// Room 14 on screen (ROOMS[13] in ../rooms.ts): "Remember my name". The format
// of a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const rememberMyName: Room = {
  id: 'remember-my-name',
  title: {
    en: 'Remember my name',
    fr: 'Retenez mon nom',
    de: 'Meinen Namen merken',
    es: 'Recuerda mi nombre',
    ja: '私の名前を覚えて',
  },
  learn: {
    en: 'The Assistant’s **instructions**: what it remembers about this app, in every conversation.',
    fr: 'Les **instructions** de l’Assistant : ce dont il se souvient sur cette application, à chaque conversation.',
    de: 'Die **Anweisungen** des Assistenten: was er sich über diese App merkt, in jeder Unterhaltung.',
    es: 'Las **instrucciones** del Asistente: lo que recuerda de esta app, en cada conversación.',
    ja: 'アシスタントの**指示**：このアプリについて、どの会話でも覚えていること。',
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
        de: 'Seitenbühne. Die Show beginnt, wenn der Tontechniker die Band ansagt - seine Kabine ist oben auf der Traverse.',
        es: 'Lateral del escenario. El concierto empieza cuando el técnico de sonido presenta a la banda: su cabina está arriba, en la estructura.',
        ja: '舞台袖です。サウンドエンジニアがバンドを紹介すると、ライブが始まります：彼のブースはトラスの上にあります。',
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
        de: 'Klettere zur Kabine des Tontechnikers - über die Flightcases, dann mit dem Traversenlift hinauf: Er sagt die Band an, aber er braucht deinen Namen.',
        es: 'Sube a la cabina del técnico de sonido: pasa por encima de los baúles de gira y luego sube con el elevador de la estructura. Él presenta a la banda, pero necesita tu nombre.',
        ja: '音響エンジニアのブースまで登ってください（機材ケースを越えて、トラスリフトで上へ）：彼がバンドを紹介しますが、それにはあなたの名前が必要です。',
      },
      check: 'engineer',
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
        en: 'Tell the Assistant your hero’s name, to keep in its instructions - change “Dottie” to any name you like. Or:',
        fr: 'Donnez à l’Assistant le nom de votre héroïne, à garder dans ses instructions - remplacez « Dottie » par le nom de votre choix. Ou :',
        de: 'Sag dem Assistenten den Namen deiner Heldin, damit er ihn in seinen Anweisungen festhält - ersetze „Dottie“ durch einen beliebigen Namen. Oder:',
        es: 'Dile al Asistente el nombre de tu heroína, para que lo guarde en sus instrucciones: cambia “Dottie” por el nombre que quieras. O:',
        ja: '主人公の名前をアシスタントに伝えて、指示に残してもらってください（「Dottie」は好きな名前に変えてください）。または：',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed - only its instructions, AGENTS.md: no code - then press `Apply changes`.',
        fr: 'Regardez ce qui a changé - seulement ses instructions, AGENTS.md : pas de code - puis appuyez sur `Appliquer`.',
        de: 'Sieh dir an, was sich geändert hat - nur seine Anweisungen, AGENTS.md: kein Code - und drück dann `Übernehmen`.',
        es: 'Mira qué cambió (solo sus instrucciones, AGENTS.md: nada de código) y luego pulsa `Aplicar cambios`.',
        ja: '変更内容を見てください。変わったのはアシスタントの指示（AGENTS.md）だけで、コードは変わっていません。それから`変更を適用`を押してください。',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Start a New chat in the Assistant, and ask it: “What is my hero’s name?” - it remembers.',
        fr: 'Commencez une Nouvelle discussion dans l’Assistant, et demandez-lui : « Comment s’appelle mon héroïne ? » - il s’en souvient.',
        de: 'Starte im Assistenten einen neuen Chat und frag ihn: „Wie heißt meine Heldin?“ - er weiß es noch.',
        es: 'Empieza un Nuevo chat en el Asistente y pregúntale: “¿Cómo se llama mi heroína?”. Lo recuerda.',
        ja: 'アシスタントで「新しいチャット」を始めて、「私の主人公の名前は？」と聞いてみてください：ちゃんと覚えています。',
      },
      optional: true,
    },
    {
      text: {
        en: 'Go through the curtain, onto the stage.',
        fr: 'Passez le rideau, direction la scène.',
        de: 'Geh durch den Vorhang auf die Bühne.',
        es: 'Cruza el telón y sube al escenario.',
        ja: '幕をくぐって、ステージに上がってください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Remember in your instructions that my hero is called Dottie.',
      fr: 'Retiens dans tes instructions que mon héroïne s’appelle Dottie.',
      de: 'Merk dir in deinen Anweisungen, dass meine Heldin Dottie heißt.',
      es: 'Recuerda en tus instrucciones que mi heroína se llama Dottie.',
      ja: '私の主人公の名前はDottieだと、指示に書いて覚えておいてください。',
    },
    instructions: {
      en: 'Or write it yourself, no AI needed: in the Assistant’s `Settings`, `Instructions` - on the line “Hero name:”, then `Save instructions`.',
      fr: 'Ou écrivez-le vous-même, sans IA : dans les `Paramètres` de l’Assistant, `Instructions` - sur la ligne « Hero name: », puis `Enregistrer les instructions`.',
      de: 'Oder schreib ihn selbst, ganz ohne KI: in den `Einstellungen` des Assistenten, `Anweisungen` - in die Zeile „Hero name:“, dann `Anweisungen speichern`.',
      es: 'O escríbelo tú, sin necesidad de IA: en los `Ajustes` del Asistente, `Instrucciones`, en la línea “Hero name:”, y luego `Guardar instrucciones`.',
      ja: 'または、AIを使わずに自分で書くこともできます：アシスタントの`設定`の`指示`で、「Hero name:」の行に名前を書き、`指示を保存`を押してください。',
    },
    learned: {
      en: 'The Assistant’s instructions (AGENTS.md) are its lasting memory for this app: it reads them at the start of every conversation. What it should always know - a name, your taste, a rule - goes there: ask it, or write it yourself.',
      fr: 'Les instructions de l’Assistant (AGENTS.md) sont sa mémoire durable pour cette application : il les lit au début de chaque conversation. Ce qu’il doit toujours savoir - un nom, vos goûts, une règle - va là : demandez-le-lui, ou écrivez-le vous-même.',
      de: 'Die Anweisungen des Assistenten (AGENTS.md) sind sein dauerhaftes Gedächtnis für diese App: Er liest sie zu Beginn jeder Unterhaltung. Was er immer wissen soll - ein Name, dein Geschmack, eine Regel - kommt dort hinein: Bitte ihn darum, oder schreib es selbst.',
      es: 'Las instrucciones del Asistente (AGENTS.md) son su memoria duradera para esta app: las lee al empezar cada conversación. Lo que siempre debe saber (un nombre, tus gustos, una regla) va ahí: pídeselo, o escríbelo tú.',
      ja: 'アシスタントの指示（AGENTS.md）は、このアプリについての永続的な記憶です：会話を始めるたびに読み込まれます。名前、好み、ルールなど、常に知っておいてほしいことはここに書きます：アシスタントに頼むか、自分で書いてください。',
    },
    otherWays: {
      en: 'Other ways through: write the name yourself in the Assistant’s `Settings` (`Instructions`), or ask for a sound engineer who announces the band without a name.',
      fr: 'D’autres façons de passer : écrire le nom vous-même dans les `Paramètres` de l’Assistant (`Instructions`), ou demander un ingénieur du son qui annonce le groupe sans nom.',
      de: 'Andere Wege: Schreib den Namen selbst in die `Einstellungen` des Assistenten (`Anweisungen`) oder bitte um einen Tontechniker, der die Band ohne Namen ansagt.',
      es: 'Otras formas de pasar: escribe tú el nombre en los `Ajustes` del Asistente (`Instrucciones`), o pide un técnico de sonido que presente a la banda sin nombre.',
      ja: 'ほかの通り方：アシスタントの`設定`（`指示`）で自分で名前を書く、または名前なしでバンドを紹介してくれるサウンドエンジニアを頼む。',
    },
    tip: {
      text: {
        en: 'Your hero’s name is in `Instructions`: read them, change them - no AI, no cost.',
        fr: 'Le nom de votre héroïne est dans `Instructions` : lisez-les, modifiez-les - sans IA, sans frais.',
        de: 'Der Name deiner Heldin steht in den `Anweisungen`: Lies sie, ändere sie - ohne KI, ohne Kosten.',
        es: 'El nombre de tu heroína está en `Instrucciones`: léelas, cámbialas, sin IA y gratis.',
        ja: '主人公の名前は`指示`に書かれています：読むのも変えるのも、AIなしで無料です。',
      },
      button: {
        en: 'Open the instructions',
        fr: 'Ouvrir les instructions',
        de: 'Anweisungen öffnen',
        es: 'Abrir las instrucciones',
        ja: '指示を開く',
      },
      section: 'assistant',
    },
  },
};
