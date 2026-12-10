<script>
import { browser } from "$app/environment";
import { page } from "$app/stores";
import {
  GALERIA_HERO,
  GALERIA_PHOTOGRAPHER,
  GALERIA_SHOW_DATE,
  GALERIA_SECTIONS,
} from "$lib/galeria-fw26-data.js";
import { instagramAnchorProps } from "$lib/openInstagram.js";
import { trapFocus, removeTrapFocus } from "$lib/trapFocus";
import { onDestroy, onMount, tick } from "svelte";
import Swiper from "swiper";
import "swiper/css";

const description =
  "Galería La Isla Fashion Show FW26 — looks de 7 19 13, NARC Moda, Y Boutique y Braian Berrocales Silva.";
const ogTitle = "La Isla FW26 — Galería";

const GRID_DESKTOP_MQ = "(min-width: 768px)";
const HERO_VIDEO_START = 4;
let heroVideoReady = false;

let viewerOpen = false;
/** @type {2 | 4} */
let gridCols = 2;
$: canonicalUrl = `${$page.url.origin}${$page.url.pathname}`;
$: ogImageUrl = `${$page.url.origin}/open-graph-image.png`;

const VIEWER_SLIDES = GALERIA_SECTIONS.flatMap((section, sectionIndex) => {
  /** @type {Array<
   *   | { type: 'break'; key: string; sectionIndex: number; name: string }
   *   | { type: 'photo'; key: string; sectionIndex: number; photoIndex: number; src: string; alt: string }
   * >} */
  const slides = [];
  if (sectionIndex > 0) {
    slides.push({
      type: "break",
      key: `${section.id}-break`,
      sectionIndex,
      name: section.name,
    });
  }
  section.photos.forEach((photo, photoIndex) => {
    slides.push({
      type: "photo",
      key: `${section.id}-${photoIndex}`,
      sectionIndex,
      photoIndex,
      src: photo.src,
      alt: photo.alt,
    });
  });
  return slides;
});

const VIEWER_PHOTO_COUNT = VIEWER_SLIDES.filter((s) => s.type === "photo").length;

let viewerFlatIndex = 0;
$: viewerSlide = VIEWER_SLIDES[viewerFlatIndex];
$: canGoPrev = viewerFlatIndex > 0;
$: canGoNext = viewerFlatIndex < VIEWER_SLIDES.length - 1;

/**
 * Hide until currentTime is at startSec, then play. Restart there (not 0).
 * @param {HTMLVideoElement} node
 * @param {number} startSec
 */
function heroLoopFrom(node, startSec) {
  const EPS = 0.05;
  let ready = false;

  function atStart() {
    return node.currentTime >= startSec - EPS;
  }

  function revealAndPlay() {
    if (!atStart()) return;
    if (!ready) {
      ready = true;
      heroVideoReady = true;
    }
    if (node.paused) node.play().catch(() => {});
  }

  function onLoaded() {
    node.pause();
    if (!atStart()) node.currentTime = startSec;
    else revealAndPlay();
  }

  function onSeeked() {
    if (!atStart()) {
      node.currentTime = startSec;
      return;
    }
    revealAndPlay();
  }

  function onEnded() {
    node.currentTime = startSec;
  }

  node.addEventListener("loadedmetadata", onLoaded);
  node.addEventListener("seeked", onSeeked);
  node.addEventListener("ended", onEnded);
  if (node.readyState >= 1) onLoaded();

  return {
    destroy() {
      node.removeEventListener("loadedmetadata", onLoaded);
      node.removeEventListener("seeked", onSeeked);
      node.removeEventListener("ended", onEnded);
    },
  };
}

/** @param {number} photoCount */
function gridFillersForSection(photoCount) {
  const cols = gridCols;
  return (cols - (photoCount % cols)) % cols;
}

/** @param {MediaQueryList | undefined} mq */
function syncGridLayout(mq) {
  if (!browser) return;
  const desktop = mq?.matches ?? window.matchMedia(GRID_DESKTOP_MQ).matches;
  gridCols = desktop ? 4 : 2;
}

