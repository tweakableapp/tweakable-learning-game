<script lang="ts">
  //============================================================================
  // RichText.svelte - one of the game's texts (a room's `learn`, a step, a
  // speech bubble, a card...) with its two marks:
  // - `Apply` (between backticks): a name the player SEES on screen - a button,
  //   a setting, a panel of the Assistant - shown as a small chip, like a mini
  //   button, so they know to look for it;
  // - **Containment** (between two stars): a word in bold.
  // Every game text goes through it, so the marks look the same everywhere.
  // Never put a mark in a request the player sends ("Ask for me"): its text
  // goes word for word in the Assistant's message box.
  //============================================================================

  interface Props {
    /**
     * The text, already in the player's language.
     */
    text: string;
  }
  const { text }: Props = $props();

  /**
   * The text in parts: plain words, bold ones, screen names.
   */
  const parts = $derived(
    text
      .split(/(\*\*[^*]+\*\*|`[^`]+`)/)
      .filter((part) => part !== '')
      .map((part) =>
        part.startsWith('**') && part.endsWith('**') && part.length > 4
          ? { kind: 'bold', text: part.slice(2, -2) }
          : part.startsWith('`') && part.endsWith('`') && part.length > 2
            ? { kind: 'ui', text: part.slice(1, -1) }
            : { kind: 'plain', text: part },
      ),
  );
</script>

{#each parts as part, i (i)}{#if part.kind === 'bold'}<strong>{part.text}</strong
    >{:else if part.kind === 'ui'}<span class="ui-name">{part.text}</span
    >{:else}{part.text}{/if}{/each}

<style>
  /*
   * A name seen on screen: a small chip in the game's font, a light fill and a
   * thin border - a mini button. It keeps the text's color (grey in a step
   * done) and stays on one line.
   */
  .ui-name {
    display: inline-block;
    padding: 0 6px;
    font-weight: 700;
    line-height: 1.3;
    white-space: nowrap;
    background: #fff;
    border: 1px solid #b9a6a0;
    border-radius: 6px;
    box-shadow: 0 1px 0 rgba(43, 34, 51, 0.25);
  }
</style>
