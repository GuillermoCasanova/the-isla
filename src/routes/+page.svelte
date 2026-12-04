<script>
import { onMount, tick } from "svelte";
import { page } from "$app/stores";
import ArtistasModal from "../components/artistas-modal.svelte";
import DisenadoresModal from "../components/disenadores-modal.svelte";
import ItinerarioModal from "../components/itinerario-modal.svelte";

import homepageLogo from "$lib/assets/homepage-logo.webp";
import datesFw26 from "$lib/assets/dates-fw26.webp";
import socialInstagram from "$lib/assets/instagram-la-isla.png";
import socialYoutube from "$lib/assets/youtube-la-isla.png";

/** Switch to `"video"` to restore the looping hero clip. */
const HERO_BACKGROUND_TYPE = "image";

const heroBackgroundWebp = "/home-hero.webp";
const heroBackgroundWebpMobile = "/home-hero-mobile.webp";
const heroBackgroundFallback = "/home-hero.webp";
/** Local hero loop (from Clips/IMG_4755.MOV, transcoded to H.264 for browsers). */
const backgroundVideoSrc = "/home-hero.mp4";

const description =
  "La Isla Fashion Show FW26 en La Parguera Plaza Hotel, del 4 al 6 de diciembre. Moda local e internacional, música en vivo, galería, arte y pop-ups. Cultura y creatividad caribeña en un solo lugar";
const ogTitle = "La Isla Fashion Show FW26";

/** La Isla — hero social (opens in new tab when set). */
const SOCIAL_INSTAGRAM_URL = "https://www.instagram.com/laislafs/";
/** FW fashion show recap / channel video. */
const SOCIAL_YOUTUBE_URL = "https://youtu.be/pYOXQddqEb8";

/** Replace PNGs in src/lib/assets/ (bundled); copies also in static/icons/ for downloads. */
const SOCIAL_ICON_INSTAGRAM = socialInstagram;
const SOCIAL_ICON_YOUTUBE = socialYoutube;

let artistasModal;
let artistasOpen = false;
let disenadoresModal;
let disenadoresOpen = false;
let itinerarioModal;
let itinerarioOpen = false;

$: canonicalUrl = `${$page.url.origin}${$page.url.pathname}`;
$: ogImageUrl = `${$page.url.origin}/open-graph-image.png`;

async function openArtistas(event) {
  const trigger = event?.currentTarget ?? null;
  artistasOpen = true;
  await tick();
  await artistasModal?.open(trigger);
}

async function openItinerario(event) {
  const trigger = event?.currentTarget ?? null;
  itinerarioOpen = true;
  await tick();
  await itinerarioModal?.open(trigger);
}

async function openDisenadores(event) {
  const trigger = event?.currentTarget ?? null;
  disenadoresOpen = true;
  await tick();
  await disenadoresModal?.open(trigger);
}

onMount(() => {
  document.documentElement.classList.add("is-home-locked");

  return () => {
    document.documentElement.classList.remove("is-home-locked");
  };
});
</script>

