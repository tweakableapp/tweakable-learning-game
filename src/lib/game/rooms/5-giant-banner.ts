//==============================================================================
// Room 5 on screen (ROOMS[4] in ../rooms.ts): "The giant banner". The format of
// a room - terrain, things, lights - is explained at the top of ../rooms.ts.
// Each terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const giantBanner: Room = {
  id: 'giant-banner',
  title: {
    en: 'The giant banner',
    fr: 'La bannière géante',
    de: 'Das Riesenplakat',
    es: 'El cartel gigante',
    ja: '巨大ポスター',
  },
  learn: {
    en: 'The game’s screen can change too - its buttons and windows, not only the rooms.',
    fr: 'L’écran du jeu peut changer aussi - ses boutons et ses fenêtres, pas seulement les salles.',
    de: 'Auch der Bildschirm des Spiels kann sich ändern - seine Knöpfe und Fenster, nicht nur die Räume.',
    es: 'La pantalla del juego también puede cambiar: sus botones y ventanas, no solo las salas.',
    ja: 'ゲームの画面も変えられます：部屋だけでなく、ボタンやウィンドウも。',
  },
  /**
   * The obstacle here is NOT in this room's map: it is the concert poster, in a
   * real window of its own over the game while the player is in this room, its
   * close button out of order (its rules: src/lib/client/poster-window.ts;
   * GiantBanner.svelte opens it) - the interface can be changed too.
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
    '..... ...== ===.. .....', // y 9
    '##### ##### ##### #####', // y 10
    '##### ##### ##### #####', // y 11
  ],
  start: { x: 1, y: 9 },
  things: [
    { is: 'flowers', x: 3, y: 9 },
    {
      is: 'sign',
      x: 5,
      y: 9,
      text: {
        en: 'Tonight, right through that door: The Spaggs! Their poster is... a little big.',
        fr: 'Ce soir, juste derrière cette porte : The Spaggs ! Leur affiche est... un peu grande.',
        de: 'Heute Abend, gleich hinter dieser Tür: The Spaggs! Ihr Plakat ist... ein bisschen groß.',
        es: 'Esta noche, al otro lado de esa puerta: ¡The Spaggs! Su póster es... un poco grande.',
        ja: '今夜、このドアの向こうで：The Spaggs！ポスターが...ちょっと大きすぎます。',
      },
    },
    { is: 'lantern', x: 8, y: 8 },
    { is: 'mushroom', x: 10, y: 8 },
    { is: 'lantern', x: 12, y: 8 },
    { is: 'grass', x: 14, y: 9 },
    { is: 'tree', x: 15, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'concert' },
  ],
  doorTo: 5,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'The poster opened in a window of its own. Try its × close button: it is out of order - and the door will not open as long as the poster’s window is open.',
        fr: 'L’affiche s’est ouverte dans sa propre fenêtre. Essayez son bouton × de fermeture : il est hors service - et la porte ne s’ouvrira pas tant que la fenêtre de l’affiche est ouverte.',
        de: 'Das Plakat hat sich in einem eigenen Fenster geöffnet. Probier seinen ×-Schließen-Knopf: Er ist außer Betrieb - und die Tür geht nicht auf, solange das Fenster des Plakats offen ist.',
        es: 'El póster se abrió en su propia ventana. Prueba su botón × de cerrar: está fuera de servicio, y la puerta no se abrirá mientras la ventana del póster esté abierta.',
        ja: 'ポスターが専用のウィンドウで開きました。その×（閉じる）ボタンを押してみてください：故障しています。しかも、ポスターのウィンドウが開いている間、ドアは開きません。',
      },
      check: 'tried',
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
        en: 'The poster’s window is part of the game’s screen - and the screen can change too. Ask the Assistant to fix it, your way: a close button that works, a smaller window, no poster... Or:',
        fr: 'La fenêtre de l’affiche fait partie de l’écran du jeu - et l’écran peut changer aussi. Demandez à l’Assistant de l’arranger, à votre façon : un bouton de fermeture qui marche, une fenêtre plus petite, pas d’affiche... Ou :',
        de: 'Das Fenster des Plakats gehört zum Bildschirm des Spiels - und auch der Bildschirm kann sich ändern. Bitte den Assistenten auf deine Art, es zu reparieren: ein Schließen-Knopf, der funktioniert, ein kleineres Fenster, gar kein Plakat... Oder:',
        es: 'La ventana del póster forma parte de la pantalla del juego, y la pantalla también puede cambiar. Pídele al Asistente que lo arregle, a tu manera: un botón de cerrar que funcione, una ventana más pequeña, sin póster... O:',
        ja: 'ポスターのウィンドウはゲーム画面の一部です。そして、画面も変えられます。好きな方法で直すようアシスタントに頼んでください：使える閉じるボタン、もっと小さいウィンドウ、ポスターなし...または：',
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
        en: 'Close the poster, then walk to the door.',
        fr: 'Fermez l’affiche, puis marchez jusqu’à la porte.',
        de: 'Schließ das Plakat und geh dann zur Tür.',
        es: 'Cierra el póster y luego camina hasta la puerta.',
        ja: 'ポスターを閉じてから、ドアまで歩いてください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    ask: {
      en: 'In the room "The giant banner", make the close button of the poster’s window work.',
      fr: 'Dans la salle « La bannière géante », fais fonctionner le bouton pour fermer la fenêtre de l’affiche.',
      de: 'Sorg im Raum „Das Riesenplakat“ dafür, dass der Schließen-Knopf des Plakatfensters funktioniert.',
      es: 'En la sala “El cartel gigante”, haz que funcione el botón de cerrar de la ventana del póster.',
      ja: '「巨大ポスター」の部屋で、ポスターのウィンドウの閉じるボタンが動作するようにしてください。',
    },
    learned: {
      en: 'You changed the game’s interface, not its world. Everything you see in a Tweakable application - screens, buttons, panels - can be changed by asking.',
      fr: 'Vous avez modifié l’interface du jeu, pas son monde. Tout ce que vous voyez dans une application Tweakable - écrans, boutons, panneaux - peut être modifié en le demandant.',
      de: 'Du hast die Oberfläche des Spiels geändert, nicht seine Welt. Alles, was du in einer Tweakable-App siehst - Bildschirme, Knöpfe, Bereiche - lässt sich ändern, indem du darum bittest.',
      es: 'Cambiaste la interfaz del juego, no su mundo. Todo lo que ves en una app de Tweakable (pantallas, botones, paneles) se puede cambiar pidiéndolo.',
      ja: 'ゲームの世界ではなく、インターフェイスを変えました。Tweakableアプリで目に見えるもの（画面、ボタン、パネル）は、すべて頼むだけで変えられます。',
    },
    otherWays: {
      en: 'Other ways through: remove the banner, make it small in a corner, let Escape close it, or show it only once.',
      fr: 'D’autres façons de passer : enlever la bannière, la rendre petite dans un coin, la fermer avec Échap, ou ne la montrer qu’une fois.',
      de: 'Andere Wege: Entferne das Plakat, mach es klein in einer Ecke, lass Escape es schließen oder zeig es nur einmal.',
      es: 'Otras formas de pasar: quita el cartel, hazlo pequeño en una esquina, haz que Escape lo cierre o muéstralo solo una vez.',
      ja: 'ほかの通り方：ポスターを取り除く、隅に小さく表示する、Escapeで閉じられるようにする、1回だけ表示する。',
    },
  },
};
