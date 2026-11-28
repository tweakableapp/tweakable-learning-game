<script lang="ts">
  //============================================================================
  // The home page: the game, filling the window under the titlebar.
  //============================================================================

  import GameView from '$lib/client/GameView.svelte';
  import type { PageProps } from './$types';

  const { data }: PageProps = $props();
</script>

<svelte:head>
  <title>Tweak Quest</title>
</svelte:head>

<GameView initialProgress={data.progress} />