<svelte:head>
  <title>{ogTitle}</title>
  <meta name="description" content={description} />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={ogTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={ogImageUrl} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={ogTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={ogImageUrl} />
</svelte:head>

<div class="home">
  <section class="home__hero" aria-label="Introducción">
    {#if HERO_BACKGROUND_TYPE === "video"}
      <video
        class="home__background home__background--video"
        src={backgroundVideoSrc}
        autoplay
        muted
        loop
        playsinline
        aria-hidden="true"
      ></video>
    {/if}

    <div class="home__content">
      <div class="home__brand">
        <div class="home__logo-wrap">
          <img
            class="home__logo"
            src={homepageLogo}
            alt="La Isla Fashion Show"
            width="610"
            height="466"
            decoding="async"
            fetchpriority="high"
          />

          <img
            class="home__dates"
            src={datesFw26}
            alt=""
            width="93"
            height="38"
            decoding="async"
            aria-hidden="true"
          />
        </div>

        <nav class="home__socials" aria-label="Redes sociales">
          {#if SOCIAL_INSTAGRAM_URL}
            <a
              class="home__social-link"
              href={SOCIAL_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="La Isla en Instagram"
            >
              <img
                class="home__social-icon"
                src={SOCIAL_ICON_INSTAGRAM}
                alt=""
                width="128"
                height="128"
                decoding="async"
              />
            </a>
          {:else}
            <span class="home__social-link" aria-label="Instagram">
              <img
                class="home__social-icon"
                src={SOCIAL_ICON_INSTAGRAM}
                alt=""
                width="128"
                height="128"
                decoding="async"
              />
            </span>
          {/if}

          {#if SOCIAL_YOUTUBE_URL}
            <a
              class="home__social-link"
              href={SOCIAL_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="La Isla en YouTube"
            >
              <img
                class="home__social-icon home__social-icon--youtube"
                src={SOCIAL_ICON_YOUTUBE}
                alt=""
                width="128"
                height="128"
                decoding="async"
              />
            </a>
          {:else}
            <span class="home__social-link" aria-label="YouTube">
              <img
                class="home__social-icon home__social-icon--youtube"
                src={SOCIAL_ICON_YOUTUBE}
                alt=""
                width="128"
                height="128"
                decoding="async"
              />
            </span>
          {/if}
        </nav>

      </div>
    </div>

    <nav class="home__hero-nav" aria-label="Navegación del evento">
      <button
        type="button"
        class="home__section-label home__hero-nav-item home__hero-nav-item--btn"
        aria-haspopup="dialog"
        aria-expanded={artistasOpen}
        on:click={openArtistas}
      >
        Artistas
      </button>
      <button
        type="button"
        class="home__section-label home__hero-nav-item home__hero-nav-item--btn"
        aria-haspopup="dialog"
        aria-expanded={disenadoresOpen}
        on:click={openDisenadores}
      >
        Diseñadores
      </button>
      <button
        type="button"
        class="home__section-label home__hero-nav-item home__hero-nav-item--btn"
        aria-haspopup="dialog"
        aria-expanded={itinerarioOpen}
        on:click={openItinerario}
      >
        Itinerario
      </button>
    </nav>
  </section>
</div>

<ItinerarioModal bind:this={itinerarioModal} bind:isOpen={itinerarioOpen} />
<ArtistasModal bind:this={artistasModal} bind:isOpen={artistasOpen} />
<DisenadoresModal bind:this={disenadoresModal} bind:isOpen={disenadoresOpen} />

<style>
:global(html.is-home-locked),
:global(html.is-home-locked body) {
  overflow: hidden;
  width: 100%;
  height: 100%;
  overscroll-behavior: none;
  position: fixed;
}

.home {
  --home-label-ink: #000000;
  position: fixed;
  inset: 0;
  z-index: 0;
  width: 100%;
  min-height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  background-color: #ebe6dc;
  touch-action: manipulation;
}

/** Full-viewport hero background (fixed size — avoids iOS URL-bar zoom on scroll). */
.home::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100lvh;
  max-height: 100lvh;
  z-index: 0;
  pointer-events: none;
  background-color: #ebe6dc;
  background-image: url("/home-hero-mobile.webp");
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center top;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.home__hero {
  position: relative;
  z-index: 1;
  min-height: 100svh;
  min-height: 100dvh;
  box-sizing: border-box;
  overflow: hidden;
}

.home__socials {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(1.52rem, 7.8vw, 2.17rem);
  margin: 0;
}

.home__social-link {
  display: flex;
  align-items: center;
  justify-content: center;
}

.home__social-icon {
  display: block;
  width: clamp(1.57rem, 5.5vw, 1.96rem);
  height: clamp(1.57rem, 5.5vw, 1.96rem);
  object-fit: contain;
  transition: filter 0.22s ease;
}

a.home__social-link:hover .home__social-icon,
a.home__social-link:focus-visible .home__social-icon {
  filter: brightness(0) invert(1);
}

a.home__social-link:hover,
a.home__social-link:focus-visible {
  outline: none;
}

.home__social-icon--youtube {
  width: clamp(1.84rem, 6.4vw, 2.31rem);
  height: clamp(1.84rem, 6.4vw, 2.31rem);
}

.home__background-picture {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  pointer-events: none;
  background-color: #ebe6dc;
}

.home__background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  pointer-events: none;
  background: transparent;
}

.home__background--video {
  object-position: center top;
  opacity: 0.4;
  filter: grayscale(0.5) brightness(0.95) contrast(1.05);
}

.home__background--image {
  opacity: 1;
}

.home__section-label {
  font-family: var(--font-isla-00260);
  font-size: clamp(0.94rem, 3.65vw, 1.13rem);
  line-height: 1.2;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--home-label-ink, #000000);
  transition:
    color 0.28s ease,
    opacity 0.28s ease;
}

.home__content {
  position: relative;
  z-index: 2;
  min-height: 100svh;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(1.5rem, 5vw, 3rem);
  padding-top: calc(
    clamp(4.75rem, 16vh, 7.25rem) + env(safe-area-inset-top, 0px)
  );
  padding-bottom: calc(
    clamp(2rem, 6vh, 3rem) + env(safe-area-inset-bottom, 0px)
  );
  box-sizing: border-box;
  /* Let hero nav (above in z-index + later in DOM) receive taps in the top band */
  pointer-events: none;
}

.home__content * {
  pointer-events: auto;
}

.home__brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(1.35rem, 4vh, 2.25rem);
}

.home__hero-nav {
  position: absolute;
  z-index: 50;
  pointer-events: auto;
  top: calc(clamp(1.15rem, 4.25vh, 1.85rem) + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(2rem, 8.5vw, 3.5rem);
  margin: 0;
  padding: 0;
  width: max-content;
  max-width: calc(100% - 2rem);
}

.home__hero-nav-item {
  cursor: default;
  white-space: nowrap;
}

.home__hero-nav-item--btn {
  cursor: pointer;
  border: none;
  margin: 0;
  padding: 0.35rem 0.5rem;
  touch-action: manipulation;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  background: transparent;
  font-family: var(--font-isla-00260);
  font-size: clamp(0.94rem, 3.65vw, 1.13rem);
  line-height: 1.2;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--home-label-ink, #000000);
  text-align: center;
  appearance: none;
  -webkit-appearance: none;
}

.home__hero-nav-item:focus-visible {
  color: #ffffff;
  opacity: 1;
  outline: none;
}

@media (hover: hover) and (pointer: fine) {
  .home__hero-nav-item:hover {
    color: #ffffff;
    opacity: 1;
  }
}

.home__logo-wrap {
  position: relative;
  display: block;
  width: fit-content;
  max-width: 100%;
  flex-shrink: 0;
}

.home__logo {
  width: min(66vw, 21rem);
  max-width: 100%;
  height: auto;
  max-height: min(37.5vh, 16.5rem);
  display: block;
  flex-shrink: 0;
  object-fit: contain;
  filter: drop-shadow(0 2px 24px rgba(0, 0, 0, 0.3));
}

.home__dates {
  position: absolute;
  left: 78%;
  top: -7%;
  width: min(18vw, 5.75rem, 30%);
  height: auto;
  margin: 0;
  object-fit: contain;
  transform: translate(-7%, -63%) rotate(2deg);
  transform-origin: 20% 100%;
  filter: drop-shadow(0 2px 16px rgba(0, 0, 0, 0.2));
  pointer-events: none;
}

@media screen and (max-width: 899px) {
  .home__hero-nav {
    gap: clamp(1.35rem, 6.5vw, 2.25rem);
  }
}

@media screen and (min-width: 768px) {
  .home::before {
    background-image: url("/home-hero.webp");
  }

  .home__logo {
    width: min(54vw, 25.5rem);
    max-height: min(41.25vh, 19.5rem);
  }
}

@media screen and (min-width: 900px) {
  .home__social-icon {
    width: clamp(1.37rem, 2.55vw, 1.68rem);
    height: clamp(1.37rem, 2.55vw, 1.68rem);
  }

  .home__social-icon--youtube {
    width: clamp(1.57rem, 2.86vw, 1.92rem);
    height: clamp(1.57rem, 2.86vw, 1.92rem);
  }

  .home__socials {
    gap: clamp(1.3rem, 3.5vw, 1.87rem);
  }

  .home__section-label {
    font-size: clamp(0.97rem, 1.7vw, 1.09rem);
  }

  .home__hero-nav {
    top: calc(clamp(1.35rem, 3.5vh, 2.1rem) + env(safe-area-inset-top, 0px));
    gap: clamp(2.35rem, 5.5vw, 4rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .home__background--video {
    display: none;
  }
}
</style>
