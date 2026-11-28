//==============================================================================
// page-session.ts - what the game page must remember for its whole life, even
// when the game's view is rebuilt in place. In Edit-mode a change lands by hot
// reload: the page stays, but GameView.svelte (and the engine) can be
// re-created, their state starting over - while this module is not run again
// (nothing it imports changes).
//==============================================================================

export const pageSession = {
  /**
   * The room where the Assistant worked on a change during this page's life,
   * not applied yet (null = none).
   */
  changeIn: null as string | null,
  /**
   * The save of an apply in progress (one view saves it; another one rebuilt
   * meanwhile waits for it).
   */
  applySaved: null as Promise<void> | null,
  /**
   * How many times the game's view was mounted in this page (more than once =
   * rebuilt in place).
   */
  mounts: 0,
  /**
   * The last progress this page read or saved (undefined = none yet): a rebuilt
   * view's fallback.
   */
  progress: undefined as unknown,
};
