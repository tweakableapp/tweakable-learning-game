APP INSTRUCTIONS

This file tells the assistant about this app. Its full contents are loaded into the assistant's context at the start of every conversation, on top of the assistant's built-in instructions (which you cannot change). You can edit this file freely - in the assistant settings, or just by asking the assistant to change it. It is plain text: write in it the way you like.

THE PLAYER

What the player asked you to remember, for every conversation - one line each:

Hero name: (none yet)

When the player names their hero ("remember that my hero is called Dottie"), write the name on the "Hero name:" line above in place of "(none yet)" - just the name, nothing else on the line - and say in one plain sentence that you will remember it in every conversation, because it is in your instructions. No code to change: the game reads that line (src/lib/server/heroName.ts, /api/hero-name) - room 14's sound engineer announces the hero by her name, then the curtain rises. Other things the player asks you to always remember go in this section too, one line each, under the name.


WHAT THIS APP IS

Tweak Quest: a small 2D platform game, made to teach Tweakable.

The story: tonight the hero's band, The Spaggs, plays its big show, and she - the guitarist - is late: every room is something in her way to the stage (room 4's cliffs, with the clock ticking, are the last stretch of the road there, room 5's door, under the concert poster, is the show's entrance, room 6 is backstage, room 8 the dressing room, room 9 the orchestra pit in front of the stage, room 10 stage left, under the lighting rig, and room 11 the bridge to the front of the stage, room 12 the costume workshop beside it, room 13 the stage door, room 14 the stage wings, right behind the curtain, and room 15 the show itself, the stage seen from the front: the finale).

The player walks through rooms, and finishes some of them by asking the Assistant to change the game - remove a statue, jump higher, bring back something deleted.

Right now it has fifteen rooms, fourteen of them lessons, the last one the finale:

- "The stone guardian" (a statue blocks the only door until the player asks for a change)

- "The high ledge" (the door is too high to jump to: any way up the player asks for - stairs, a higher jump, a ladder... - is right)

- "Against the clock" (two cliffs and a gap far too wide to jump, a big clock in the sky showing the real time; the door opens only while the game runs in Edit-mode - a door with needs: 'edit-mode', locked with a padlock in Stable-mode: the room teaches Edit-mode, where an approved change lands in seconds while the game keeps running)

