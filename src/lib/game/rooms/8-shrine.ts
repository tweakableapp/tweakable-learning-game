//==============================================================================
// Room 8 on screen (ROOMS[7] in ../rooms.ts): "The shrine". The format of a
// room - terrain, things, lights - is explained at the top of ../rooms.ts. Each
// terrain row ends with its row number (y), the y of the things.
//==============================================================================

import type { Room } from '../rooms';

export const shrine: Room = {
  id: 'shrine',
  title: { en: 'The shrine', fr: 'Le sanctuaire', de: 'Der Schrein', es: 'El altar', ja: '祭壇' },
  learn: {
    en: 'Keeping a version of the app/game you can come back to: a bookmark in the `Changes history`.',
    fr: 'Garder une version de l’application/du jeu où revenir : un favori dans l’`Historique des modifications`.',
    de: 'Eine Version der App / des Spiels aufheben, zu der du zurückkehren kannst: ein Lesezeichen im `Änderungsverlauf`.',
    es: 'Guardar una versión de la app/del juego a la que puedas volver: un marcador en el `Historial de cambios`.',
    ja: '戻ってこられるアプリ/ゲームのバージョンを残すこと：`変更履歴`のブックマークです。',
  },
  /**
   * The dressing room, the calm before the show. The band's tour manager lets
   * nobody go on stage before a save point is pinned on the photo wall: he
   * steps aside once the player has bookmarked a version of the game in the
   * Changes history (the core tells the game). Nothing to ask the Assistant
   * here. The low ceiling over him keeps anyone from jumping over.
   */
  wall: 'rose',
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
    { is: 'garland', x: 3, y: 1 },
    { is: 'garland', x: 9, y: 1 },
    { is: 'garland', x: 15, y: 1 },
    { is: 'bandposter', x: 16, y: 4, look: 'shades' },
    {
      is: 'sign',
      x: 6,
      y: 9,
      text: {
        en: 'The band’s shrine: a photo before every show. If a show goes wrong, it shows us the way back.',
        fr: 'Le sanctuaire du groupe : une photo avant chaque concert. Si un concert tourne mal, elle nous montre le chemin du retour.',
        de: 'Der Schrein der Band: ein Foto vor jeder Show. Wenn eine Show schiefgeht, zeigt er uns den Weg zurück.',
        es: 'El altar de la banda: una foto antes de cada concierto. Si un concierto sale mal, nos muestra el camino de vuelta.',
        ja: 'これはバンドの祭壇さ。ライブの前には必ず写真を1枚撮るんだ。ライブで失敗したら、戻る道を教えてくれる。',
      },
    },
    { is: 'photowall', x: 9, y: 5 },
    { is: 'amp', x: 11, y: 9 },
    { is: 'glowworm', x: 11, y: 8 },
    { is: 'manager', x: 15, y: 9 },
    { is: 'door', x: 18, y: 9, look: 'backstage' },
  ],
  doorTo: 8,
  /**
   * The room guide's steps: the game ticks each one - what the hero does, what
   * the Assistant does.
   */
  steps: [
    {
      text: {
        en: 'Walk up to the tour manager: nobody goes on stage before a save point is on the photo wall.',
        fr: 'Approchez-vous du régisseur : personne ne monte sur scène avant qu’un point de sauvegarde soit sur le mur de photos.',
        de: 'Geh zum Tourmanager: Niemand geht auf die Bühne, bevor ein Speicherpunkt an der Fotowand hängt.',
        es: 'Acércate al jefe de gira: nadie sube al escenario antes de que haya un punto de guardado en el muro de fotos.',
        ja: 'ツアーマネージャーに近づいてください：写真の壁にセーブポイントが貼られるまで、誰もステージに上がれません。',
      },
      check: 'blocked',
    },
    {
      text: {
        en: 'Nothing to ask the Assistant this time: the `Changes history` keeps every version of the app/game. Bookmark one as a save point:',
        fr: 'Rien à demander à l’Assistant cette fois : l’`Historique des modifications` garde chaque version de l’application/du jeu. Marquez-en une comme point de sauvegarde :',
        de: 'Diesmal musst du den Assistenten um nichts bitten: Der `Änderungsverlauf` hebt jede Version der App / des Spiels auf. Setz bei einer davon ein Lesezeichen, als Speicherpunkt:',
        es: 'Esta vez no hay que pedirle nada al Asistente: el `Historial de cambios` guarda cada versión de la app/del juego. Marca una como punto de guardado:',
        ja: '今回はアシスタントに頼むことはありません：`変更履歴`には、アプリ/ゲームのすべてのバージョンが残っています。そのうちの1つをセーブポイントとしてブックマークしてください：',
      },
      check: 'bookmarked',
      action: 'history',
    },
    {
      text: {
        en: 'Walk past the tour manager to the door.',
        fr: 'Passez devant le régisseur jusqu’à la porte.',
        de: 'Geh am Tourmanager vorbei zur Tür.',
        es: 'Pasa junto al jefe de gira hasta la puerta.',
        ja: 'ツアーマネージャーの横を通ってドアまで歩いてください。',
      },
      check: 'door',
    },
  ],
  lesson: {
    history: {
      en: 'Open the `Changes history`, press the ☆ on the version marked `Current` - the game as it is now - then, with the pencil next to its title, name it “Before the show”.',
      fr: 'Ouvrez l’`Historique des modifications`, appuyez sur l’☆ de la version marquée `Actuelle` - le jeu tel qu’il est maintenant - puis, avec le crayon à côté de son titre, nommez-la « Avant le concert ».',
      de: 'Öffne den `Änderungsverlauf`, drück den ☆ bei der Version mit `Aktuell` - das Spiel, wie es jetzt ist - und nenn sie dann mit dem Stift neben ihrem Titel „Vor der Show“.',
      es: 'Abre el `Historial de cambios`, pulsa la ☆ de la versión marcada `Actual` (el juego tal como está ahora) y luego, con el lápiz junto a su título, llámala “Antes del concierto”.',
      ja: '`変更履歴`を開き、`現在`と表示されたバージョン（今のゲーム）の☆を押してから、タイトルの横の鉛筆で「ライブの前」という名前を付けてください。',
    },
    learned: {
      en: 'A bookmark is a save point: before big changes, mark the version that works and give it a name you will recognize. Whatever happens next, it waits for you in the `Changes history` - `Restore` brings it back.',
      fr: 'Un favori est un point de sauvegarde : avant de gros changements, marquez la version qui marche et donnez-lui un nom que vous reconnaîtrez. Quoi qu’il arrive ensuite, elle vous attend dans l’`Historique des modifications` - `Restaurer` la ramène.',
      de: 'Ein Lesezeichen ist ein Speicherpunkt: Markiere vor großen Änderungen die Version, die funktioniert, und gib ihr einen Namen, den du wiedererkennst. Was auch immer danach passiert, sie wartet im `Änderungsverlauf` auf dich - `Wiederherstellen` holt sie zurück.',
      es: 'Un marcador es un punto de guardado: antes de grandes cambios, marca la versión que funciona y ponle un nombre que reconozcas. Pase lo que pase después, te espera en el `Historial de cambios`: `Restaurar` la recupera.',
      ja: 'ブックマークはセーブポイントです：大きな変更の前に、ちゃんと動くバージョンに印を付けて、自分でわかる名前を付けてください。この後に何が起きても、そのバージョンは`変更履歴`で待っています。`復元`で元に戻せます。',
    },
    otherWays: {
      en: 'Other ways through: ask the Assistant to send the tour manager on a break. It cannot bookmark a version for you - the `Changes history` is yours alone - but it can change the room.',
      fr: 'D’autres façons de passer : demander à l’Assistant d’envoyer le régisseur en pause. Il ne peut pas marquer une version pour vous - l’`Historique des modifications` n’appartient qu’à vous - mais il peut modifier la salle.',
      de: 'Andere Wege: Bitte den Assistenten, den Tourmanager in die Pause zu schicken. Er kann für dich kein Lesezeichen auf eine Version setzen - der `Änderungsverlauf` gehört allein dir - aber er kann den Raum ändern.',
      es: 'Otras formas de pasar: pídele al Asistente que mande al jefe de gira a tomarse un descanso. No puede marcar una versión por ti (el `Historial de cambios` es solo tuyo), pero sí puede cambiar la sala.',
      ja: 'ほかの通り方：ツアーマネージャーを休憩に行かせるよう、アシスタントに頼む。アシスタントはあなたの代わりにバージョンをブックマークすることはできません（`変更履歴`はあなただけのものです）が、部屋を変更することはできます。',
    },
  },
};
