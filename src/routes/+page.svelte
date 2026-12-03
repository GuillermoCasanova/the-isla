<script>
import { onMount, tick } from "svelte";
import { page } from "$app/stores";
import ArtistasModal from "../components/artistas-modal.svelte";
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

const designers = [
  {
    name: "7 19 13",
    src: "/designers/7-19-13.webp",
    instagramUrl: "https://www.instagram.com/71913_____/",
  },
  {
    name: "NARC Moda",
    src: "/designers/narc-moda.webp",
    instagramUrl: "https://www.instagram.com/narc_moda/",
  },
  {
    name: "Y Boutique",
    src: "/designers/y-boutique.webp",
    instagramUrl: "https://www.instagram.com/yboutiqueshop/",
  },
  {
    name: "Braian Berrocales Silva",
    src: "/designers/braian-berrocales-silva.webp",
    instagramUrl: "https://www.instagram.com/braianberrocalessilva/",
  },
];

/** Set true when the December event restores Artistas / Itinerario */
const SHOW_EVENT_NAV = false;

let artistasModal;
let artistasOpen = false;
let itinerarioModal;
let itinerarioOpen = false;

/** Fades out when the designers block enters the viewport (mobile + desktop). */
let scrollCueOpacity = 1;
let designersSectionEl;
let scrollCueRaf = 0;

/** Designers must peek further in before the cue fades (keeps hero/socials off-screen). */
const SCROLL_CUE_PEEK_FADE_PX = 220;

function updateScrollCueFromDesigners() {
  if (!designersSectionEl) return;

  const rect = designersSectionEl.getBoundingClientRect();
  const vh = window.innerHeight;

  let next = 1;

  if (rect.top >= vh) {
    next = 1;
  } else if (rect.bottom <= 0) {
    next = 0;
  } else {
    const peekPx = vh - rect.top;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    if (reduced) {
      next = peekPx > 32 ? 0 : 1;
    } else {
      next = Math.max(0, Math.min(1, 1 - peekPx / SCROLL_CUE_PEEK_FADE_PX));
    }
  }

  scrollCueOpacity = next;
}

function onWindowScroll() {
  cancelAnimationFrame(scrollCueRaf);
  scrollCueRaf = requestAnimationFrame(updateScrollCueFromDesigners);
}

onMount(() => {
  let io;
  let mounted = true;

  async function setup() {
    await tick();
    if (!mounted) return;
    updateScrollCueFromDesigners();

    if (designersSectionEl && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(() => onWindowScroll(), {
        threshold: [0, 0.01, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.75, 1],
      });
      io.observe(designersSectionEl);
    }
  }

  setup();

  window.addEventListener("scroll", onWindowScroll, { passive: true });
  window.addEventListener("resize", onWindowScroll, { passive: true });

  return () => {
    mounted = false;
    cancelAnimationFrame(scrollCueRaf);
    window.removeEventListener("scroll", onWindowScroll);
    window.removeEventListener("resize", onWindowScroll);
    io?.disconnect();
  };
});

$: scrollCueHidden = scrollCueOpacity < 0.08;

$: canonicalUrl = `${$page.url.origin}${$page.url.pathname}`;
$: ogImageUrl = `${$page.url.origin}/open-graph-image.png`;

async function openArtistas(event) {
  artistasOpen = true;
  await artistasModal?.open(event.currentTarget);
}

function openItinerario(event) {
  const trigger = event?.currentTarget ?? null;
  itinerarioOpen = true;
  queueMicrotask(() => {
    void itinerarioModal?.open(trigger);
  });
}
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