onMount(() => {
  document.documentElement.classList.add("is-galeria-fw26");

  reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const gridMq = window.matchMedia(GRID_DESKTOP_MQ);
  syncGridLayout(gridMq);
  gridMq.addEventListener("change", syncGridLayout);

  return () => {
    gridMq.removeEventListener("change", syncGridLayout);
    document.documentElement.classList.remove("is-galeria-fw26");
  };
});

/** @type {boolean | null} */
let reduceMotion = null;
/** @type {Record<string, boolean>} */
let revealed = {};
/** @type {Swiper | null} */
let swiper = null;
/** @type {HTMLElement | undefined} */
let swiperEl;
/** @type {HTMLElement | undefined} */
let viewerEl;
/** @type {HTMLElement | undefined} */
let viewerCloseEl;
/** @type {HTMLElement | null} */
let viewerTriggerEl = null;

/** @param {string} key */
function markRevealed(key) {
  if (revealed[key]) return;
  revealed = { ...revealed, [key]: true };
}

/**
 * Blur placeholder stays until the tile is on screen and the sharp img decoded.
 * @param {HTMLElement} node
 * @param {string} key
 */
function blurReveal(node, key) {
  /** @type {IntersectionObserver | undefined} */
  let io;
  let inView = false;
  const sharp = node.querySelector(".galeria-grid__img");

  function tryReveal() {
    if (reduceMotion) {
      markRevealed(key);
      return;
    }
    if (!inView) return;
    if (
      sharp instanceof HTMLImageElement &&
      !(sharp.complete && sharp.naturalWidth > 0)
    ) {
      return;
    }
    markRevealed(key);
  }

  function onLoad() {
    tryReveal();
  }

  if (sharp instanceof HTMLImageElement) {
    sharp.addEventListener("load", onLoad);
    sharp.addEventListener("error", onLoad);
  }

  if (typeof IntersectionObserver === "undefined") {
    inView = true;
    tryReveal();
  } else {
    io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        inView = true;
        if (io) io.disconnect();
        tryReveal();
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.18 },
    );
    io.observe(node);
  }

  return {
    destroy() {
      if (sharp instanceof HTMLImageElement) {
        sharp.removeEventListener("load", onLoad);
        sharp.removeEventListener("error", onLoad);
      }
      if (io) io.disconnect();
    },
  };
}

/** @param {number} sectionIndex @param {number} photoIndex */
function flatIndexFor(sectionIndex, photoIndex) {
  return VIEWER_SLIDES.findIndex(
    (slide) =>
      slide.type === "photo" &&
      slide.sectionIndex === sectionIndex &&
      slide.photoIndex === photoIndex,
  );
}

/** @param {number} index */
function syncViewerFromFlat(index) {
  if (!VIEWER_SLIDES[index]) return;
  viewerFlatIndex = index;
}

function destroySwiper() {
  if (!swiper) return;
  swiper.destroy(true, true);
  swiper = null;
}

function initSwiper(startIndex) {
  if (!browser || !swiperEl) return;
  destroySwiper();
  const Ctor = /** @type {any} */ (Swiper).default || Swiper;
  try {
  swiper = new Ctor(swiperEl, {
    slidesPerView: 1,
    spaceBetween: 0,
    speed: reduceMotion ? 0 : 720,
    initialSlide: startIndex,
    grabCursor: true,
    resistanceRatio: 0.62,
    threshold: 8,
    followFinger: true,
    longSwipesRatio: 0.18,
    longSwipesMs: 280,
    shortSwipes: true,
    watchOverflow: true,
    observer: true,
    observeParents: true,
    on: {
      slideChange(sw) {
        syncViewerFromFlat(sw.activeIndex);
      },
    },
  });
  } catch (err) {
    console.error("galeria viewer swiper failed", err);
  }
}

/** @param {number} sectionIndex @param {number} photoIndex */
async function openViewer(sectionIndex, photoIndex) {
  const index = flatIndexFor(sectionIndex, photoIndex);
  syncViewerFromFlat(index < 0 ? 0 : index);
  viewerOpen = true;
  if (browser) {
    viewerTriggerEl =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    await tick();
    if (!swiperEl) await tick();
    initSwiper(viewerFlatIndex);
    if (viewerEl && viewerCloseEl) {
      try {
        trapFocus(viewerEl, viewerCloseEl);
      } catch {
        viewerCloseEl.focus();
      }
    }
  }
}

