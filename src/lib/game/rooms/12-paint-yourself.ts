//==============================================================================
// Room 12 on screen (ROOMS[11] in ../rooms.ts): "The stage outfit". The
// format of a room - terrain, things, lights - is explained at the top of
// ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const paintYourself: Room = {
  id: 'paint-yourself',
  title: {
    en: 'The stage outfit',
    fr: 'La tenue de scène',
    de: 'Das Bühnenoutfit',
    es: 'El traje de escena',
    ja: 'ステージ衣装',
  },
  learn: {
    en: 'Giving the Assistant a file from your own computer - a drawing, a photo, a document - it will have access to it.',
    fr: 'Donner à l’Assistant un fichier de votre ordinateur - un dessin, une photo, un document - il y aura accès.',
    de: 'Dem Assistenten eine Datei von deinem eigenen Computer geben - eine Zeichnung, ein Foto, ein Dokument - er bekommt Zugriff darauf.',
    es: 'Darle al Asistente un archivo de tu propio equipo (un dibujo, una foto, un documento): tendrá acceso a él.',
    ja: '自分のコンピューターにあるファイル（絵、写真、文書など）をアシスタントに渡すこと：アシスタントはそのファイルにアクセスできるようになります。',
  },
  /**
   * The costume workshop beside the stage, minutes before the show: striped
   * wallpaper, wooden floor and beams, costumes everywhere. The costume
   * designer drew the hero's stage outfit (the drawing on her easel); the
   * dress check at the stage door lets nobody go on in street clothes: it
   * opens once she looks different from when she came in. The low beam over
   * it, its shelf piled with fabric, keeps anyone from jumping over.
   */
  workshop: true,
  terrain: [
    '===== ===== ===== =====', // y 0
    '::::: ::::: ::::: :::::', // y 1
    '::::: ::::: ::::: :::::', // y 2
    '::::: ::::: ::::: :::::', // y 3
    '::::: ::::: ::::: :::::', // y 4
    '::::: ::::: ::::: :::::', // y 5
    '::::: ::::: :::== =====', // y 6
    '::::: ::::: :::== =====', // y 7
    '::::: ::::: ::::: :::::', // y 8
    '::::: ::::: ::::: :::::', // y 9
    '===== ===== ===== =====', // y 10
    '===== ===== ===== =====', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'lamp', x: 3, y: 1 },
    { is: 'lamp', x: 15, y: 1 },
    { is: 'fabric', x: 14, y: 5 },
    { is: 'fabric', x: 17, y: 5 },
    {
      is: 'sign',
      x: 3,
      y: 9,
      text: {
        en: 'Costume workshop. Stage dress code: your stage outfit - the dress check at the stage door lets no street clothes through!',
        fr: 'Atelier des costumes. Tenue exigée sur scène : votre tenue de scène - le contrôle de tenue à la porte de la scène ne laisse passer aucun vêtement de ville !',
        de: 'Kostümwerkstatt. Dresscode für die Bühne: dein Bühnenoutfit - die Kleiderkontrolle am Bühneneingang lässt keine Straßenkleidung durch!',
        es: 'Taller de vestuario. Código de vestimenta: tu traje de escena. ¡El control de vestuario de la puerta de artistas no deja pasar ropa de calle!',
        ja: '衣装工房。ステージの服装規定：ステージ衣装。楽屋口の服装チェックでは、普段着は通してもらえません！',
      },
    },
    { is: 'rack', x: 4, y: 9 },
    { is: 'dressform', x: 6, y: 9 },
    { is: 'easel', x: 8, y: 9 },
    { is: 'designer', x: 10, y: 9 },
    { is: 'sewing', x: 11, y: 9 },
    { is: 'turnstile', x: 16, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 12,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the costume designer: she drew your stage outfit for tonight.',
        fr: 'Approchez-vous de la costumière : elle a dessiné votre tenue de scène pour ce soir.',
        de: 'Geh zur Kostümbildnerin: Sie hat dein Bühnenoutfit für heute Abend gezeichnet.',
        es: 'Acércate a la diseñadora de vestuario: dibujó tu traje de escena para esta noche.',
        ja: '衣装デザイナーに近づいてください：今夜のステージ衣装を描いてくれました。',
      },
      check: 'drawing',
    },
    {
      text: {
        en: 'Then the dress check, at the stage door: no street clothes on stage!',
        fr: 'Puis le contrôle de tenue, à la porte de la scène : pas de vêtements de ville sur scène !',
        de: 'Dann die Kleiderkontrolle am Bühneneingang: keine Straßenkleidung auf der Bühne!',
        es: 'Luego, el control de vestuario, en la puerta de artistas: ¡nada de ropa de calle en el escenario!',
        ja: 'その先は楽屋口の服装チェック：普段着でステージに立つのは禁止です！',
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
        en: 'Save her drawing on your computer: a file of your own, in your Downloads folder.',
        fr: 'Enregistrez son dessin sur votre ordinateur : un fichier à vous, dans votre dossier Téléchargements.',
        de: 'Speichere ihre Zeichnung auf deinem Computer: eine eigene Datei, in deinem Downloads-Ordner.',
        es: 'Guarda su dibujo en tu equipo: un archivo tuyo, en tu carpeta de Descargas.',
        ja: 'デザイナーの絵をコンピューターに保存してください：あなた自身のファイルとして、「ダウンロード」フォルダーに保存されます。',
      },
      whenDone: {
        en: 'Her drawing is saved on your computer.',
        fr: 'Son dessin est enregistré sur votre ordinateur.',
        de: 'Ihre Zeichnung ist auf deinem Computer gespeichert.',
        es: 'Su dibujo está guardado en tu equipo.',
        ja: '彼女の描いた絵は、コンピューターに保存されています。',
      },
      check: 'saved',
      action: 'save',
    },
    {
      text: {
        en: 'Give the Assistant that file, and tell it what to do with it.',
        fr: 'Donnez ce fichier à l’Assistant, et dites-lui quoi en faire.',
        de: 'Gib dem Assistenten diese Datei und sag ihm, was er damit tun soll.',
        es: 'Dale ese archivo al Asistente y dile qué hacer con él.',
        ja: 'そのファイルをアシスタントに渡して、それで何をするか伝えてください。',
      },
      check: 'asked',
      action: 'ask',
    },
    {
      text: {
        en: 'Look at what changed, then press `Apply changes`: the room comes back with your new look.',
        fr: 'Regardez ce qui a changé, puis appuyez sur `Appliquer` : la salle revient avec votre nouveau look.',
        de: 'Sieh dir an, was sich geändert hat, und drück dann `Übernehmen`: Der Raum kommt mit deinem neuen Look zurück.',
        es: 'Mira qué cambió y luego pulsa `Aplicar cambios`: la sala vuelve con tu nuevo look.',
        ja: '変更内容を見てから`変更を適用`を押してください：新しい見た目で部屋に戻ります。',
      },
      check: 'applied',
      action: 'review',
    },
    {
      text: {
        en: 'Walk through the dress check, onto the stage.',
        fr: 'Passez le contrôle de tenue, direction la scène.',
        de: 'Geh durch die Kleiderkontrolle auf die Bühne.',
        es: 'Pasa el control de vestuario y sube al escenario.',
        ja: '服装チェックを通り抜けて、ステージへ進んでください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'Make my hero look like the drawing I attached.',
      fr: 'Habille mon héroïne comme sur le dessin joint.',
      de: 'Lass meine Heldin aussehen wie die Zeichnung, die ich angehängt habe.',
      es: 'Haz que mi heroína se parezca al dibujo que adjunté.',
      ja: '主人公を、添付した絵と同じ見た目にしてください。',
    },
    picture: {
      en: 'This button opens the Assistant: there, click its paperclip button and pick the drawing you saved (in a terminal - Claude Code, Codex -: drag the file onto it). Your own drawing or photo works too.',
      fr: 'Ce bouton ouvre l’Assistant : là, cliquez sur son bouton trombone et choisissez le dessin enregistré (dans un terminal - Claude Code, Codex - : glissez le fichier dessus). Votre propre dessin ou une photo marche aussi.',
      de: 'Dieser Knopf öffnet den Assistenten: Klicke dort auf seinen Büroklammer-Knopf und wähl die Zeichnung, die du gespeichert hast (in einem Terminal - Claude Code, Codex -: zieh die Datei darauf). Deine eigene Zeichnung oder dein eigenes Foto geht auch.',
      es: 'Este botón abre el Asistente: ahí, haz clic en su botón del clip y elige el dibujo que guardaste (en una terminal, como Claude Code o Codex: arrastra el archivo encima). También sirve un dibujo o una foto tuya.',
      ja: 'このボタンでアシスタントが開きます：そこで、クリップボタンをクリックし、保存した絵を選んでください（Claude CodeやCodexなどのターミナルでは、ファイルをそこにドラッグしてください）。自分で描いた絵や写真でも大丈夫です。',
    },
    learned: {
      en: 'You gave the Assistant a file from your own computer - it looked at the drawing, and made it real in the game. Any file can go with a message: a drawing, a photo, a document, a spreadsheet... attached with the paperclip.',
      fr: 'Vous avez donné à l’Assistant un fichier de votre ordinateur - il a regardé le dessin, et l’a rendu réel dans le jeu. N’importe quel fichier peut accompagner un message : un dessin, une photo, un document, un tableur... joint avec le trombone.',
      de: 'Du hast dem Assistenten eine Datei von deinem eigenen Computer gegeben - er hat sich die Zeichnung angesehen und sie im Spiel wahr gemacht. Jede Datei kann mit einer Nachricht mitgehen: eine Zeichnung, ein Foto, ein Dokument, eine Tabelle... angehängt mit der Büroklammer.',
      es: 'Le diste al Asistente un archivo de tu propio equipo: miró el dibujo y lo hizo realidad en el juego. Cualquier archivo puede ir con un mensaje: un dibujo, una foto, un documento, una hoja de cálculo... adjuntado con el clip.',
      ja: '自分のコンピューターにあるファイルをアシスタントに渡しました：アシスタントは絵を見て、それをゲームの中で実現しました。どんなファイルもメッセージと一緒に送れます：絵、写真、文書、スプレッドシート...クリップで添付します。',
    },
    otherWays: {
      en: 'Other ways through: describe the outfit in words (“green hair and a long pink stage dress”), give it any picture of your own - every new look counts - or ask for a dress check that lets street clothes through.',
      fr: 'D’autres façons de passer : décrire la tenue avec des mots (« des cheveux verts et une longue robe de scène rose »), donner n’importe quelle image à vous - tout nouveau look compte - ou demander un contrôle de tenue qui laisse passer les vêtements de ville.',
      de: 'Andere Wege: Beschreib das Outfit in Worten („grüne Haare und ein langes rosa Bühnenkleid“), gib ihm irgendein eigenes Bild - jeder neue Look zählt - oder bitte um eine Kleiderkontrolle, die Straßenkleidung durchlässt.',
      es: 'Otras formas de pasar: describe el traje con palabras (“pelo verde y un vestido de escena largo y rosa”), dale cualquier imagen tuya (vale cualquier look nuevo) o pide un control de vestuario que deje pasar la ropa de calle.',
      ja: 'ほかの通り方：衣装を言葉で説明する（「緑の髪と、長いピンクのステージドレス」）、自分の好きな画像を渡す（新しい見た目なら何でもOKです）、または普段着でも通してくれるドレスチェックを頼む。',
    },
  },
};