<svelte:window on:scroll={onWindowScroll} />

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

    <nav class="home__hero-nav" aria-label="Navegación del evento">
      <span class="home__section-label home__hero-nav-item">Artistas</span>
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

          {#if !SHOW_EVENT_NAV}
            <img
              class="home__dates"
              src={datesFw26}
              alt=""
              width="93"
              height="38"
              decoding="async"
              aria-hidden="true"
            />
          {/if}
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

        {#if SHOW_EVENT_NAV}
          <div class="home__brand-actions">
            <button
              type="button"
              class="home-nav-trigger home-nav-trigger--label"
              aria-haspopup="dialog"
              aria-expanded={artistasOpen}
              on:click={openArtistas}
            >
              Artistas
            </button>

            <button
              type="button"
              class="home-nav-trigger home-nav-trigger--label"
              aria-haspopup="dialog"
              aria-expanded={itinerarioOpen}
              on:click={openItinerario}
            >
              Itinerario
            </button>
          </div>
        {/if}
      </div>
    </div>

    <a
      class="home__scroll-cue"
      class:home__scroll-cue--hidden={scrollCueHidden}
      href="#diseñadores"
      style="opacity: {scrollCueOpacity}; pointer-events: {scrollCueHidden
        ? 'none'
        : 'auto'};"
      aria-hidden={scrollCueHidden}
      tabindex={scrollCueHidden ? -1 : 0}
    >
      <span class="home__section-label home__scroll-cue-label">Diseñadores</span>
      <span class="home__scroll-cue-chevrons" aria-hidden="true">
        <svg
          class="home__scroll-cue-chevron"
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="12"
          viewBox="0 0 20 12"
          focusable="false"
        >
          <path
            d="M2 2.5 10 9.5 18 2.5"
            stroke="currentColor"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
            fill="none"
          />
        </svg>
        <svg
          class="home__scroll-cue-chevron"
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="12"
          viewBox="0 0 20 12"
          focusable="false"
        >
          <path
            d="M2 2.5 10 9.5 18 2.5"
            stroke="currentColor"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
            fill="none"
          />
        </svg>
      </span>
    </a>
  </section>

  <section
    bind:this={designersSectionEl}
    id="diseñadores"
    class="home__designers"
    aria-label="Diseñadores FW26"
  >
    <ul class="home__designers-grid">
      {#each designers as designer}
        <li class="home__designer-card">
          {#if designer.instagramUrl}
            <a
              class="home__designer-link"
              href={designer.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="{designer.name} en Instagram"
            >
              <figure>
                <img
                  class="home__designer-img"
                  src={designer.src}
                  alt="{designer.name} — La Isla Fashion Show FW26"
                  width="819"
                  height="1024"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption class="home__designer-name">{designer.name}</figcaption>
              </figure>
            </a>
          {:else}
            <figure>
              <img
                class="home__designer-img"
                src={designer.src}
                alt="{designer.name} — La Isla Fashion Show FW26"
                width="819"
                height="1024"
                loading="lazy"
                decoding="async"
              />
              <figcaption class="home__designer-name">{designer.name}</figcaption>
            </figure>
          {/if}
        </li>
      {/each}
    </ul>
  </section>
</div>

<ItinerarioModal bind:this={itinerarioModal} bind:isOpen={itinerarioOpen} />

{#if SHOW_EVENT_NAV}
  <ArtistasModal bind:this={artistasModal} bind:isOpen={artistasOpen} />
{/if}

<style>
.home {
  --home-label-ink: #000000;
  position: relative;
  z-index: 0;
  min-height: 100svh;
  box-sizing: border-box;
  overflow-x: hidden;
  background-color: #ebe6dc;
}

/** One paper layer for the full page (hero + designers share the same tone). */
.home::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-color: #ebe6dc;
  background-image: url("/home-hero-mobile.webp");
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center top;
  transform: translateZ(0);
}

.home__hero {
  position: relative;
  z-index: 1;
  min-height: 100svh;
  box-sizing: border-box;
  padding-bottom: clamp(2.5rem, 11vh, 5.5rem);
  overflow-x: hidden;
  overflow-y: visible;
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
  transition: opacity 0.2s ease, transform 0.2s ease;
}

a.home__social-link:hover,
a.home__social-link:focus-visible {
  opacity: 0.72;
  outline: none;
}

.home__social-icon {
  display: block;
  width: clamp(1.57rem, 5.5vw, 1.96rem);
  height: clamp(1.57rem, 5.5vw, 1.96rem);
  object-fit: contain;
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

.home__scroll-cue {
  position: absolute;
  z-index: 4;
  left: 50%;
  transform: translateX(-50%);
  bottom: calc(
    clamp(3.35rem, 12vh, 5.25rem) + env(safe-area-inset-bottom, 0px)
  );
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  padding: 0.45rem 0.75rem 0.65rem;
  box-sizing: border-box;
  color: var(--home-label-ink, #000000);
  text-decoration: none;
  font-family: var(--font-isla-00260);
  transition:
    opacity 0.45s ease,
    color 0.28s ease;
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

.home__scroll-cue-label {
  display: block;
}

.home__scroll-cue--hidden {
  pointer-events: none;
}

.home__scroll-cue:not(.home__scroll-cue--hidden):hover,
.home__scroll-cue:not(.home__scroll-cue--hidden):focus-visible {
  outline: none;
}

.home__scroll-cue:not(.home__scroll-cue--hidden):hover
  .home__scroll-cue-label,
.home__scroll-cue:not(.home__scroll-cue--hidden):focus-visible
  .home__scroll-cue-label,
.home__scroll-cue:not(.home__scroll-cue--hidden):hover
  .home__scroll-cue-chevrons,
.home__scroll-cue:not(.home__scroll-cue--hidden):focus-visible
  .home__scroll-cue-chevrons {
  opacity: 0.72;
}

.home__scroll-cue-chevrons {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  line-height: 0;
  animation: home-scroll-cue-bob 2.2s ease-in-out infinite;
}

.home__scroll-cue-chevron {
  display: block;
  width: clamp(0.89rem, 2.45vw, 1.1rem);
  height: auto;
}

@keyframes home-scroll-cue-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(0.12rem);
  }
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
  padding-bottom: calc(
    clamp(5.5rem, 18vh, 7.5rem) + env(safe-area-inset-bottom, 0px)
  );
  box-sizing: border-box;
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

.home__hero-nav-item:hover,
.home__hero-nav-item:focus-visible {
  opacity: 0.72;
  outline: none;
}

.home__logo-wrap {
  position: relative;
  display: block;
  width: fit-content;
  max-width: 100%;
  flex-shrink: 0;
}

.home__brand-actions {
  --nav-trigger-size: clamp(0.85rem, 2.5vw, 1rem);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(1.25rem, 4vw, 2rem);
}

.home-nav-trigger {
  position: relative;
  font-family: var(--font-isla-00260);
  font-size: var(--nav-trigger-size);
  line-height: 1;
  color: #4a6eb7;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  transition: color 0.25s ease;
}

.home-nav-trigger--label {
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.home-nav-trigger::after {
  content: "";
  position: absolute;
  left: 0.5rem;
  right: 0.5rem;
  bottom: 0.15em;
  height: 2px;
  background-color: rgba(55, 68, 85, 1);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.22s ease;
}

.home-nav-trigger:hover,
.home-nav-trigger:focus-visible {
  color: rgba(55, 68, 85, 1);
  outline: none;
}

.home-nav-trigger:hover::after,
.home-nav-trigger:focus-visible::after {
  transform: scaleX(1);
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

.home__designers {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  padding-left: clamp(1.5rem, 5vw, 3rem);
  padding-right: clamp(1.5rem, 5vw, 3rem);
  padding-top: clamp(4.25rem, 17vh, 9rem);
  padding-bottom: clamp(2rem, 8vh, 4rem);
}

.home__designers-grid {
  list-style: none;
  margin: 0 auto;
  padding: 0;
  max-width: 88rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1.5rem, 6.5vw, 2.5rem);
}

.home__designer-card {
  margin: 0;
  min-width: 0;
}

.home__designer-card figure {
  margin: 0;
}

.home__designer-img {
  width: 100%;
  height: auto;
  display: block;
  object-fit: contain;
  aspect-ratio: 819 / 1024;
}

.home__designer-name {
  font-family: var(--font-isla-00260);
  font-size: clamp(0.95rem, 3.25vw, 1.2rem);
  line-height: 1.35;
  letter-spacing: 0.08em;
  text-align: center;
  color: var(--home-label-ink, #000000);
  margin: 0.75rem 0 0;
}

@media screen and (max-width: 899px) {
  .home__scroll-cue {
    bottom: calc(
      clamp(4.35rem, 15vh, 6rem) + env(safe-area-inset-bottom, 0px)
    );
  }

  .home__designers {
    padding-top: clamp(1.85rem, 6.5vh, 3.5rem);
  }

  .home__designers-grid {
    column-gap: clamp(2.65rem, 13vw, 3.75rem);
    row-gap: clamp(2.5rem, 11vw, 3.5rem);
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

.home__designer-link {
  display: block;
  color: inherit;
  text-decoration: none;
}

a.home__designer-link:hover,
a.home__designer-link:focus-visible {
  outline: none;
}

a.home__designer-link:hover .home__designer-name,
a.home__designer-link:focus-visible .home__designer-name {
  opacity: 0.72;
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

  .home__designers {
    padding-left: clamp(1.65rem, 4.25vw, 2.85rem);
    padding-right: clamp(1.65rem, 4.25vw, 2.85rem);
    padding-top: clamp(4.75rem, 15vh, 8.5rem);
  }

  .home__hero {
    padding-bottom: clamp(3rem, 10vh, 5rem);
  }

  .home__scroll-cue {
    bottom: calc(clamp(3.75rem, 10vh, 5.5rem) + env(safe-area-inset-bottom, 0px));
  }

  .home__section-label {
    font-size: clamp(0.97rem, 1.7vw, 1.09rem);
  }

  .home__hero-nav {
    top: calc(clamp(1.35rem, 3.5vh, 2.1rem) + env(safe-area-inset-top, 0px));
    gap: clamp(2.35rem, 5.5vw, 4rem);
  }

  .home__designers-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(1.5rem, 2.35vw, 2.65rem);
    max-width: 101.2rem;
  }

  .home__designer-name {
    font-size: clamp(1.05rem, 1.15vw, 1.32rem);
  }

}

@media (prefers-reduced-motion: reduce) {
  .home__scroll-cue-chevrons {
    animation: none;
  }

  .home__background--video {
    display: none;
  }

  .home-nav-trigger::after {
    transition: none;
  }

  .home-nav-trigger:hover::after,
  .home-nav-trigger:focus-visible::after {
    transform: scaleX(1);
  }
}
</style>
