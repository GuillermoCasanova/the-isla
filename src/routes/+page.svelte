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

const SCROLL_CUE_PEEK_FADE_PX = 140;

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

$: if (designersSectionEl) {
  updateScrollCueFromDesigners();
}

$: canonicalUrl = `${$page.url.origin}${$page.url.pathname}`;
$: ogImageUrl = `${$page.url.origin}/open-graph-image.png`;

async function openArtistas(event) {
  artistasOpen = true;
  await artistasModal?.open(event.currentTarget);
}

async function openItinerario(event) {
  itinerarioOpen = true;
  await itinerarioModal?.open(event.currentTarget);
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
      <span class="home__scroll-cue-label">Diseñadores</span>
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

{#if SHOW_EVENT_NAV}
  <ArtistasModal bind:this={artistasModal} bind:isOpen={artistasOpen} />

  <ItinerarioModal
    bind:this={itinerarioModal}
    bind:isOpen={itinerarioOpen}
  />
{/if}

<style>
.home {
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
  overflow-x: hidden;
  overflow-y: visible;
}

.home__socials {
  position: absolute;
  z-index: 3;
  top: clamp(1rem, 3vh, 1.5rem);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(1.75rem, 9vw, 2.5rem);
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
  width: clamp(2rem, 7vw, 2.5rem);
  height: clamp(2rem, 7vw, 2.5rem);
  object-fit: contain;
}

.home__social-icon--youtube {
  width: clamp(2.35rem, 8.2vw, 2.95rem);
  height: clamp(2.35rem, 8.2vw, 2.95rem);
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
  bottom: clamp(2.25rem, 8vh, 3.75rem);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem;
  color: var(--isla-brand-ink, #374455);
  text-decoration: none;
  font-family: var(--font-isla-00260);
  transition: opacity 0.45s ease;
}

.home__scroll-cue-label {
  font-size: clamp(1.15rem, 4.5vw, 1.4rem);
  line-height: 1.2;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.home__scroll-cue--hidden {
  pointer-events: none;
}

.home__scroll-cue:not(.home__scroll-cue--hidden):hover,
.home__scroll-cue:not(.home__scroll-cue--hidden):focus-visible {
  filter: opacity(0.72);
  outline: none;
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
  width: clamp(1.1rem, 3vw, 1.35rem);
  height: auto;
}

@keyframes home-scroll-cue-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(0.2rem);
  }
}

.home__content {
  position: relative;
  z-index: 2;
  min-height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(1.5rem, 5vw, 3rem);
  box-sizing: border-box;
}

.home__brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(1.75rem, 5vh, 2.75rem);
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
  padding: clamp(1.5rem, 5vw, 3rem);
  box-sizing: border-box;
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
  color: var(--isla-brand-ink, rgba(55, 68, 85, 1));
  margin: 0.75rem 0 0;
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
  .home__socials {
    left: clamp(1rem, 3vw, 1.75rem);
    transform: none;
    justify-content: flex-start;
    gap: clamp(1rem, 4vw, 1.5rem);
  }

  .home__social-icon {
    width: clamp(1.75rem, 3.25vw, 2.15rem);
    height: clamp(1.75rem, 3.25vw, 2.15rem);
  }

  .home__social-icon--youtube {
    width: clamp(2rem, 3.65vw, 2.45rem);
    height: clamp(2rem, 3.65vw, 2.45rem);
  }

  .home__designers {
    padding-left: clamp(2rem, 5vw, 3.5rem);
    padding-right: clamp(2rem, 5vw, 3.5rem);
  }

  .home__designers-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(1.75rem, 2.75vw, 3rem);
    max-width: 92rem;
  }

  .home__scroll-cue-label {
    font-size: clamp(1.2rem, 2.1vw, 1.5rem);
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
