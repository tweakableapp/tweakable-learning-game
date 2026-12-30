<script lang="ts">
  //============================================================================
  // PosterArt.svelte - the artwork of The Spaggs' concert poster (room 5): a
  // sunburst, the band's name, the guitar girl and the bassist. It fills its
  // box (a size container: every size in it is in cqmin). Shown in the poster's
  // own window (src/routes/poster), or over the game when there is no real
  // window (GiantBanner.svelte).
  //============================================================================

  import type { Snippet } from 'svelte';
  import { getAppContext } from '$lib/common/context.svelte';
  import { BASSIST, HERO_ID, HEROES, heroFrames } from '$lib/game/sprites';
  import PixelSprite from './PixelSprite.svelte';

  interface Props {
    /**
     * Drawn over the poster's corner (its close button, over the game).
     */
    children?: Snippet;
    /**
     * Rounded, framed corners (over the game); none in its own window.
     */
    framed?: boolean;
  }
  const { children, framed = false }: Props = $props();

  const context = getAppContext();

  const hero = HEROES.find((h) => h.id === HERO_ID) ?? HEROES[0];
  const strumming = heroFrames(hero).strumUp;
</script>

<div class="poster" class:framed>
  {@render children?.()}
  <p class="kicker">
    {context.t(
      'Live tonight in the burrow!',
      'En concert ce soir dans le terrier !',
      'Heute Abend live im Bau!',
      '¡Esta noche, en vivo en la madriguera!',
      '今夜、巣穴でライブ！',
    )}
  </p>
  <div class="stage">
    <PixelSprite
      grid={strumming}
      width="24cqmin"
      label={context.t(
        'The guitar girl',
        'La fille à la guitare',
        'Die Gitarristin',
        'La chica de la guitarra',
        'ギターの女の子',
      )}
    />
    <h2 class="band">The Spaggs</h2>
    <PixelSprite
      grid={BASSIST}
      width="24cqmin"
      flip
      label={context.t('The bassist', 'La bassiste', 'Der Bassist', 'El bajista', 'ベーシスト')}
    />
  </div>
  <p class="album">Philosophy of the Worm</p>
  <p class="tickets">
    {context.t(
      'Tickets: ask a worm.',
      'Billets : demandez à un ver.',
      'Tickets: Frag einen Wurm.',
      'Entradas: pregúntale a un gusano.',
      'チケット：ミミズに聞いてください。',
    )}
  </p>
</div>

<style>
  .poster {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    container-type: size;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.6cqmin;
    padding: 4cqmin;
    text-align: center;
    color: #fff7ec;
    /* A sunburst behind the band, like an old concert poster. */
    background:
      radial-gradient(circle at 50% 45%, rgba(43, 34, 51, 0) 0 20%, rgba(43, 34, 51, 0.55) 75%),
      repeating-conic-gradient(from 0deg at 50% 45%, #6b3fa0 0deg 9deg, #55308a 9deg 18deg);
    box-shadow: inset 0 0 0 6px #ffd23f;
  }
  .poster.framed {
    border: 6px solid #2b2233;
    border-radius: 18px;
    box-shadow:
      inset 0 0 0 6px #ffd23f,
      0 10px 0 rgba(0, 0, 0, 0.35);
  }
  .kicker {
    margin: 0;
    padding: 0.4em 1.1em;
    font-size: 4.2cqmin;
    font-weight: 900;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #2b2233;
    background: #ffd23f;
    border: 3px solid #2b2233;
    border-radius: 999px;
    transform: rotate(-3deg);
  }
  .stage {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 3cqmin;
  }
  .band {
    margin: 0;
    font-size: 13cqmin;
    font-weight: 900;
    line-height: 0.95;
    text-transform: uppercase;
    color: #ffd23f;
    -webkit-text-stroke: 0.6cqmin #2b2233;
    paint-order: stroke fill;
    text-shadow: 0 1.2cqmin 0 #2b2233;
    align-self: center;
  }
  .album {
    margin: 0;
    font-size: 6.4cqmin;
    font-weight: 900;
    font-style: italic;
    -webkit-text-stroke: 0.35cqmin #2b2233;
    paint-order: stroke fill;
  }
  .tickets {
    margin: 0;
    font-size: 5cqmin;
    font-weight: 800;
  }
</style>
