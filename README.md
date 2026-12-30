# Tweak Quest

A small 2D platform game that teaches Tweakable, built as a free **Tweakable app** on the **Tweakable Desktop**
Kit (major 1). Tonight the hero's band plays its big show, and she is late: each room is something in her way
to the stage, and most rooms are only finished by asking the Tweakable Assistant to change the game.

- **Fifteen rooms, fourteen of them lessons**: asking for a change and applying it, Edit-mode (changes that
  land while the game keeps running), the game's own screen, discarding a change, going on in the same chat,
  bookmarking a version, a rule of the world that changes every room, taking a change back with Restore,
  reporting a bug with a screenshot, giving the Assistant a file, the Assistant's cage (the websites it may
  reach), its lasting instructions, and a finale: the show, where the player changes anything they like.
- **A room guide** in every room: the steps that teach its lesson, ticked as the player does them.
- **A title screen** (Start, or Continue + New game), the progress saved, a room picker, pixel art drawn at
  320 x 192 and scaled by whole numbers, in English, French, German, Spanish and Japanese.

This README describes the app as shipped. The app is malleable: once its user reshapes it, the code is the
truth and this README can differ from it (the Assistant keeps `AGENTS.md` in step, not this file).

## Getting it

A free app. Download it from
[its page on the Tweakable website](https://tweakable.app/kits/tweakable-desktop/apps/tweakable-learning-game):
with the Kit, or the app alone for an installed Tweakable Desktop. To install an app file, double-click it, or
use the Assistant's Settings > Global > Apps > "Import an app...". It starts at the title screen.

## Layout

A full-stack SvelteKit (adapter-node) app in TypeScript, with its own Node backend, its own SQLite database
(`data.db`, on `node:sqlite`) and its own Electron main process.

| Path | What |
| --- | --- |
| `tweakable.json` | The manifest (identity `tweakable-learning-game`, target Kit, build / run contract) |
| `electron/` | The main process: window, backend supervision, tray; the game's own pieces in `game.cjs` |
| `src/lib/game/` | The game: rooms as text maps, sprites as text grids, the look, the scenery, the engine |
| `src/lib/client/` | The UI around it: `GameView.svelte` (canvas + texts), titlebar, Settings |
| `src/lib/server/` | The database, the settings store (language, layout), the player's progress and the hero's name |
| `src/routes/` | The page and the API (`api/settings/`, `api/progress/`, `api/hero-name/`) |
| `scripts/make-icons.mjs` | Draws the app's icons from the hero (`npm run icons`) |
| `AGENTS.md` | The guide the Tweakable Assistant reads; read it before changing the app |

## Development

Run it from source on a checkout of the
[Tweakable Desktop](https://github.com/tweakableapp/tweakable-desktop) core (an unpackaged core), from the
core's folder:

```sh
KIT_APP_DIR=<this folder> npm start
```

Without a core, `npm install` then `npm run dev` serves the game in a browser - without the Electron side:
no titlebar actions, no Assistant, so no room can be finished by a change.

Checks:

```sh
npm run check        # svelte-check
npm run lint         # prettier + eslint
npm test             # unit tests (vitest)
npm run test:rooms   # every room as shipped, on its maps (vitest; kept out of npm test)
npm run test:e2e     # end-to-end (Playwright; once: npx playwright install chromium)
```

## Contributing

Bug reports and ideas are welcome as issues; questions go to Discussions. Pull requests are not accepted
yet. See [CONTRIBUTING.md](CONTRIBUTING.md), and [SECURITY.md](SECURITY.md) for a security problem.

The code was developed privately: this repository's history starts at the version it was first published
at.

## License

Source-available under the Tweakable License - see [LICENSE](LICENSE) ([LICENSE.fr](LICENSE.fr)).
