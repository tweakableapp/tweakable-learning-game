//==============================================================================
// electron/game.cjs - Tweak Quest's own main-process pieces, wired into
// main.cjs:
//   - what the core tells this process about the game (whether an AI is
//     connected, whether the game's code differs from the version it was
//     installed as, the versions bookmarked in the Changes history), kept and
//     relayed to the page;
//   - whether the player already left the title screen during this launch (it
//     survives the page reloads and the relaunch an applied change causes);
//   - the window hands the keyboard to the page whenever it is focused (the
//     game's arrow keys);
//   - room 5's concert poster, in a real window of its own over the game
//     (openPoster): the page says how it opens (src/lib/client/
//     poster-window.ts) - as shipped its × close button is out of order;
//   - the game's IPC (the preload's `game` bridges +
//     `assistant.getAiConnected`).
//
// Plain CommonJS, like main.cjs. main.cjs creates it once (createGame), passes
// each core command to handleCoreCommand() first, calls onApplying() /
// onApplyAborted() when an apply starts / fails, setupMainWindow() on its
// window and registerIpc() with its own IPC.
//==============================================================================

const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');

/**
 * @param {{
 *   dataDir: string,
 *   getMainWindow: () => import('electron').BrowserWindow | null,
 *   getServingKind: () => string | null,
 * }} deps
 */