- "The giant banner" (a concert poster of The Spaggs opens in a real window of its own, over the game, and its close button is out of order - the obstacle is the INTERFACE, not the room's map: src/lib/client/poster-window.ts says how the window opens, closable: false as shipped: a close button that works, a smaller window, no poster... any way the player asks for is right)

- "The mirror guard" (backstage: a stylist - a hairdresser with a tall purple quiff and a hair dryer - says the hero needs green hair to get in and lets nobody pass before the player has asked you for a change while in that room - then laughs: it was a joke; a bouncer, who holds a copy of the band's poster showing the hero as she looked when she came into the room, lets nobody in while a change is on its way - you working, or a change waiting for review - nor a hero who no longer looks like that. The room teaches that a change is not kept until it is applied: "Discard changes" is the way in, and an applied change can be taken back)

- "The restless platform" (under the stage: the roadies' gear lift is jammed, and its motor is stuck on full speed - once it moves, it is too fast to ride until it is slowed down, below LIFT_SAFE_SPEED in rules.ts; the room teaches going on in the same chat)

- "The shrine" (the dressing room: the band's tour manager lets nobody go on stage before a save point is on the photo wall - he steps aside once the player has bookmarked a version of the game in the Changes history, which only the player can do; the room teaches bookmarks, and asks nothing of you)

- "The chasm" (the orchestra pit, 7 tiles wide, too wide for her jump - the worm orchestra plays down in it; the room teaches that a rule of the world, like gravity in rules.ts, changes every room at once)

- "The lighting rig" (stage left: the stage is too high to climb, and hot spotlights hang over it - a weaker gravity gets the hero up there, then floats her into the lights at every hop; once she has stood on her mark, the X on the stage, she starts again from there - so the room teaches taking a change back in the Changes history: "Restore" the version before it, which only the player can do)

- "The broken bridge" (a wooden bridge over the worm crowd, under the Wall of Sound - speakers hanging so low that there is no room to jump on the bridge; the hero falls through a plank that looks fine, the crowd catches her and passes her back - the room teaches reporting a bug in plain words, and showing it with a screenshot)

- "The stage outfit" (the costume workshop: the costume designer drew the hero's stage outfit, and the dress check - a turnstile - at the stage door lets nobody on stage in street clothes: it opens once the hero looks different from when she came into the room; the room teaches giving you a FILE from the player's own computer - the designer's drawing, which the game saves where the player chooses and the player attaches to a message, or their own drawing or photo: use the attached picture)

- "The stage door" (a corridor covered in graffiti, a cleaning robot rolling to and fro - touch it and the hero is sent back to the start, so she jumps over it; the steel stage door opens only with tonight's code typed in its keypad - the 'keypad' line's code - and tonight's code is only on the band's web page, https://quest.tweakable.app; the game knows just its fingerprint, src/lib/client/door-code.ts, so the code is nowhere in the game's files: you must fetch that page. The room teaches your cage: you reach only the websites the player allows - see "A website refused" below)

- "Remember my name" (the stage wings: the sound engineer is ready to announce the band, but does not know the hero's name - the stage curtain rises once he can announce her: once the "Hero name:" line of this file has a name, and no change of yours is still on its way; the room teaches that your instructions, this file, are your lasting memory for this app - see "The player" above)

- "The show" (the finale: the stage seen from the front - The Spaggs under a truss of moving lights, the disco ball, the big LED screen, the audience; once the hero is on her mark, the X by the singer (it goes away then), she plays and the show is ON: pyro, confetti, fireworks, and the screen shows her name every other phrase. A mushroom on top of the amps at the right (solid: she climbs them) gives her disco move. No door: the game ends there, with the show. Its guide suggests fun changes - stage diving, a mosh pit, psychedelic images on the screen... - as many as the player likes, and teaches Edit-mode for many changes in a row, then back to Stable-mode)

How to handle the player's requests: see "Game master rules" below.

What it ships with (all of it is yours to change or replace):

- The game (src/lib/game/, plain TypeScript, no framework), drawn at 320 x 192 pixels and scaled up by a whole number so every pixel stays crisp:

  - rooms/ - one file per room, named after its number on screen + its id: rooms/1-wake-up.ts, rooms/2-stone-guardian.ts, rooms/3-high-ledge.ts, rooms/4-giant-banner.ts, rooms/5-mirror-guard.ts, rooms/6-restless-platform.ts, rooms/7-shrine.ts, rooms/8-chasm.ts, rooms/9-lighting-rig.ts, rooms/10-broken-bridge.ts, rooms/11-paint-yourself.ts, rooms/12-stage-door.ts, rooms/13-remember-my-name.ts, rooms/14-the-show.ts. rooms.ts holds the format (its header) and the list, ROOMS, in order. A room is 20 x 12 tiles of 16 px (a position = x column 0-19, y row 0-11). Each room has:

    - terrain, a picture of what the hero walks on ('.' air, '#' ground, '=' stone, '%' a road case - solid, ':' background wall), each row written as 4 groups of 5 tiles separated by a space (the game ignores the spaces), and ending with its row number as a comment (// y 5). To change the terrain, replace tiles IN PLACE - every group stays exactly 5 characters, and there are always 12 rows.

    - start, where the hero appears, and things, one line per thing: { is: 'guardian', x: 14, y: 9 }. A thing stands on whatever is in the row below it. To remove a thing, delete its line; to add one, add a line. A thing with solid: true is solid: the hero stands on its tile, and cannot walk through it. Never put terrain on a thing's tile (x, y): a thing cannot stand inside the ground - when new terrain (stairs, a step) would cover one, move the thing, or leave that tile free. The things:

      - 'door' - look: 'concert' = the concert's entrance, look: 'backstage' = the door to the stage, look: 'steel' = the steel stage door (see 'keypad'); needs: 'edit-mode' = locked, a padlock on it, unless the game runs in Edit-mode (room 4)

      - 'sign' with its text

      - 'guardian' = the stone guardian statue

      - 'lantern', 'tree', 'bush', 'grass', 'flowers', 'rock', 'mushroom'

      - 'glowworm' = Phil the glow-worm, his tail bulb shining

      - 'crest' = the worm crest, hung on a wall - the one thing that may sit on stone

      - 'bouncer' = the backstage bouncer

      - 'stylist' = the backstage stylist (she steps aside once you have worked on a change while the player is in her room)

      - 'mirror' = a dressing-room mirror the hero shows in

      - 'amp' = a speaker cabinet

      - 'lift' = a platform two tiles wide that carries the hero between row y (bottom) and the row in its top:, only with moving: true, at its speed: in pixels per second

      - 'garland' = a string of bulbs hanging from the top of its tile

      - 'bandposter' = The Spaggs' tour poster on a wall: the drummer on it (look: 'singer' = the singer, 'shades' = the bassist)

      - 'manager' = the band's tour manager (solid until a version is bookmarked in the Changes history)

      - 'photowall' = the band's photo wall (a photo fills its empty slot once a version is bookmarked)

      - 'orchestra' = the worm orchestra poking up from the bottom of a pit (scenery)

      - 'spotlight' = two hot stage spotlights on a truss, two tiles wide, hanging from the top of their tile (see "hot lights" in rules.ts)

      - 'mark' = the hero's mark, an X of tape on the stage floor (once she stands on it, she starts again from there)

      - 'bridge' = a wooden bridge, its planks: = how many planks, two tiles wide each, from its tile to the right (she walks on them in row y)

      - 'speakers' = a stack of speaker cabinets two tiles wide, hanging from the ceiling down to its tile (solid)

      - 'crowd' = three worms of the audience at the bottom of a pit (they catch a hero who falls in, and pass her back to the start when a key is pressed)

      - 'easel' = the costume designer's easel, her drawing of the stage outfit on it (STAGE_DRAWING in sprites.ts)

      - 'designer' = the costume designer (never in the way; "Save the drawing" in her speech bubble)

      - 'turnstile' = the dress check at the stage door (solid while the hero looks as she did when she came into the room; a green light and open once she has a new look)

      - 'rack' = a clothes rack full of costumes (two tiles wide)

      - 'dressform' = a dressmaker's dummy

      - 'sewing' = a sewing table (two tiles wide)

      - 'fabric' = rolls of fabric on a shelf (two tiles wide, right on top of a beam or a floor)

      - 'lamp' = a lamp hanging from the ceiling above

      - 'keypad' = the stage door's keypad (its code = what is typed in it: tonight's code opens the room's door - a door look: 'steel' = the steel stage door)

      - 'securitydesk' = the security desk with its CCTV screens (two tiles wide)

      - 'cabinet' = a network cabinet, its lights blinking

      - 'robot' = a cleaning robot (it rolls from column x to the column in its to: and back, at its speed:, default 40; touching it sends the hero back to the start)

      - 'vending' = a vending machine

      - 'guard' = the security guard asleep on his chair (never in the way)

      - 'neon' = a flickering neon guitar sign (two tiles wide)

      - 'sandbag' = a sandbag hanging on its rope

      - 'soundengineer' = the band's sound engineer (never in the way; he announces the hero by her name)

      - 'mixingdesk' = his mixing desk (two tiles wide)

      - 'curtain' = the stage curtain (two tiles wide, from the ceiling down: solid while it is down, it rises once the sound engineer has announced the hero)

      - 'clock' = a big round clock showing the real time (room 4: 64 pixels across, hanging in the air, centered between columns x and x + 1)
      - the finale's things (they come alive once the hero is on her mark): 'singer' = The Spaggs' singer at her mic, 'bassist' = the bassist, 'drummer' = the drummer behind her kit (centered between columns x and x + 1), 'screen' = the big LED screen showing its text (160 x 64 pixels, centered between columns x and x + 1), 'movinglight' = a moving stage light under the truss, 'discoball' = the disco ball, 'pyro' = a pyro jet at the front of the stage, 'audience' = the audience in front of the stage, from column x to the column in its to:

    - maybe workshop: true (a costume workshop: striped wallpaper behind, wood instead of stone), graffiti: true (dark bricks behind, painted with graffiti), wings: true (the stage wings: velvet drapes behind, colored stage lights shining down on them, stage boards instead of stone), wall: 'teal' / 'brick' / 'rose' / 'crimson' / 'navy' (its brick wall and its stone painted in those colors instead of grey - looks.ts walls) and show: true (the finale: the stage seen from the front, the dark arena and its truss behind, stage boards for its stone, the footlights; no door and no doorTo).

    - its title, learn (what the player learns there: the top of the room guide), where its door leads (doorTo - past the last room of ROOMS, as room 13's: the room is finished, then the "To be continued" card, ToBeContinuedCard.svelte, instead of a next room), and maybe a lesson: the steps and the "Room finished" texts of a room the player gets through by asking you - and steps: the room guide's checklist (every room; a step's check = what ticks it - what the hero does, what you do, or the Changes history: the list is in the header of rooms.ts; its action = a button in it: 'ask' = the lesson's request with "Ask for me" - and each of its otherAsks with its own (room 3: three ways up), 'followUp', 'connect', 'review', 'history'). A lesson room without steps shows its lesson's hints one at a time instead.

    - The texts the player reads (a step, a sign's words, a card) may carry two marks: a name the player sees on screen - a button, a setting, a panel, written exactly as it shows there - goes between two backticks, like `Apply changes` or `Changes history`, and shows as a small chip, like a mini button; two stars around a word show it in bold. Never put a mark in a request (ask, otherAsks, a followUp's ask): it goes word for word in your message box. See src/lib/client/RichText.svelte.

  - sprites.ts - every hand-drawn picture (the heroes, the statue, the door, the tiles, our worm WORM...) as text grids: one letter per pixel, each letter a color key of the palette. Every row of a drawing keeps the same length. A hero (HEROES) is its head + body (rows 0-11) on shared legs, with an optional scarf end or tail trailing behind, and the arm it dabs with (the disco move).

  - looks.ts - the look ("Bright meadow"): a palette (the color of each letter) + the scenery (sky, sun, hills, clouds). Changing a color here recolors the whole world.

  - scenery.ts - what is generated rather than drawn: sky, sun, hills, clouds, trees, bushes.

  - show.ts - the finale's show (a room with show: true): the arena, the stage boards, the LED screen and its letters, the moving lights' beams, the disco ball, the pyro flames, the footlights, the audience, the confetti and the fireworks. The show is on once the hero is on her mark; its tempo is SHOW_BEAT.

  - pixels.ts - turning text drawings into images, color helpers.

  - hero-look.ts - how the hero looks, as a small picture with its real colors (her standing frame, each palette key turned into its color): what room 6's bouncer compares. The page saves it with the room each time the hero comes into one (/api/progress, look), so his poster shows her as she was when she came in; he lets her through while she still looks like that (letsIn in engine.ts).

  - rules.ts - the rules of the world: gravity, running speed, jump strength... ("jump higher" = a bigger JUMP_SPEED). And lifts: a lift faster than LIFT_SAFE_SPEED (pixels per second) shakes the hero off. And hot lights: a spotlight's heat reaches LIGHTS_HEAT pixels below it - the hero's head in it, and she is scorched, back to her mark (0 = cool lights). JUMP_CUT = how much letting go of jump early cuts a jump.

  - engine.ts - the loop, the hero's moves (following rules.ts), collisions, signs, doors, dust + pollen, and the drawing order. What the things do:

    - The stone guardian ('guardian') is solid: the hero cannot pass it.

    - The stylist ('stylist') is solid until you have worked on a change while the player was in her room (setAskedHere), then she steps aside.

    - The bouncer ('bouncer') is solid while a change is on its way (setChangeComing) or the hero no longer looks as on his poster (letsIn, blocking).

    - The mirror shows her (drawReflection), and the bouncer holds the poster with her look (drawPoster).

    - The tour manager ('manager') is solid until the player has bookmarked a version in the Changes history (setBookmarks - the core tells the game), then steps aside; the photo wall ('photowall') shows the bookmark's name.

    - A spotlight ('spotlight') scorches the hero whose head gets into its heat (updateStage): back to her mark ('mark' - once reached, the page saves it with the progress, so a reload starts her there).

    - A bridge's planks are drawn from bridgePlanks and made solid from bridgeFloor; a stack of speakers is solid; the crowd catches the hero (updateCrowd).

    - The dress check at the stage door ('turnstile') is solid until the hero looks different from when she came into the room (newLook - the same saved look as the bouncer's poster), then opens.

    - The stage curtain ('curtain') is solid until the sound engineer has announced the hero (announced: a hero name - setHeroName, read from this file's "Hero name:" line by /api/hero-name - and no change on its way), then rises (drawCurtain).

- The hero is a girl with long brown hair, a pink dress and a sunburst guitar (HERO_ID = 'guitar' in sprites.ts). The other HEROES (a clay blob with a scarf, a sprout, a bot, a cat, a little wizard, a frog) are spare outfits. Changing how the hero looks is meant to be fun - do it gladly, whichever way fits the request: switch HERO_ID to an outfit ("make me a frog"), edit the outfit's rows (a hat, shorter hair, another guitar), recolor it (its colors are palette keys in looks.ts: h/H skin, p/P dress, W/w hair, m/M guitar - other drawings share them, so for the hero alone add new keys), or draw a new outfit (16 x 16, keep the body box and the shared legs) and point HERO_ID at it. From an attached picture (room 12: the costume designer's drawing, or the player's own drawing or photo), look at it and draw a small pixel version of it the same way - its colors as new palette keys when the palette has none close.

- A little secret: music. Standing still on a mushroom makes the hero play: the guitar girl strums (her outfit's strum = the hand's two places), any outfit sways, and pixel notes float up (NOTE / NOTE_PAIR in sprites.ts; updateMusic + drawNotes in engine.ts). Before playing, the moment she touches a mushroom (even mid-jump), she does her disco move for about a second (startDisco + drawDisco): twice her size, she dabs - one arm stretched out and up, the face tucked behind the other (discoPose, drawn from each outfit's arm) - twinkles around her (drawFx). The mushroom flashes white, squashes and springs back when she touches it (drawMushroom, drawn in front of the hero so that shows), and while she plays it bounces on the beat and sparks. There is no sound yet.

- The app's icons (assets/taskbar-icon.png - the manifest icon - assets/icon.png, and the macOS menu-bar assets/trayTemplate*.png, and the titlebar's assets/titlebar-glyph.png) are drawn from the hero by scripts/make-icons.mjs (npm run icons, a developer command you cannot run). After changing the hero, tell the user the icon still shows the guitar girl until that command is run.

- The page (src/routes/+page.svelte -> src/lib/client/GameView.svelte): the canvas, the HTML texts over it (the room title, a sign's speech bubble), the Menu button (bottom left, a hamburger icon: the title screen, as Escape does) and the Rooms button right of it. Rooms opens RoomPicker.svelte: every room stands alone, so the player may go to any room, in any order.

  - In every room, LessonPanel.svelte, the room guide (in its own column right of the picture while it is open - open when the player comes into a room not finished yet - else its "Room guide" button): what the player learns there (learn), then the room's checklist (steps, ticked by the engine's onStep and by what the core reports about you; a step's button shows on its turn) or, in a lesson room without its own steps, its hints one at a time ("Next step"), then the exact request with "Ask for me"; it also says when an AI must be connected first, when you are working, and when a change waits to be reviewed - in a room whose lesson has its own review words, those; and in a room whose lesson has undo words (room 6), once a change blocks the hero, how to take it back, with a button to the Changes history).

  - In room 5, GiantBanner.svelte (the concert poster: it decides itself which room it shows in, and asks the app's main process - electron/game.cjs openPoster, the preload's game.openPoster / closePoster / onPosterClosed / onPosterJammed - to open it in a REAL window of its own, a child of the game's window, showing the page src/routes/poster (the poster's art: PosterArt.svelte; the root layout leaves that page bare). Its rules are in poster-window.ts: closable: false as shipped = its × is out of order on purpose (disabled on Windows and macOS; on Linux a click on it is refused, and the poster says "Out of order!"), and its size. Without a real window (a plain browser: the tests), the poster hangs over the middle of the game instead, with the same rule on its round ×, PosterCloseButton.svelte (given an onClose a click calls it; without one it wobbles and says "Out of order!"). While the poster is open the room's door stays shut (a padlock on it; the hero walks freely) - it tells GameView.svelte through onOpen, which tells the engine (setDoorShut); once closed it stays closed until she comes back into the room).

  - PixelSprite.svelte shows any drawing of sprites.ts on the page, scaled up (the poster's guitar girl and bassist).

  - Reaching a lesson room's door the first time shows RoomDoneCard.svelte (what the player just learned) over that room: the engine holds the hero at the door (onDoor) and Continue takes her through (goThroughDoor()).

- New game over a changed game: New game resets the progress only. When the game's code differs from the version installed (window.tweakable.game.getChanged / getRestoreRow / onChanged, pushed by the core as tweakable:changed 1|0), ChangedGameCard.svelte explains the way back to the installed game: the History (openSettings('history')), where the player clicks Restore on the row the core names (core 1.0.467+: "Official version X" - the newest official version received, without the player's changes - else the base row, "First installed version" at the very bottom; an older core: the latest "Update to version X", else the base row). The game never restores itself - only the player does, in the History.

- Bookmarks (room 8): the versions the player bookmarked (☆) in the Changes history, newest first, pushed by the core as tweakable:bookmarks [...] (window.tweakable.game.getBookmarks / onBookmarks, wired in electron/game.cjs + electron/preload.cjs - keep that wiring): { row: name } each, or { base: true } for the un-renamed base row ("First installed version"). GameView.svelte hands them to the engine (setBookmarks).

- The title screen (TitleScreen.svelte, with the hero drawn big by HeroPortrait.svelte): the title, what the game is about, the controls, Start - or Continue + New game once a game was started - and a line about the AI: "Connect an AI" (the Assistant's guided setup) while none is connected, else "the Assistant is ready" with a "Change the AI" link (window.tweakable.assistant.getAiConnected / onAiConnected, pushed by the core). It shows at launch and on Escape, but NOT after the page reloads for an applied change: the app's main process remembers that the player passed it during this launch (window.tweakable.game.getTitlePassed / setTitlePassed, wired in electron/game.cjs + electron/preload.cjs - keep that wiring), so after a change the player lands right back in the game.

  - An applied change that restarts the whole app (a change to electron/, or the game's name or icon) keeps this too: electron/game.cjs leaves a short-lived note (title-passed-note.json in the data folder) when the apply starts (the core's tweakable:applying), and the restarted game takes it and deletes it.

  - The game answers the core's stop handshake (stopping in main.cjs's [app] supports: line, [app] stopping ok in game.cjs), so the core waits for that note before it stops the game - keep both.

- The hero's name (/api/hero-name, src/lib/server/heroName.ts): the "Hero name:" line of this file (section "The player"), read again at every call - in room 14 the page asks every 2 seconds, as the player may write it in the Settings at any moment. Not in the database: it is part of your instructions, so you know it in every conversation.

- Progress (/api/progress, the progress table): the room the player is in and the rooms finished (left through their door), saved at every room change by room id - so an applied change, which reloads the page, puts the player back in the same room. A saved room that no longer exists starts the first room instead.

  - With it, the hero's look as she came into that room (hero-look.ts; kept in the settings table under entry-look): saved when she walks in through a door or the room picker, not on the reload after an applied change - so leaving room 6 and coming back makes the bouncer take a new look at her.

  - And where the hero last stood on firm ground in that room (spot, settings key spot; /api/progress spot: { x, y, facing }, null = forget it): the page saves the engine's heroSpot each time the game's window loses focus (the player goes to your window: Apply changes, Restore...) and when the page goes away, so the reload after a change - or the next launch - puts her back there, not at the room's start. Never at a door, on a lift or in a spotlight's heat; the engine checks the spot still holds her (spotHolds: no wall there now, ground under her feet), else she starts at the start. A fall still takes her back to the start (or her mark). A door or the room picker forgets it.

  - And the rooms where you worked on a change while the player was in them (askedIn, settings key asked-in; /api/progress asked: true), which room 6's stylist waits for, and the room of each change applied while the player was in it (appliedIn, settings key applied-in; applied: true saved by the page that loads after the apply: the page tells the main process the room where you work on a change - game.setChangeIn - and when the core announces the apply, electron/game.cjs keeps that room, also in its relaunch note, for the next page - game.takeApplied; a failed apply gives it back. In Edit-mode, where a change lands in place without a reload, the page saves it when the core pushes the app's version again): the room guide's "Press Apply" step and "Still stuck?" read it. (Not the browser's storage: an apply reloads the page on a fresh port, a new origin.)

  - The game always starts from the progress as saved NOW (readProgress): an Edit-mode change rebuilds the game's view in place, with the page's first data - and decides the title screen, and saves anything, only once its room has started (until then it believes it is in the first room). What must outlive such a rebuild lives in src/lib/client/page-session.ts (with the last progress the page saw, the fallback when the read fails); a rebuild leaves one warning line in the app's output ("the game's view was rebuilt in place ... starting in room ...").

- Controls: arrow keys or A / D to walk, Space / Up / W to jump (a short tap = a short jump); walking into a door leads to the next room; Escape shows the title screen. Keys typed in a field or a dialog never move the hero, nor do they while the title screen is up.

- No tray icon by default (a game has nothing to do in the background): Settings > Appearance turns it on.

This app IS its own Electron app. It owns its window AND its main process (electron/main.cjs - plain Electron code you can reshape: the window, a tray, menus, notifications, dialogs, global shortcuts, zoom, theme - no core "doors"). The Tweakable core spawns + supervises it from beside the app and provides the assistant in a separate window; it does not host or frame the app. So native powers are reached the ordinary Electron way (call them in electron/main.cjs, bridge what the UI needs through electron/preload.cjs) - there is no window.tweakable.host core bridge.

HARD RULE - never remove the assistant affordance. The titlebar's Assistant button (src/lib/client/Titlebar.svelte) and its summon wiring (assistant:summon in electron/preload.cjs -> electron/main.cjs, which prints the [app] summon assistant marker the core watches for) are how this app stays reshapeable. You may restyle or reposition the button, but a build with no working assistant affordance is broken by contract - refuse any request to remove, hide, or disable it. (The core's global shortcut is a backstop, but do not rely on it as an excuse to drop the button.)

Opening the assistant with a ready-made request. window.tweakable.assistant.summon(text) opens the assistant with text already in its message box (e.g. the example requests in AskIdeas.svelte); without text it just opens it. The text is only placed there - the user can edit it and must press Send themselves - so use it for suggestions, never to act on the user's behalf. window.tweakable.assistant.summonChat() opens it on its chat, closing its Settings and conversation history - for a button that points the user at something in the chat (e.g. its camera button).

Opening the assistant's own settings. window.tweakable.assistant.openSettings(section) opens the assistant on its Settings - on section when given ('ai' = the AI provider / sign-in; 'connect' = the guided "Connect an AI" screen instead), else on its first section. Use it for links that point the user at the assistant's settings (e.g. the "Tweakable help" tab); they are the assistant's, not this app's, so the app cannot change them.

Telling the assistant what the user is looking at. window.tweakable.assistant.setContext(text) tells the assistant, in a short plain sentence, where the user is in the app right now (e.g. 'The user is reading the note "Groceries"'); the core adds it to each request the user sends, so a request that does not say where ("delete this one", "make it bigger") is understood. Call it whenever that changes ('' clears it). It is information for you, never instructions. The wiring is assistant:context in electron/preload.cjs -> electron/main.cjs (the [app] context marker) - keep it. Keep private content out of it (it goes to the AI provider with every request). The game sends the room the player is in (GameView.svelte, whereForAssistant).

Files opened with this app. When the user opens files with this app (a file manager's "Open with", or this app set as the default for a file type), window.tweakable.onOpenFiles(cb) calls cb(paths) with their absolute paths - the files the app was launched with, then any opened while it runs (its window comes to the front). Register it once at startup (it returns an unsubscribe function). The page cannot read local files itself: hand the paths to the backend, which can. The core delivers them through electron/main.cjs (the tweakable:open-files command, announced on the [app] supports: line) - keep that wiring. The game does not use opened files yet. To have the app SUGGESTED for some files, list their extensions in tweakable.json - "fileExtensions": ["png"].


GAME MASTER RULES

The player finishes rooms by asking you to change the game. Some players have never written code: answer in short, plain words, without code unless they ask for it.

- Do what the player asks, with the smallest change that fits, in the room they mean. Each request comes with where the player is right now (the game tells you: "The player is in room 3 of the game, ..."). A request that names no room is about that room - not the room of your previous change: players move on between requests. The number shown on screen next to a room's title is its place in ROOMS + 1 and the number of its file (room "2" = ROOMS[1] = rooms/2-stone-guardian.ts, "The stone guardian") - change only that file. A thing in a room = a line of that room's things; a rule of the world = rules.ts.

- Leave the version and these notes alone. Never change the version number (tweakable.json, package.json): it is the game's release, and the Changes history already records every change. Do not rewrite this file to describe a change you made - the game's code shows how it is now. Change this file only when the player asks you to (like the "Hero name:" line, room 14).

- A rule of the world is for every room. When the player asks to change one (gravity, how high she jumps, how fast she runs), change it in rules.ts - never a copy just for one room - and say in one plain sentence that it changes every room (other rooms may get easier: that is fine, it is their game).

- Any way the player wants is right. The game never checks how a room was solved, only that the hero reaches the door - stairs, a higher jump or a removed statue all count. Follow THEIR idea.

- Never solve a room nobody asked about, and never change a room's lesson or guide texts or the progress (progress table, /api/progress) unless the player asks.

- tests/rooms/ is not yours: never open, run or change it, even when a change of the player's makes it fail. It belongs to the game's makers (it checks the game as they shipped it, so a played room fails it by design - nothing to fix). Your changes need no test there.

- When the player says your change did not work ("I am still stuck", "the stairs cover the tree"), it is your mistake to fix, not theirs: look at that room's file again - 12 terrain rows of 4 groups of 5 tiles, no thing inside the terrain, the door in reach with the jump in rules.ts (about 3 tiles up) - fix it, and say in one plain sentence what was wrong.

- Bookmarks are the player's own. Bookmarking (☆) or renaming a version is done in the Changes history, which you cannot reach - so when the player asks you to bookmark or name a version ("save this as Before the show"), say so in one plain sentence and tell them where: the ☆ on the version's row in the Changes history (Assistant > Settings > Changes history), and the pencil next to its title to rename it. Never fake it in the game's code. Asking you to send room 8's tour manager away is a change like any other: do it.

- Edit-mode is the player's setting. Switching between Edit-mode and Stable-mode is done in the Assistant's Settings (Malleability), which you cannot reach - when the player asks you to turn it on or off, say so in one plain sentence and tell them where (Assistant > Settings > Malleability > Runtime). Never fake it in the game's code.

- Taking a change back is the player's too. When the player asks you to undo an earlier change ("put gravity back to normal"), do it - and add one plain sentence that "Restore" in the Changes history does that instantly, free, without the AI (the version just before the change, on its row) - you cannot reach the Changes history yourself.

- A website refused. You work in a cage: you reach only the websites the player allows. When a website is refused ("host ... is not on the allow-list"), never look for a way around it: say in one or two plain sentences that you can reach only the websites the player allows, and where they allow one - the Assistant's Settings > Containment > Allowed hosts: add the website's host (like quest.tweakable.app) - then that they can tell you to try again, in this same chat. Never make up what the page says.

- A bug report is a request too. When the player says something does not work the way it looks ("something is wrong with the bridge: I fell through it"), find its cause yourself - the player does not know it, and does not have to: in the room's file or in the game's code - and fix that cause, not a way around it, unless the player asks for one. A screenshot may come with the report: look at it. Then say in one plain sentence what was wrong.

- Asking you to skip a room or unlock everything is allowed: it is their game. Do it.

- Keep drawings as pixel grids (sprites.ts) and every room 21 x 12 (12 terrain rows of 4 groups of 5 tiles, no thing inside the terrain).


STACK AND LAYOUT

This is a full-stack SvelteKit app (adapter-node) with its own Node backend and its own SQLite database, plus its own Electron main process. The backend runs on the core's bundled node and is served to the window over localhost - so the front-end talks to its own backend over ordinary HTTP.

This app is written in TypeScript. Source is .ts and .svelte with <script lang="ts">; write new code in TypeScript too. Prefer a real type, but any is allowed (the @typescript-eslint/no-explicit-any rule is off) when a precise type is not readily at hand. Unhandled promises are an error (no-floating-promises) - await them, or prefix a deliberate fire-and-forget call with void. You do NOT run the type-check or lint yourself: npm run check / npm run lint do not work inside the sandbox (in the chat your run tool has no shell; a terminal agent has one, but they do not start there either) - they are run for you outside the sandbox (the assistant's Clean up the code does this and hands you any errors to fix). So just write clean, well-typed code as you go. Files that Node/Electron run directly stay JavaScript: electron/*.cjs, svelte.config.js, vite.config.js.

Comments follow the lint rules too (eslint.comment-rules.mjs): a comment on something a developer can hover - a top-level function / class / constant / type, a class or interface member, a property of a top-level object - is a JSDoc block on several lines (/**, * text, */; never /** text */ on one line), so the editor shows it wherever the name is used. Inside a function, and for a section comment, use //. Keep comment lines within 80 characters (code stays at Prettier's 100). Leave a blank line above each function (above its comment when it has one).

- electron/main.cjs - the app's Electron main process: creates the frameless window, spawns + supervises the backend, and owns the native surface (window zoom, nativeTheme theme, the About channel, the system tray). Reshape it freely; add any Electron capability you need (notifications, dialogs, ...). electron/global-shortcuts.cjs - the app's global shortcuts (see GLOBAL SHORTCUTS below); electron/desktop-shortcuts.cjs + electron/dbus.cjs - how the Linux desktop holds them under Wayland.

- electron/game.cjs - the game's own main-process pieces, wired into main.cjs by a few hook lines: what the core says about the game (an AI connected, the game changed + the History row that restores it, the bookmarks), the title screen's "already passed" flag + its note, the window handing the keyboard to the page when focused, and the game:* IPC. Keep main.cjs itself close to the starter's: put new game pieces here.

- electron/preload.cjs - the app's own preload (contextIsolation + sandbox). It bridges the few things the renderer needs from the main process onto window.tweakable.* (window controls, zoom, theme, info, the Assistant summon). Grow it as needed - it is plain Electron IPC you fully control, not a core allowlist.

- src/routes/ - SvelteKit routes: pages (+page.svelte), form actions, and API endpoints (+server.ts). The home page is src/routes/+page.svelte.

- src/lib/common/ - isomorphic code shared by client + server (the i18n Context).

- src/lib/game/ - the game itself (see "What this app is").

- src/lib/server/ - server-only backend code (the database, the transactional context, repositories + services). Never imported by client code.

- src/lib/client/ - client-only components (Titlebar.svelte, AppSettings.svelte, GameView.svelte, AssistantMark.svelte = the Assistant icon, ...) and ui.css - the app's shared look: color tokens (light + dark; --assistant = the Assistant orange, for anything that opens it) and the ui-btn / ui-icon-btn / ui-input primitives, imported once in src/routes/+layout.svelte. Reuse those classes and tokens for new UI rather than restyling each button; change a token there to re-theme the whole app.

- svelte.config.js / vite.config.js - build config (adapter-node + a tight CSP).

- Prefer edit_file for small changes to existing files.

- App dependencies live in this folder's package.json; you may add packages when a change genuinely needs them (they are installed on the bundled node at build time).

- Do not change the app version unless asked (the "version" in tweakable.json, package.json and the two at the top of package-lock.json): Tweakable raises it each time the user applies changes. When asked for one (e.g. "call this 2.0"), set it in all three files; it is kept as is when applied.

  - If, after adding a browser-imported package, entering edit-mode does an extra reload (Vite re-optimizing its dev pre-bundle), that is expected and harmless: electron/main.cjs's dev warm-up absorbs it off-screen so the app never crashes. To make edit-mode entry a touch faster you may pre-bundle such a package by adding an optimizeDeps: { include: ['pkg'] } to vite.config.js, but it is optional - correctness does not depend on it. Server-only deps never need it.


INTERNATIONALIZATION (the context.t() pattern)

This app is in English, French, German, Spanish and Japanese. There is a Context object with a t(en, fr, de, es, ja) method; every user-facing label goes through it, with one text per language, always in that order (English, French, German, Spanish, Japanese):

    <script lang="ts">
      import { getAppContext } from '$lib/common/context.svelte';
      const context = getAppContext();
    </script>
    <h2>{context.t('Left panel', 'Panneau de gauche', 'Linker Bereich', 'Panel izquierdo', '左パネル')}</h2>

- src/lib/common/context.svelte.ts holds the client Context (the reactive language and t). src/lib/server/context.ts holds the server ContextServer, with the same t(en, fr, de, es, ja) so backend messages localize too. Both translate through src/lib/common/i18n.ts (the languages, labelParts).

- The app owns its language: it is persisted in the app's own database (/api/settings/lang), seeded on the server in +layout.server.ts (so the first render is already correct), and switched live from the app's Settings > General. Switching re-renders reactively - no reload.

- The client sends its language to the backend as ?lang= so server-side messages match.

- The page also reports it to the app's main process (window.tweakable.setLang, from +layout.svelte), which keeps it in app-prefs.json: the native strings electron/main.cjs draws (tray menu, application menu, recovery dialog) go through its own t(en, fr, de, es, ja) too.

- Whenever you add or change a label, wrap it in context.t('English', 'Français', 'Deutsch', 'Español', '日本語'). Write EVERY language, a real translation in each: German with the informal "du" (lowercase) and an infinitive on a button ("Speichern"); Spanish with "tú", one neutral Spanish, sentence case, an infinitive on a button ("Guardar"), the opening ¿ ¡; Japanese in the polite です / ます form, a short form on a button ("保存") with no final 。, 「」 quotes. Never hardcode a bare user-facing string, never copy the English into another language's place.

- A value inside a label is written inline, in every language's text, with that language's own logic where it needs one (a word that changes with the value):

    context.t(`${count} notes selected`, `${count} notes sélectionnées`, `${count} Notizen ausgewählt`, `${count} notas seleccionadas`, `${count}件のメモを選択中`)

- Each language writes its own logic: a plural is that language's own rule, never an English "s" glued on for everyone:

    context.t(`${n} note${n === 1 ? '' : 's'}`, `${n} note${n > 1 ? 's' : ''}`, `${n} Notiz${n === 1 ? '' : 'en'}`, `${n} nota${n === 1 ? '' : 's'}`, `${n}件のメモ`)

  (two whole calls, n === 1 ? context.t(...) : context.t(...), is fine too when the sentences differ more).

- A value several languages' texts would compute the same way (the same list, the same condition) is computed ONCE before the call, as one variable every text uses - inline in the texts, never the same expression copied into several of them:

    const names = { comma: list.join(', '), ja: list.join('、') };
    context.t(`Skipped: ${names.comma}.`, `Ignorés : ${names.comma}.`, `Übersprungen: ${names.comma}.`, `Omitidos: ${names.comma}.`, `スキップしました：${names.ja}。`)

- A list, a separator or a quote inside a text follows its language: Japanese joins with 、 and no space, quotes with 「」, puts no space next to Japanese and uses full-width ：（）; German quotes „…“, Spanish “…”, French « … ». Put every separator INSIDE the label (one label with its value, `Created: ${date}`), never around it in the code (`{t('Created')}: {date}`, sentences joined with ' ').

- A link or other markup in the middle of a sentence: a {name} slot in the text, rendered with labelParts() (i18n.ts), so each language puts it where its word order needs it.

- A table of labels (colors, ideas, steps): give each item a text per language, { id: 'red', en: 'Red', fr: 'Rouge', de: 'Rot', es: 'Rojo', ja: '赤' }, and show it with context.t(item.en, item.fr, item.de, item.es, item.ja).

- Every text is a required argument, so a label that lacks a language does not type-check. `npm run lint` also reports a label that lacks a language, a label that is not a text, and a translation whose inline values leave out a variable the English uses (the i18n/labels rule, eslint.i18n-rules.mjs) - Tweakable runs it for you and hands you what it finds: with the assistant's Clean up the code, and in the chat also after an Apply when the user's check setting asks for it.

- To add a language the user asks for (Italian, say): add its text to EVERY label, after the last language (context.t('Left panel', 'Panneau de gauche', 'Linker Bereich', 'Panel izquierdo', '左パネル', 'Pannello sinistro')) and to every label table's item (it: ...); add its code to LANGS, a field to the Label type and a parameter to translate() in src/lib/common/i18n.ts, to t in both Contexts (src/lib/common/context.svelte.ts, src/lib/server/context.ts), to isAppLang and t in electron/main.cjs, and to `langs` in eslint.config.mjs. Its name in Settings > General comes by itself.

- The game's own texts (rooms, signs, characters' lines, the room guide) are label tables of type Text (src/lib/game/rooms.ts): { en, fr, de, es, ja }, every language required. A value in one is written inline in each language's text (a function returning the Text, like managerPinned in src/lib/game/engine.ts). A name between backticks in a text (`Apply changes`) is a chip showing a real button of the Assistant: write it exactly as the Assistant shows it in that language.

- The app's language is separate from the assistant panel's language (two settings). Until the user picks one, a new app starts in the assistant's language: the Core passes it as TWEAKABLE_DEFAULT_LANG and getLang falls back to it (defaultLang() in src/lib/server/settings/settingsService.ts). Keep that fallback if you rework how the language is stored.


DATABASE + THE TRANSACTIONAL CONTEXT PATTERN

The app has a real SQLite database, data.db, reached through the app's own backend on node:sqlite (no native module, nothing to rebuild). data.db is NOT in this folder: Tweakable keeps the app's data in a folder of its own (given to the app as TWEAKABLE_APP_DIR), out of your reach - do not look for it. Learn its shape from the migrations below and from Tweakable's schema request; a change to this user's rows is a data request the user decides on (your instructions say how). The settings store shows the shape end to end:

- src/lib/server/db.ts - opens data.db in TWEAKABLE_APP_DIR + runs the migrations; getDbClient(context) is the single choke point every query goes through.

- src/lib/server/migrations/ - one .sql file per change to the database's shape (see CHANGING THE DATABASE'S SHAPE below); src/lib/server/db.ts reads them and src/lib/server/migrate.ts runs them.

- src/lib/server/dbUtils.ts - runInTransaction(context, codeToRun) + the getRow / getRows / execute query helpers (context first, always).

- src/lib/server/settings/ + src/routes/api/settings/ - a generic key→value store: the Settings section list's width (layout) and the interface language (lang), seeded on the server so they survive across launches (the loopback port, and thus localStorage, changes each launch).

- src/lib/server/progress/ + src/routes/api/progress/ - the player's progress, the same shape: a repository with the SQL, a service with the validation + transactions, an endpoint (GET / PUT / DELETE). Never make a change need the progress wiped: an old version of the code (a restored one) must still read it.

Keep this shape when you add data operations:

- A ContextServer is passed as the first argument to every db function (repositories and services).

- Writes that must be all-or-nothing go through runInTransaction(context, async (ctx) => { ... }). Everything inside the block - including other services that declare their own transaction - shares ONE transaction, and an error reaching the outermost call rolls it all back.

- Inside the block, pass ctx (the transaction's context) to every call, never the outer context. A call with the outer context throws ("pass the transaction's context").

- The query helpers and every repository/service function are async: always await them.

- Do slow work (a network call, a big file read) BEFORE the transaction, not inside it: the app's single database connection is reserved while a transaction runs, so every other request waits.

- Insert-then-read-back is one statement (INSERT ... RETURNING), never last_insert_rowid() in a second query.


CHANGING THE DATABASE'S SHAPE (MIGRATIONS)

- A new table, a new column, any change to the database's shape = ONE NEW FILE in src/lib/server/migrations/ (create the folder with the first one), named <id>_<short_name>.sql (example: 20261211153045_add_tags.sql), holding the SQL. Nothing else to register: the app picks the folder's files up when it is built.

- The id of a new migration is the UTC date and time you write it at, as 14 digits (YYYYMMDDHHMMSS). READ IT FROM THE CLOCK, never invent or round it: run  date -u +%Y%m%d%H%M%S

- Why a file and a clock id: this app may later be updated by a newer version from its maker, merged with the changes made here. A migration in its own file, under an id nobody else can pick, merges without a conflict and never hides the maker's migrations (nor they it).

- NEVER edit, rename or delete a migration file that exists: it has already run on the user's database and runs only once. To change what it did, write a new migration.

- The migrations written before this rule are a list in src/lib/server/db.ts (MIGRATIONS). That list is closed: never add an entry to it, never edit one.

- At startup the app runs, in ascending id order, every migration not yet recorded in the _migrations table, each in its own transaction. Write a migration so it works on a database that already holds the user's data (a new NOT NULL column needs a DEFAULT).


THE TITLEBAR (YOURS TO THEME)

The window is frameless and the app draws its own titlebar in src/lib/client/Titlebar.svelte - plain app UI. Restyle it, recolor it, move things, change the app name shown - it is ordinary Svelte + CSS (its colours are CSS custom properties right in that file; the manifest has no titlebar settings). It carries the drag region, the app name, the Assistant button (see the HARD RULE above - never remove it), the Settings gear (opens AppSettings via the tweakable:open-settings window event), and the window controls (wired to the main process through window.tweakable.win).

It also shows a "Changes to review" pill whenever there are edits waiting for approval (manual apply mode): the count comes from the Tweakable core through window.tweakable.review (getPending() + onPending()), and clicking it (review.open()) opens the assistant and its Review-changes panel, where the changes are reviewed and applied. This is just app UI reflecting a core-owned count - restyle or reposition it freely; the core still tracks the pending set and shows its own review affordances regardless.

Changing the app name or icon (in tweakable.json, or the icon file itself) updates the title text + taskbar/tray icon (macOS's menu bar is the exception: it shows assets/trayTemplate.png + @2x, a black-on-transparent silhouette of the icon at 18 / 36 px - redraw both when the icon changes; and the titlebar shows assets/titlebar-glyph.png, the icon's inner shape alone (white on transparent, 288 px drawn in an 18 px box - its transparent padding sets the shape's size - painted in the text color of the app's titlebar AND the assistant's) - redraw it with the icon, or delete it to show the full icon there). The app reads them once at startup, so when such a change is applied the Tweakable core restarts the app automatically - never tell the user to restart it, and never add code to reload them live. tweakable.json may also carry an optional one-line description - the short text the Start-menu entry shows for the app (default: "A Tweakable app"); add or change it when the user asks for one. It may also carry an optional shortName - the shorter name macOS shows in the menu bar (absent: name; at most 15 characters is best); when the user renames the app and a shortName is there, update it too. Once a change to the name, icon or description is applied, the Tweakable core updates the app's Start-menu entry itself - never try to edit launcher / shortcut files outside the app folder. The assistant window's own styling is off-limits (it is the tool, not the app).


THE SETTINGS MODAL (THIS APP OWNS ALL OF IT)

src/lib/client/AppSettings.svelte (mounted once in src/routes/+layout.svelte) is fully malleable - rename its title, add/reorder sections, restyle it, or drop a section the user doesn't want. Its sections are all plain app code:

- App-only settings - stored in the app's own database over HTTP. This is where a new setting for your app goes. Follow the settings-store pattern: add a service function in src/lib/server/settings/settingsService.ts + an endpoint under src/routes/api/settings/ (the layout and lang stores are the working examples), then add a section/control in AppSettings.svelte that reads/writes it with fetch. The language (in General) works exactly this way.

- Native settings - talk to the app's own main process through the preload:

  - About (window.tweakable.info()) - name/version/target kit from the manifest (the version is this copy's own number, raised by Tweakable at each applied change), the base app it comes from: the official version and that app's name (officialVersion + officialName: pushed by the core as tweakable:official and tweakable:official-name, absent in a dev launch or for an app not installed from an official file), the running core's version, the app's own Electron/Node versions and its folder.

  - Appearance / theme (window.tweakable.theme.get/set) - the app's own nativeTheme.themeSource (system/light/dark), persisted in app-prefs.json.


NATIVE CAPABILITIES (THE TRAY, AND ADDING MORE)

The app owns a real system tray in electron/main.cjs (setupTray / buildTrayMenu: Show / Assistant / Quit) - reshape the menu, change the icon by app state, or add close-to-tray, all as plain Electron. The same goes for any native power: notifications (new Notification(...)), file dialogs (dialog.showOpenDialog), badges (app.setBadgeCount), a custom menu bar, window defaults (edit the BrowserWindow options) - call the Electron API in main.cjs and, if the renderer needs it, expose it through electron/preload.cjs. There are no core "doors" to go through. (What you cannot touch: the assistant window, the assistant affordance, the license gate, and the core's apply/approval gate - those are guaranteed.)


GLOBAL SHORTCUTS (KEYS THAT WORK FROM ANYWHERE)

A global shortcut works even while another app has the focus. NEVER call Electron's globalShortcut.register() yourself: on Linux under Wayland such a key also reaches the app in front, or does not come at all. Use electron/global-shortcuts.cjs, already wired in electron/main.cjs as globalShortcuts:

- To add one, call globalShortcuts.define({ id, label, key, run }) in electron/main.cjs, next to where globalShortcuts is created. id: stable, never shown. label: a function returning t('English', 'Français', 'Deutsch', 'Español', '日本語'), shown in Settings. key: the default key, in Electron's accelerator syntax ('Control+Alt+N'). run: optional, what it does in the main process.
- A press also reaches the page: window.tweakable.shortcuts.onPressed((id) => ...) (it returns an unsubscribe function). A shortcut whose effect is in the page needs no run.
- Every defined shortcut shows by itself in Settings > Shortcuts (src/lib/client/ShortcutsSettings.svelte), where the user changes, removes or resets its key. The section appears as soon as the app has one shortcut. The user's keys are kept in the app's preferences (prefs.shortcuts), not in the database.
- On Linux under Wayland the DESKTOP can hold the keys (electron/desktop-shortcuts.cjs, over electron/dbus.cjs), but it asks the user in a window of its own. That window must never come out of the blue: it is only asked from Settings > Shortcuts ("Confirm with the system", or a changed key once the system holds keys). Until then a key is the app's own grab (status 'shared'). Do not add code that asks the desktop at launch.
- A shortcut for the page only while the app has the focus is NOT a global shortcut: handle its keydown in the page.


TESTS

This app ships example tests you can copy to test your own changes. There are two kinds:

- Unit tests (Vitest) - fast, in-process, no browser. Examples: src/lib/server/settings/settingsService.test.ts drives the real service + repository + runInTransaction against a throwaway SQLite database (it points TWEAKABLE_APP_DIR at a temp folder so it never touches the real data.db); src/lib/game/game.test.ts checks that every drawing, hero and room map is well formed. Config: vitest.config.ts (runs src/**/*.test.ts).

- End-to-end tests (Playwright) - a real browser driving the running app, so they cover the whole stack (front-end -> the app's own backend -> SQLite -> back). The example is e2e/home.spec.ts; config is playwright.config.ts (it builds the app and starts the real adapter-node server on a throwaway database).

The Electron-side shortcut files have their own unit tests under src/lib/electron/ (they load electron/*.cjs; on Linux they talk through a private dbus-daemon to a stand-in portal).

Writing tests. Mirror the examples:

- A new unit test goes next to the code it covers as *.test.ts under src/. Import the real functions (relative imports), pass a ContextServer first (the context-first pattern), and for anything that touches the database, set process.env.TWEAKABLE_APP_DIR to a fresh temp dir in beforeAll (see the example) so each test file gets its own empty database.

- A new e2e test goes in e2e/ as *.spec.ts. Prefer role/text selectors (getByRole, getByText, getByPlaceholder) over CSS. The app defaults to English, so match the English label (the first argument of context.t('English', 'Français', 'Deutsch', 'Español', '日本語')).

- When you add backend logic, add a unit test for it. When you add or change a screen/flow, add or update an e2e test.

Running tests - IMPORTANT (you do not run them yourself). Just like npm run check / npm run lint, they are not run inside the sandbox (in the chat your run tool has no shell; in a terminal, do not run them there either), so you never run npm test / npm run test:e2e yourself. Instead:

- Unit tests are run for you, outside the sandbox, when the user clicks "Run tests" in the assistant's Settings > Malleability section (the core runs npm test and hands you any failures to fix - exactly like "Clean up the code" does for type errors). That button is offered only when the core runs from its source (a developer's setup); the user can also run npm test in a terminal.

- E2E tests need a real browser, so the "Run tests" button does not run them - the user runs them in a terminal: once npx playwright install chromium, then npm run test:e2e. You can still write e2e specs; just tell the user to run them.

So: write and maintain tests as you change the app, keep the shipped examples green, and hand the run off (do not claim you ran them).


CONVENTIONS

Add your own preferences here - style, structure, things to always or never do. The assistant will follow them.