function closeViewer() {
  destroySwiper();
  viewerOpen = false;
  if (browser) {
    document.body.style.overflow = "";
    removeTrapFocus(viewerTriggerEl);
    viewerTriggerEl = null;
  }
}

/** @param {-1 | 1} direction */
function navigateViewer(direction) {
  if (!swiper) return;
  if (direction < 0) swiper.slidePrev();
  else swiper.slideNext();
}

/** @param {KeyboardEvent} event */
function handleKeydown(event) {
  if (!viewerOpen) return;

  if (event.key === "Escape") {
    closeViewer();
  } else if (event.key === "ArrowLeft") {
    navigateViewer(-1);
  } else if (event.key === "ArrowRight") {
    navigateViewer(1);
  }
}

/** @param {HTMLElement} node @param {boolean} on */
function pageInert(node, on) {
  function apply(value) {
    if (value) node.setAttribute("inert", "");
    else node.removeAttribute("inert");
  }
  apply(on);
  return {
    update: apply,
    destroy() {
      node.removeAttribute("inert");
    },
  };
}

onDestroy(() => {
  destroySwiper();
  if (!browser) return;

  removeTrapFocus();
  document.body.style.overflow = "";
  document.documentElement.classList.remove("is-galeria-fw26");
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
</svelte:head>

<svelte:window on:keydown={handleKeydown} />

<div class="galeria-page galeria-page--archive" use:pageInert={viewerOpen}>
  <div class="galeria-page__bg" aria-hidden="true"></div>

  <header class="galeria-page__header">
    <div class="galeria-page__hero">
      {#if reduceMotion}
        <img
          class="galeria-page__hero-media"
          src={GALERIA_HERO.poster}
          alt={GALERIA_HERO.alt}
          width={GALERIA_HERO.width}
          height={GALERIA_HERO.height}
          decoding="async"
          fetchpriority="high"
        />
      {:else}
        <video
          class="galeria-page__hero-media"
          class:galeria-page__hero-media--ready={heroVideoReady}
          src="{GALERIA_HERO.src}#t={HERO_VIDEO_START}"
          width={GALERIA_HERO.width}
          height={GALERIA_HERO.height}
          muted
          playsinline
          preload="auto"
          disablepictureinpicture
          aria-label={GALERIA_HERO.alt}
          use:heroLoopFrom={HERO_VIDEO_START}
        ></video>
      {/if}
      {#if GALERIA_PHOTOGRAPHER}
        <p class="galeria-page__credit">
          <span class="galeria-page__credit-line">
            <span class="galeria-page__credit-label">Fotos:</span>
            {GALERIA_PHOTOGRAPHER}
          </span>
          {#if GALERIA_SHOW_DATE}
            <span class="galeria-page__credit-date">{GALERIA_SHOW_DATE}</span>
          {/if}
        </p>
      {/if}
    </div>
    <div class="galeria-page__header-inner">
      <a class="galeria-page__home-link" href="/">Inicio</a>
      <h1 class="galeria-page__title">La Isla FW26</h1>
    </div>
  </header>

  <div class="galeria-page__main">
    <div class="galeria-grid">
      {#each GALERIA_SECTIONS as section, sectionIndex}
        {@const ig = instagramAnchorProps(section.instagram)}
        <h2 class="galeria-grid__label" id="galeria-section-{section.id}">
          <a
            class="galeria-grid__label-link"
            href={ig.href}
            target={ig.target}
            rel={ig.rel}
            aria-label="{section.name} en Instagram"
          >
            <span class="galeria-grid__index" aria-hidden="true">
              {String(sectionIndex + 1).padStart(2, "0")}
            </span>
            {section.name}
          </a>
        </h2>
        {#each section.photos as photo, photoIndex}
          {@const revealKey = `${section.id}-${photoIndex}`}
          <button
            type="button"
            class="galeria-grid__tile"
            aria-label="Look {photoIndex + 1}, {section.name}"
            on:click={() => openViewer(sectionIndex, photoIndex)}
          >
            <span
              class="galeria-grid__media"
              class:galeria-grid__media--ready={revealed[revealKey] || reduceMotion}
              use:blurReveal={revealKey}
            >
              <img
                class="galeria-grid__img"
                src={photo.src}
                alt=""
                width="2195"
                height="3072"
                loading={sectionIndex === 0 && photoIndex < 3 ? "eager" : "lazy"}
                decoding="async"
                draggable="false"
              />
              <img
                class="galeria-grid__placeholder"
                src={photo.src}
                alt=""
                width="2195"
                height="3072"
                loading={sectionIndex === 0 && photoIndex < 3 ? "eager" : "lazy"}
                decoding="async"
                draggable="false"
                aria-hidden="true"
              />
            </span>
            <span class="galeria-grid__tile-caption" aria-hidden="true">
              Look #{photoIndex + 1}
              <span class="galeria-grid__tile-caption-designer">{section.name}</span>
            </span>
          </button>
        {/each}
        {#each { length: gridFillersForSection(section.photos.length) } as _}
          <div class="galeria-grid__filler" aria-hidden="true"></div>
        {/each}
      {/each}
    </div>
  </div>

  <footer class="galeria-page__footer">
    <div class="galeria-page__footer-inner">
      <p class="galeria-page__footer-line">La Isla 2026</p>
      <p class="galeria-page__footer-line">
        Parguera Plaza Hotel - Lajas, PR
      </p>
    </div>
  </footer>
</div>

{#if viewerOpen && viewerSlide}
  <div
    class="galeria-viewer"
    bind:this={viewerEl}
    role="dialog"
    aria-modal="true"
    aria-labelledby="galeria-viewer-title"
  >
    <h2 id="galeria-viewer-title" class="galeria-viewer__title">
      {#if viewerSlide.type === "break"}
        {viewerSlide.name}
      {:else}
        {viewerSlide.alt} — look {viewerSlide.photoIndex + 1}
      {/if}
    </h2>
    <p class="galeria-viewer__status" aria-live="polite" aria-atomic="true">
      {#if viewerSlide.type === "break"}
        {viewerSlide.name}
      {:else}
        Look {viewerSlide.photoIndex + 1} de {VIEWER_PHOTO_COUNT}, {GALERIA_SECTIONS[viewerSlide.sectionIndex].name}
      {/if}
    </p>
    <button
      type="button"
      class="galeria-viewer__backdrop"
      aria-label="Cerrar visor"
      on:click={closeViewer}
    />

    <div class="galeria-viewer__frame">
      <div
        class="swiper galeria-viewer__swiper"
        bind:this={swiperEl}
      >
        <div class="swiper-wrapper">
          {#each VIEWER_SLIDES as slide, slideIndex (slide.key)}
            <div
              class="swiper-slide galeria-viewer__slide"
              aria-hidden={slideIndex === viewerFlatIndex ? undefined : true}
            >
              {#if slide.type === "break"}
                <div class="galeria-viewer__break" aria-hidden="true">
                  <p class="galeria-viewer__break-name">{slide.name}</p>
                </div>
              {:else}
                <img
                  class="galeria-viewer__img"
                  src={slide.src}
                  alt={slide.alt}
                  width="2195"
                  height="3072"
                  decoding="async"
                  draggable="false"
                />
              {/if}
            </div>
          {/each}
        </div>
      </div>
    </div>

    <button
      type="button"
      class="galeria-viewer__close"
      bind:this={viewerCloseEl}
      aria-label="Cerrar visor"
      on:click={closeViewer}
    >
      <svg
        class="galeria-viewer__close-icon"
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M2 2 L14 14 M14 2 L2 14"
          fill="none"
          stroke="currentColor"
          stroke-width="1"
          stroke-linecap="square"
        />
      </svg>
    </button>

    <button
      type="button"
      class="galeria-viewer__nav galeria-viewer__nav--prev"
      aria-label="Foto anterior"
      class:galeria-viewer__nav--hidden={!canGoPrev}
      disabled={!canGoPrev}
      on:click={() => navigateViewer(-1)}
    >
      <span class="galeria-viewer__chev galeria-viewer__chev--left" aria-hidden="true" />
    </button>

    <button
      type="button"
      class="galeria-viewer__nav galeria-viewer__nav--next"
      aria-label="Foto siguiente"
      class:galeria-viewer__nav--hidden={!canGoNext}
      disabled={!canGoNext}
      on:click={() => navigateViewer(1)}
    >
      <span class="galeria-viewer__chev galeria-viewer__chev--right" aria-hidden="true" />
    </button>
  </div>
{/if}

<style>
:global(html.is-galeria-fw26),
:global(html.is-galeria-fw26 body),
:global(html.is-galeria-fw26 main) {
  background-color: #0c0c0c; /* matches --galeria-bg */
}

.galeria-page {
  --galeria-bg: #0c0c0c;
  --galeria-grid-bg: rgba(0, 0, 0, 0.5);
  --galeria-ink: #ffffff;
  position: relative;
  z-index: 0;
  min-height: 100vh;
  min-height: 100dvh;
  box-sizing: border-box;
  background: var(--galeria-bg);
  color: var(--galeria-ink);
}

/** Fixed layer (not ::before) — avoids iOS Safari scroll parallax with page background. */
.galeria-page__bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  height: 100svh;
  height: 100lvh;
  max-height: 100lvh;
  z-index: 0;
  pointer-events: none;
  background-color: var(--galeria-bg);
  background-image: none;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.galeria-page__header {
  position: relative;
  z-index: 1;
  width: 100%;
  box-sizing: border-box;
  background-color: var(--galeria-bg);
  padding: 0;
}

.galeria-page__hero {
  position: relative;
  display: block;
  width: 100%;
  line-height: 0;
  box-sizing: border-box;
  background-color: #1a1410;
  border: 4px solid #000000;
}

.galeria-page__hero-media {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  object-position: center 42%;
  opacity: 0;
}

.galeria-page__hero-media.galeria-page__hero-media--ready {
  opacity: 1;
}

.galeria-page__header-inner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 0.75rem;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  padding: calc(1.25rem + env(safe-area-inset-top, 0px)) 1.25rem 2.4rem;
  background: linear-gradient(
    to bottom,
    rgba(12, 12, 12, 0.72) 0%,
    rgba(12, 12, 12, 0.28) 55%,
    rgba(12, 12, 12, 0) 100%
  );
}

.galeria-page__home-link {
  grid-column: 1;
  justify-self: start;
  font-family: var(--font-isla-00260);
  font-size: clamp(0.78rem, 2.8vw, 0.88rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--galeria-ink);
  text-decoration: none;
  opacity: 0.75;
  transition: opacity 0.22s ease, color 0.22s ease;
}

.galeria-page__home-link:hover {
  opacity: 1;
  color: #c8c8c8;
}

.galeria-page__home-link:focus-visible {
  opacity: 1;
  color: #ffffff;
  outline: 2px solid #ffffff;
  outline-offset: 3px;
}

.galeria-page__title {
  font-family: var(--font-isla-00260);
  font-size: clamp(1.35rem, 5.2vw, 1.85rem);
  font-weight: normal;
  line-height: 1.15;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin: 0;
  grid-column: 2;
  justify-self: end;
  text-align: right;
  white-space: nowrap;
}

.galeria-page__credit {
  position: absolute;
  z-index: 2;
  right: 1.25rem;
  bottom: 1.25rem;
  margin: 0;
  min-width: 0;
  max-width: min(70vw, 16rem);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  line-height: 1.3;
  font-family: var(--font-isla-00260);
  font-size: clamp(0.68rem, 2vw, 0.78rem);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: right;
  color: var(--galeria-ink);
  opacity: 1;
  pointer-events: none;
}

.galeria-page__credit-line {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.galeria-page__credit-date {
  white-space: nowrap;
}

.galeria-page__credit-label {
  margin-right: 0.45em;
  opacity: 0.42;
}

.galeria-page__hero::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  height: min(40%, 11rem);
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(12, 12, 12, 0.62) 0%,
    rgba(12, 12, 12, 0.22) 35%,
    rgba(12, 12, 12, 0) 100%
  );
}

@media screen and (max-width: 767px) {
  .galeria-page__credit {
    bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px));
  }
}

.galeria-page__main {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.galeria-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
  background-color: var(--galeria-grid-bg);
  border: none;
  box-sizing: border-box;
}

.galeria-grid__label {
  grid-column: span 2;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: clamp(0.65rem, 2.5vw, 1rem);
  box-sizing: border-box;
  aspect-ratio: 2195 / 3072;
  font-family: var(--font-isla-00260);
  font-size: clamp(1.69rem, 5.4vw, 2.03rem);
  font-weight: normal;
  line-height: 1.25;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-align: center;
  color: #000000;
  background-color: #ffffff;
}

/* Mobile: framed labels (like desktop tile rhythm) but ~84% height — full photo ratio felt oversized in 2-col. */
@media screen and (max-width: 767px) {
  .galeria-grid__label {
    aspect-ratio: 2195 / 2580;
    padding: clamp(0.65rem, 2.5vw, 1rem);
    font-size: clamp(1.62rem, 5.2vw, 1.96rem);
    line-height: 1.25;
    letter-spacing: 0.1em;
  }
}

.galeria-grid__label-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  margin: calc(-1 * clamp(0.65rem, 2.5vw, 1rem));
  padding: clamp(0.65rem, 2.5vw, 1rem);
  box-sizing: border-box;
  color: inherit;
  text-decoration: none;
  text-align: center;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.22s ease, background-color 0.22s ease;
}

.galeria-grid__label-link:hover {
  color: #ffffff;
  background-color: rgba(14, 12, 10, 0.88);
}

.galeria-grid__label-link:focus-visible {
  color: #ffffff;
  background-color: rgba(14, 12, 10, 0.88);
  outline: 2px solid #ffffff;
  outline-offset: -2px;
}

.galeria-grid__tile {
  position: relative;
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: none;
  background-color: #ffffff;
  cursor: pointer;
  line-height: 0;
  overflow: hidden;
  isolation: isolate;
  contain: paint;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.galeria-grid__tile:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}

.galeria-grid__media {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  aspect-ratio: 2195 / 3072;
  line-height: 0;
}

.galeria-grid__img,
.galeria-grid__placeholder {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 2195 / 3072;
  object-fit: cover;
  object-position: center top;
  user-select: none;
  -webkit-user-drag: none;
  pointer-events: none;
}

.galeria-grid__placeholder {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  filter: blur(17.6px) saturate(1.12) brightness(1.04);
  transform: scale(1.14);
  transform-origin: center center;
  opacity: 1;
  transition: opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1);
}

.galeria-grid__media--ready .galeria-grid__placeholder {
  opacity: 0;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .galeria-grid__placeholder {
    filter: none;
    transform: none;
    opacity: 0;
    transition: none;
  }
}

.galeria-grid__filler {
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  background-color: var(--galeria-grid-bg);
  aspect-ratio: 2195 / 3072;
  box-sizing: border-box;
}

.galeria-grid__tile-caption {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.12rem;
  margin: 0;
  padding: 0.45rem 0.5rem 0.5rem;
  box-sizing: border-box;
  color: #ffffff;
  font-size: clamp(0.68rem, 2.1vw, 0.78rem);
  font-weight: normal;
  line-height: 1.25;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-align: left;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.22s ease;
}

.galeria-grid__tile-caption-designer {
  display: block;
  font-size: clamp(0.62rem, 1.95vw, 0.72rem);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

@media (hover: hover) and (pointer: fine) {
  .galeria-grid__tile:hover .galeria-grid__tile-caption,
  .galeria-grid__tile:focus-visible .galeria-grid__tile-caption {
    opacity: 0.8;
  }
}

.galeria-page--archive .galeria-grid__tile-caption,
.galeria-page--archive .galeria-grid__tile-caption-designer {
  font-family: var(--galeria-mono);
}

/* Archive: mono index, thin captions, no name cards */
.galeria-page--archive {
  --galeria-mono: ui-monospace, "SF Mono", "SFMono-Regular", Menlo, Consolas,
    monospace;
}

.galeria-page--archive .galeria-page__header {
  padding-bottom: 0;
}

.galeria-page__footer {
  position: relative;
  z-index: 1;
  width: 100%;
  box-sizing: border-box;
  background-color: var(--galeria-bg);
  padding: 0.85rem 1.25rem calc(1.25rem + env(safe-area-inset-bottom, 0px));
}

.galeria-page__footer-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  column-gap: 0.75rem;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
}

.galeria-page__footer-line {
  margin: 0;
  min-width: 0;
  font-family: var(--font-isla-00260);
  font-size: clamp(0.78rem, 2.8vw, 0.88rem);
  line-height: 1.3;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--galeria-ink);
  opacity: 0.75;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.galeria-page__footer-line:first-child {
  justify-self: start;
  text-align: left;
}

.galeria-page__footer-line:last-child {
  justify-self: end;
  text-align: right;
}

.galeria-page--archive .galeria-page__title,
.galeria-page--archive .galeria-page__home-link,
.galeria-page--archive .galeria-page__credit,
.galeria-page--archive .galeria-page__footer-line {
  font-family: var(--galeria-mono);
  font-weight: 400;
  font-size: clamp(0.72rem, 2.1vw, 0.85rem);
  line-height: 1.3;
  letter-spacing: 0.06em;
}

.galeria-page--archive .galeria-page__home-link {
  opacity: 0.7;
}

.galeria-page--archive .galeria-grid__label {
  grid-column: 1 / -1;
  aspect-ratio: auto;
  justify-content: flex-start;
  min-height: 0;
  margin: 0;
  padding: 0.7rem 0.65rem 0.35rem;
  background: var(--galeria-bg);
  color: #ffffff;
  font-family: var(--galeria-mono);
  font-size: clamp(0.68rem, 2.1vw, 0.78rem);
  font-weight: 400;
  line-height: 1.35;
  letter-spacing: 0.08em;
  text-align: left;
}

.galeria-page--archive .galeria-grid__label-link {
  display: inline-flex;
  align-items: baseline;
  justify-content: flex-start;
  gap: 0.65rem;
  width: auto;
  height: auto;
  margin: 0;
  padding: 0;
  color: inherit;
  background: var(--galeria-bg);
}

.galeria-page--archive .galeria-grid__label-link:hover,
.galeria-page--archive .galeria-grid__label-link:focus-visible {
  color: #ffffff;
  background: transparent;
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

.galeria-page--archive .galeria-grid__index {
  opacity: 0.55;
}

@media screen and (min-width: 768px) {
  .galeria-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .galeria-grid__label {
    grid-column: span 1;
  }

  .galeria-page--archive .galeria-grid__label {
    grid-column: 1 / -1;
  }
}

/* —— Viewer (fixed overlay; overrides global img { width: 100% }) —— */
.galeria-viewer {
  position: fixed;
  inset: 0;
  z-index: 500000;
  margin: 0;
  padding: 0;
  border: none;
  overflow: hidden;
  box-sizing: border-box;
}

.galeria-viewer__title,
.galeria-viewer__status {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.galeria-viewer__backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  margin: 0;
  padding: 0;
  border: none;
  background: rgba(8, 7, 6, 0.96);
  cursor: zoom-out;
}

.galeria-viewer__frame {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: stretch;
  justify-content: stretch;
  overflow: hidden;
  padding: calc(2.85rem + env(safe-area-inset-top, 0px)) 1.15rem
    calc(2.85rem + env(safe-area-inset-bottom, 0px));
  box-sizing: border-box;
}

.galeria-viewer__swiper {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.galeria-viewer :global(.swiper-wrapper) {
  height: 100%;
  transition-timing-function: cubic-bezier(0.22, 1.15, 0.32, 1) !important;
}

.galeria-viewer :global(.swiper-slide) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
}

.galeria-viewer__img {
  position: relative;
  z-index: 1;
  display: block;
  flex-shrink: 1;
  width: auto !important;
  height: auto !important;
  max-width: min(100%, calc(100vw - 2.3rem)) !important;
  max-height: calc(
    100dvh - 5.7rem - env(safe-area-inset-top, 0px) -
      env(safe-area-inset-bottom, 0px)
  ) !important;
  min-width: 1px;
  min-height: 1px;
  margin: auto;
  object-fit: contain;
  object-position: center center;
  user-select: none;
  -webkit-user-drag: none;
  pointer-events: auto;
}

.galeria-viewer__break {
  --galeria-viewer-photo-max-h: calc(
    100dvh - 5.7rem - env(safe-area-inset-top, 0px) -
      env(safe-area-inset-bottom, 0px)
  );
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 1;
  box-sizing: border-box;
  width: min(100%, calc(var(--galeria-viewer-photo-max-h) * 2195 / 3072));
  max-width: min(100%, calc(100vw - 2.3rem));
  aspect-ratio: 2195 / 3072;
  height: auto;
  max-height: var(--galeria-viewer-photo-max-h);
  margin: auto;
  padding: 1.25rem;
  background: none;
  pointer-events: none;
}

.galeria-viewer__break-name {
  margin: 0;
  color: #ffffff;
  font-family: ui-monospace, "SF Mono", "SFMono-Regular", Menlo, Consolas,
    monospace;
  font-size: clamp(0.68rem, 2.1vw, 0.78rem);
  font-weight: 400;
  line-height: 1.35;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: center;
}

.galeria-viewer__close {
  position: absolute;
  top: calc(0.65rem + env(safe-area-inset-top, 0px));
  right: calc(0.65rem + env(safe-area-inset-right, 0px));
  z-index: 4;
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.65rem;
  height: 2.65rem;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: #ffffff;
  font-size: 0;
  line-height: 0;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s ease, opacity 0.2s ease;
}

.galeria-viewer__close-icon {
  display: block;
  width: 1.12rem;
  height: 1.12rem;
  image-rendering: pixelated;
  image-rendering: -moz-crisp-edges;
  shape-rendering: crispEdges;
}

.galeria-viewer__close:focus {
  outline: none;
}

.galeria-viewer__close:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}

.galeria-viewer__nav {
  position: absolute;
  z-index: 4;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.2s ease;
}

.galeria-viewer__nav:focus {
  outline: none;
}

.galeria-viewer__nav:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}

.galeria-viewer__nav--prev {
  left: max(0.35rem, env(safe-area-inset-left, 0px));
}

.galeria-viewer__nav--next {
  right: max(0.35rem, env(safe-area-inset-right, 0px));
}

.galeria-viewer__nav--hidden,
.galeria-viewer :global(.swiper-button-disabled) {
  visibility: hidden;
  pointer-events: none;
}

.galeria-viewer__chev {
  display: block;
  width: 1.15rem;
  height: 1.15rem;
  border-right: 2px solid #ffffff;
  border-bottom: 2px solid #ffffff;
  transition: border-color 0.2s ease;
}

.galeria-viewer__chev--left {
  transform: rotate(135deg);
  margin-left: 0.35rem;
}

.galeria-viewer__chev--right {
  transform: rotate(-45deg);
  margin-right: 0.35rem;
}

@media (hover: hover) and (pointer: fine) {
  .galeria-viewer__close:hover,
  .galeria-viewer__close:focus-visible {
    color: #000000;
    background: #ffffff;
  }

  .galeria-viewer__close:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }

  .galeria-viewer__nav:hover .galeria-viewer__chev,
  .galeria-viewer__nav:focus-visible .galeria-viewer__chev {
    border-color: #000000;
  }

  .galeria-viewer__nav:hover,
  .galeria-viewer__nav:focus-visible {
    background: #ffffff;
  }

  .galeria-viewer__nav:focus-visible {
    outline: 2px solid #ffffff;
    outline-offset: 2px;
  }
}

.galeria-viewer__nav:active {
  opacity: 0.65;
}

.galeria-viewer__close:active {
  opacity: 0.65;
}

@media screen and (max-width: 640px) {
  .galeria-viewer__frame {
    padding: calc(2.65rem + env(safe-area-inset-top, 0px)) 0.85rem
      calc(4.85rem + env(safe-area-inset-bottom, 0px));
  }

  .galeria-viewer__nav {
    top: auto;
    bottom: calc(0.85rem + env(safe-area-inset-bottom, 0px));
    transform: none;
    width: 3rem;
    height: 3rem;
  }

  .galeria-viewer__nav--prev {
    left: calc(50% - 5.15rem);
    right: auto;
  }

  .galeria-viewer__nav--next {
    right: auto;
    left: calc(50% + 2.15rem);
  }

  .galeria-viewer__chev {
    width: 1.25rem;
    height: 1.25rem;
  }
}
</style>