function createGame({ dataDir, getMainWindow, getServingKind }) {
  // Send to the page, when there is one.
  function send(channel, ...args) {
    const win = getMainWindow();
    if (win && !win.isDestroyed()) win.webContents.send(channel, ...args);
  }

  // Whether an AI is connected (the Assistant can change the app), pushed by
  // the core (`tweakable:ai 1|0`): null until it says (an older core never
  // does). Cached so a re-mounted page can read the last value, and relayed to
  // the renderer (the title screen words its "Connect an AI" link with it).
  let aiConnected = null;

  function setAiConnected(connected) {
    aiConnected = !!connected;
    send('app:ai', aiConnected);
  }

  // Whether the game's code differs from the version it was installed as,
  // pushed by the core (`tweakable:changed 1|0 [{"row":"<label>",
  // "official":"<X>"}]`): null until it says (an older core never does).
  // `restoreRow` = the History row that brings the installed version back, as
  // the History names it in English (null = its base row, at the very bottom);
  // `restoreOfficial` = X when that row is the History's "Official version X"
  // (the game without the player's changes - the page names it in the
  // player's language; a core before 1.0.467 never says). Cached so a
  // re-mounted page can read the last values, and relayed to the renderer: New
  // game then explains how to get the installed game back.
  let appChanged = null;
  let restoreRow = null;
  let restoreOfficial = null;

  function setAppChanged(rest) {
    const [flag, ...json] = rest.split(' ');
    appChanged = flag === '1';
    restoreRow = null;
    restoreOfficial = null;
    try {
      const said = json.length ? JSON.parse(json.join(' ')) : {};
      if (appChanged && typeof said.row === 'string' && said.row.trim())
        restoreRow = said.row.trim().slice(0, 200);
      if (restoreRow && typeof said.official === 'string' && said.official.trim())
        restoreOfficial = said.official.trim().slice(0, 40);
    } catch {
      /* no row: the base row */
    }
    send('game:changed', appChanged, restoreRow, restoreOfficial);
  }

  // The versions the player bookmarked in the Changes history, newest first,
  // pushed by the core (`tweakable:bookmarks [{"row":"<label>"} |
  // {"base":true}, ...]`): null until it says (an older core never does).
  // Cached so a re-mounted page can read the last value, and relayed to the
  // renderer: room 8's tour manager waits for a bookmark (a save point), and
  // its name goes on the photo wall.
  let bookmarks = null;

  function setBookmarks(json) {
    let rows = [];
    try {
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed)) {
        rows = parsed
          .filter((r) => r && typeof r === 'object')
          .map((r) =>
            typeof r.row === 'string' && r.row.trim()
              ? { row: r.row.trim().slice(0, 200) }
              : { base: true },
          );
      }
    } catch {
      /* not JSON: no bookmarks */
    }
    bookmarks = rows;
    send('game:bookmarks', bookmarks);
  }

  // Whether the player has left the game's title screen during this launch.
  // Kept HERE, in the main process, because it outlives the page: applying a
  // change reloads the page (on a fresh port, so the browser's sessionStorage
  // starts empty too), and the player must land back in the game, not on the
  // title.
  // A new launch starts on the title again.
  //
  // Some applies restart this whole process instead (a change to electron/, or
  // the game's name / icon), which would forget the flag. So when the core
  // announces an apply (`tweakable:applying`), a player past the title leaves a
  // note in the data dir (it survives a code apply); the next launch takes it
  // if it is recent and deletes it. A failed apply deletes it, and so does the
  // page's next load (a soft reload, or the relaunch once it has taken it), so
  // a later launch of its own still starts on the title. In the core's
  // edit mode, an apply announces itself only when it must restart this
  // process (core 1.0.423 and later; a dependency change: 1.0.422) - and as
  // the game answers the core's stop handshake (`tweakable:stopping`), the
  // core waits until that announcement is handled before it stops us.
  const TITLE_PASSED_NOTE = path.join(dataDir, 'title-passed-note.json');
  const TITLE_PASSED_NOTE_MAX_AGE_MS = 10 * 60 * 1000; // an apply's rebuild can install packages

  function deleteTitlePassedNote() {
    try {
      fs.rmSync(TITLE_PASSED_NOTE, { force: true });
    } catch {
      // Best-effort: at worst the next launch skips the title once.
    }
  }

  function writeTitlePassedNote() {
    if (!titlePassed && !appliedIn) return;
    try {
      fs.writeFileSync(
        TITLE_PASSED_NOTE,
        JSON.stringify({ at: Date.now(), titlePassed, appliedIn }),
      );
    } catch {
      // Best-effort: at worst the relaunch shows the title screen.
    }
  }

  // At startup: a recent note means this launch is the relaunch of an apply -
  // stay past the title.
  function takeTitlePassedNote() {
    let passed = false;
    try {
      const note = JSON.parse(fs.readFileSync(TITLE_PASSED_NOTE, 'utf8'));
      const age = Date.now() - note?.at;
      const recent = Number.isFinite(age) && age >= 0 && age < TITLE_PASSED_NOTE_MAX_AGE_MS;
      // (A note from before 1.0.125 has no `titlePassed`: it was only written
      // past the title.)
      passed = recent && note.titlePassed !== false;
      if (recent && typeof note.appliedIn === 'string') appliedIn = note.appliedIn;
    } catch {
      // No note (the usual case) or an unreadable one: start on the title.
    }
    deleteTitlePassedNote();
    return passed;
  }

  // The room where the Assistant is working on a change (the page says:
  // `game.setChangeIn`), and the room of a change whose apply was announced -
  // for the NEXT page to save (`game.takeApplied`): every apply but an
  // Edit-mode hot update ends with a new page (a reload, or this process
  // relaunched - the note keeps it then), and the page that saw the change
  // may be gone before it can save anything. A failed apply gives it back.
  let changeIn = null;
  let appliedIn = null;

  let titlePassed = takeTitlePassedNote();
  // Room 12: the drawing the player saved last (game:save-image) - the only
  // file "Show in folder" shows.
  let savedImage = null;

  // A core command for the game (`tweakable:ai`, `tweakable:changed`,
  // `tweakable:bookmarks`): handled here, true. Anything else: false, main.cjs
  // handles it.
  function handleCoreCommand(cmd) {
    if (cmd === 'tweakable:stopping') {
      // The core is about to stop this process (an apply's relaunch, Restart
      // app, its own quit): answer, so it waits for us - every command it sent
      // before (`tweakable:applying`: the title-passed note) is handled by now.
      console.log('[app] stopping ok');
    } else if (/^tweakable:ai( |$)/.test(cmd)) {
      setAiConnected(cmd.slice('tweakable:ai'.length).trim() === '1');
    } else if (/^tweakable:changed( |$)/.test(cmd)) {
      setAppChanged(cmd.slice('tweakable:changed'.length).trim());
    } else if (/^tweakable:bookmarks( |$)/.test(cmd)) {
      setBookmarks(cmd.slice('tweakable:bookmarks'.length).trim());
    } else if (cmd === 'tweakable:refresh-identity') {
      // The core applied a change IN PLACE (Edit-mode HMR, no page reload, no
      // `tweakable:applying`): the page saves that apply. Only this command
      // means it - the app's versions are also pushed after EVERY apply (the
      // official version), which once counted one apply twice. main.cjs still
      // handles the command (re-reads the manifest + pushes the versions).
      send('game:applied-in-place');
      return false;
    } else {
      return false;
    }
    return true;
  }

  // An apply starts: leave the note, in case the apply restarts this process
  // (see TITLE_PASSED_NOTE).
  function onApplying() {
    if (changeIn) appliedIn = changeIn;
    changeIn = null;
    writeTitlePassedNote();
  }

  // The apply failed: no relaunch is coming.
  function onApplyAborted() {
    if (appliedIn) changeIn = appliedIn;
    appliedIn = null;
    deleteTitlePassedNote();
  }

  // Room 5's concert poster, in a real window of its own: a child of the game's
  // window (it stays over it), not in the taskbar, not resizable, never
  // minimized. The page asks for it with its rules (`closable`, its size:
  // src/lib/client/poster-window.ts) every time it shows the poster - again
  // after a reload, so an applied change takes effect on the window already
  // open. A close is refused while `closable` is false: the × is disabled on
  // Windows and macOS, and on Linux (where Electron cannot disable it) a click
  // on it does nothing but say so. The game's window going away, or the app
  // quitting, closes it anyway.
  let poster = null;
  let posterClosable = false;
  let quitting = false;
  app.on('before-quit', () => {
    quitting = true;
  });

  function sendPoster(channel, ...args) {
    if (poster && !poster.isDestroyed()) poster.webContents.send(channel, ...args);
  }

  function openPoster(rules) {
    const main = getMainWindow();
    if (!main || main.isDestroyed()) return;
    const r = rules && typeof rules === 'object' ? rules : {};
    posterClosable = r.closable === true;
    const size = (v, fallback) =>
      Number.isFinite(v) ? Math.max(200, Math.min(1600, Math.round(v))) : fallback;
    const width = size(r.width, 560);
    const height = size(r.height, 460);
    if (poster && !poster.isDestroyed()) {
      // Already open (the page reloaded): the rules as they are now.
      poster.setClosable(posterClosable);
      const [w, h] = poster.getContentSize();
      if (w !== width || h !== height) poster.setContentSize(width, height);
      return;
    }
    // Centered over the game's window (on Wayland the desktop places it).
    const b = main.getBounds();
    poster = new BrowserWindow({
      parent: main,
      useContentSize: true,
      width,
      height,
      x: Math.round(b.x + (b.width - width) / 2),
      y: Math.round(b.y + (b.height - height) / 2),
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      closable: posterClosable,
      skipTaskbar: true,
      autoHideMenuBar: true,
      title: 'The Spaggs - Philosophy of the Worm',
      backgroundColor: '#55308a',
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });
    poster.setMenu(null);
    poster.on('page-title-updated', (e) => e.preventDefault());
    poster.on('close', (e) => {
      if (posterClosable || quitting || main.isDestroyed()) return;
      e.preventDefault();
      sendPoster('game:poster-jammed');
      send('game:poster-jammed');
    });
    // Linux: Electron cannot remove its minimize button - bring it back.
    poster.on('minimize', () => {
      if (poster && !poster.isDestroyed()) poster.restore();
    });
    const self = poster;
    poster.on('closed', () => {
      if (poster === self) poster = null;
      // Closed by the player (its × working) - not taken away by the game.
      if (self.droppedByGame) return;
      send('game:poster-closed');
      if (!main.isDestroyed()) main.focus();
    });
    poster.once('ready-to-show', () => {
      if (poster && !poster.isDestroyed()) poster.show();
    });
    let origin;
    try {
      origin = new URL(main.webContents.getURL()).origin;
    } catch {
      return;
    }
    // The same server as the game's page: the poster's own route.
    void poster.loadURL(`${origin}/poster`);
  }

  // The hero left the room (or the game), or the game's window is closing: the
  // poster goes, whatever its rules - quietly (the page does not take it for a
  // close by the player). Never left open: it would keep the app from
  // quitting.
  function closePoster() {
    if (poster && !poster.isDestroyed()) {
      poster.droppedByGame = true;
      poster.destroy();
    }
    poster = null;
  }

  // Activating the window (Alt+Tab, the taskbar, a click on the titlebar's drag
  // area) does not always give the PAGE the keyboard: the window is focused but
  // its page is not, and keys (the game's arrows) do nothing until a click
  // inside the page. Hand the keyboard to the page whenever the window is
  // focused.
  function setupMainWindow(win) {
    // The game's window going away takes the poster with it.
    win.on('close', () => closePoster());
    win.on('focus', () => {
      const wc = win.isDestroyed() ? null : win.webContents;
      if (!wc || wc.isDestroyed() || wc.isFocused()) return;
      console.log('[app] window focused without its page: the page gets the keyboard');
      wc.focus();
    });
  }

  function registerIpc() {
    ipcMain.handle('game:title-passed-get', () => {
      deleteTitlePassedNote(); // the page is up: the note did its job (or was not needed)
      return titlePassed;
    });
    // Edit-mode: the app is served by its dev server (the core's Malleability
    // setting) - the room guide's step.
    ipcMain.handle('game:edit-mode-get', () => getServingKind() === 'vite-dev');
    // Room 12: the costume designer's drawing (a PNG data URL) saved as a file
    // on the player's computer - their system's own Save dialog, in their
    // Downloads folder - to give the Assistant (the paperclip). Only a PNG, of
    // a reasonable size. Returns where it went, or null (cancelled, failed).
    ipcMain.handle('game:save-image', async (_e, dataUrl, fileName, title) => {
      const prefix = 'data:image/png;base64,';
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith(prefix)) return null;
      if (dataUrl.length > 4_000_000) return null;
      const bytes = Buffer.from(dataUrl.slice(prefix.length), 'base64');
      if (!bytes.length) return null;
      const name =
        typeof fileName === 'string' && /^[\w .-]{1,80}\.png$/.test(fileName)
          ? fileName
          : 'drawing.png';
      const opts = {
        title: typeof title === 'string' ? title.slice(0, 100) : undefined,
        defaultPath: path.join(app.getPath('downloads'), name),
        filters: [{ name: 'PNG', extensions: ['png'] }],
      };
      const win = getMainWindow();
      const res =
        win && !win.isDestroyed()
          ? await dialog.showSaveDialog(win, opts)
          : await dialog.showSaveDialog(opts);
      if (res.canceled || !res.filePath) return null;
      const file = /\.png$/i.test(res.filePath) ? res.filePath : `${res.filePath}.png`;
      try {
        fs.writeFileSync(file, bytes);
      } catch {
        return null;
      }
      savedImage = file;
      return file;
    });
    // The file just saved, shown in the player's file manager (only that one).
    ipcMain.handle('game:show-saved-image', () => {
      if (savedImage && fs.existsSync(savedImage)) shell.showItemInFolder(savedImage);
    });
    ipcMain.handle('game:title-passed-set', () => {
      titlePassed = true;
    });
    ipcMain.on('game:change-in', (_e, roomId) => {
      changeIn = typeof roomId === 'string' && roomId ? roomId.slice(0, 100) : null;
    });
    ipcMain.handle('game:applied-take', () => {
      const id = appliedIn;
      appliedIn = null;
      return id;
    });
    ipcMain.handle('game:poster-open', (_e, rules) => openPoster(rules));
    ipcMain.handle('game:poster-close', () => closePoster());
    ipcMain.handle('assistant:ai-get', () => aiConnected);
    ipcMain.handle('game:changed-get', () => appChanged);
    ipcMain.handle('game:restore-row-get', () => restoreRow);
    ipcMain.handle('game:restore-official-get', () => restoreOfficial);
    ipcMain.handle('game:bookmarks-get', () => bookmarks);
  }

  return { handleCoreCommand, onApplying, onApplyAborted, setupMainWindow, registerIpc };
}

module.exports = { createGame };
