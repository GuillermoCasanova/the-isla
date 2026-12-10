<script>
import { browser } from "$app/environment";
import { page } from "$app/stores";
import { GALERIA_SECTIONS } from "$lib/galeria-fw26-data.js";
import { instagramAnchorProps } from "$lib/openInstagram.js";
import { quartOut } from "svelte/easing";
import { onDestroy, onMount } from "svelte";
import { fly } from "svelte/transition";

const description =
  "Galería La Isla Fashion Show FW26 — looks de 7 19 13, NARC Moda, Y Boutique y Braian Berrocales Silva.";
const ogTitle = "La Isla FW26 — Galería";

const LOOK_KEY = "galeria-look";

let viewerOpen = false;
let viewerSectionIndex = 0;
let viewerPhotoIndex = 0;
/** @type {"isla" | "archive"} */
let look = "isla";
$: canonicalUrl = `${$page.url.origin}${$page.url.pathname}`;
$: ogImageUrl = `${$page.url.origin}/open-graph-image.png`;

$: viewerSection = GALERIA_SECTIONS[viewerSectionIndex];
$: viewerPhotos = viewerSection?.photos ?? [];
$: viewerPhoto = viewerPhotos[viewerPhotoIndex];
$: canGoPrev =
  viewerPhotoIndex > 0 || viewerSectionIndex > 0;
$: canGoNext =
  viewerPhotoIndex < viewerPhotos.length - 1 ||
  viewerSectionIndex < GALERIA_SECTIONS.length - 1;

function setLook(next) {
  look = next;
  if (!browser) return;
  localStorage.setItem(LOOK_KEY, next);
}

onMount(() => {
  document.documentElement.classList.add("is-galeria-fw26");

  const fromUrl = new URLSearchParams(window.location.search).get("look");
  const saved = localStorage.getItem(LOOK_KEY);
  if (fromUrl === "archive" || fromUrl === "isla") {
    look = fromUrl;
  } else if (saved === "archive" || saved === "isla") {
    look = saved;
  }

  reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return () => {
    document.documentElement.classList.remove("is-galeria-fw26");
  };
});

let viewerNavDir = 0;
/** @type {boolean | null} */
let reduceMotion = null;

/** @returns {number} */
function viewerSlideDistance() {
  if (!browser) return 96;
  return Math.min(window.innerWidth * 0.28, 152);
}

function openViewer(sectionIndex, photoIndex) {
  viewerSectionIndex = sectionIndex;
  viewerPhotoIndex = photoIndex;
  viewerNavDir = 0;
  viewerDragX = 0;
  viewerOpen = true;
  if (browser) {
    document.body.style.overflow = "hidden";
  }
}

function closeViewer() {
  viewerOpen = false;
  if (browser) {
    document.body.style.overflow = "";
  }
}

function goPrev() {
  if (viewerPhotoIndex > 0) {
    viewerPhotoIndex -= 1;
    return;
  }
  if (viewerSectionIndex > 0) {
    viewerSectionIndex -= 1;
    viewerPhotoIndex =
      GALERIA_SECTIONS[viewerSectionIndex].photos.length - 1;
  }
}

function goNext() {
  if (viewerPhotoIndex < viewerPhotos.length - 1) {
    viewerPhotoIndex += 1;
    return;
  }
  if (viewerSectionIndex < GALERIA_SECTIONS.length - 1) {
    viewerSectionIndex += 1;
    viewerPhotoIndex = 0;
  }
}

/** @param {-1 | 1} direction */
function navigateViewer(direction) {
  if (direction < 0 && !canGoPrev) return;
  if (direction > 0 && !canGoNext) return;
  viewerNavDir = direction;
  if (direction < 0) goPrev();
  else goNext();
}

function handleKeydown(event) {
  if (!viewerOpen) return;

  if (event.key === "Escape") {
    closeViewer();
  } else if (event.key === "ArrowLeft" && canGoPrev) {
    navigateViewer(-1);
  } else if (event.key === "ArrowRight" && canGoNext) {
    navigateViewer(1);
  }
}

const VIEWER_SWIPE_MIN_PX = 48;
const VIEWER_SWIPE_AXIS_LOCK_PX = 10;

let viewerTouchStartX = 0;
let viewerTouchStartY = 0;
let viewerTouchActive = false;
let viewerSwipeLocked = false;
let viewerDragging = false;
let viewerDragX = 0;
let viewerStageCommit = false;
let viewerStageSnapBack = false;

function resetViewerTouch() {
  viewerTouchActive = false;
  viewerSwipeLocked = false;
  viewerDragging = false;
  viewerStageCommit = false;
  viewerStageSnapBack = false;
  viewerDragX = 0;
}

/** @param {TouchEvent} event */
function handleViewerTouchStart(event) {
  if (event.touches.length !== 1) return;
  viewerTouchStartX = event.touches[0].clientX;
  viewerTouchStartY = event.touches[0].clientY;
  viewerTouchActive = true;
  viewerSwipeLocked = false;
  viewerDragging = false;
  viewerDragX = 0;
}

/** @param {number} dx */
function applyViewerDrag(dx) {
  if (dx > 0 && !canGoPrev) {
    viewerDragX = dx * 0.18;
    return;
  }
  if (dx < 0 && !canGoNext) {
    viewerDragX = dx * 0.18;
    return;
  }
  viewerDragX = dx;
}

/** @param {TouchEvent} event */
function handleViewerTouchMove(event) {
  if (!viewerTouchActive || event.touches.length !== 1) return;

  const touch = event.touches[0];
  const dx = touch.clientX - viewerTouchStartX;
  const dy = touch.clientY - viewerTouchStartY;

  if (!viewerSwipeLocked) {
    if (
      Math.abs(dx) < VIEWER_SWIPE_AXIS_LOCK_PX &&
      Math.abs(dy) < VIEWER_SWIPE_AXIS_LOCK_PX
    ) {
      return;
    }
    if (Math.abs(dy) > Math.abs(dx)) {
      resetViewerTouch();
      return;
    }
    viewerSwipeLocked = true;
    viewerDragging = true;
  }

  event.preventDefault();
  applyViewerDrag(dx);
}

/** @param {TouchEvent} event */
function handleViewerTouchEnd(event) {
  if (!viewerTouchActive) return;

  const touch = event.changedTouches[0];
  const dx = viewerDragging
    ? viewerDragX
    : touch
      ? touch.clientX - viewerTouchStartX
      : 0;
  const dy = touch ? touch.clientY - viewerTouchStartY : 0;

  const wasDragging = viewerDragging;
  viewerTouchActive = false;
  viewerSwipeLocked = false;
  viewerDragging = false;

  const horizontal =
    wasDragging || (touch && Math.abs(dy) <= Math.abs(dx));
  const shouldNavigate =
    horizontal && Math.abs(dx) >= VIEWER_SWIPE_MIN_PX;

  if (!shouldNavigate) {
    if (wasDragging && Math.abs(dx) > 2) {
      viewerStageSnapBack = true;
      viewerDragX = 0;
      window.setTimeout(() => {
        viewerStageSnapBack = false;
      }, 200);
    } else {
      viewerDragX = 0;
    }
    return;
  }

  viewerStageCommit = true;
  viewerDragX = 0;
  if (dx > 0) {
    navigateViewer(-1);
  } else {
    navigateViewer(1);
  }
  requestAnimationFrame(() => {
    viewerStageCommit = false;
  });
}

onDestroy(() => {
  if (!browser) return;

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

<div class="galeria-page" class:galeria-page--archive={look === "archive"}>
  <div class="galeria-page__bg" aria-hidden="true"></div>

  <header class="galeria-page__header">
    <div class="galeria-look" role="group" aria-label="Diseño de la galería">
      <button
        type="button"
        class="galeria-look__btn"
        class:is-active={look === "isla"}
        aria-pressed={look === "isla"}
        on:click={() => setLook("isla")}
      >
        Show
      </button>
      <button
        type="button"
        class="galeria-look__btn"
        class:is-active={look === "archive"}
        aria-pressed={look === "archive"}
        on:click={() => setLook("archive")}
      >
        Archive
      </button>
    </div>
    <h1 class="galeria-page__title">La Isla FW26</h1>
    <a class="galeria-page__home-link" href="/">Inicio</a>
  </header>

  <main class="galeria-page__main">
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
            {#if look === "archive"}
              <span class="galeria-grid__index" aria-hidden="true">
                {String(sectionIndex + 1).padStart(2, "0")}
              </span>
            {/if}
            {section.name}
          </a>
        </h2>
        {#each section.photos as photo, photoIndex}
          <button
            type="button"
            class="galeria-grid__tile"
            on:click={() => openViewer(sectionIndex, photoIndex)}
            on:keydown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openViewer(sectionIndex, photoIndex);
              }
            }}
          >
            <img
              class="galeria-grid__img"
              src={photo.src}
              alt={photo.alt}
              width="2195"
              height="3072"
              loading={sectionIndex === 0 && photoIndex < 3 ? "eager" : "lazy"}
              decoding="async"
              draggable="false"
            />
          </button>
        {/each}
      {/each}
    </div>
  </main>
</div>

{#if viewerOpen && viewerPhoto}
  <div
    class="galeria-viewer"
    role="dialog"
    aria-modal="true"
    aria-label="Foto ampliada"
    on:touchstart={handleViewerTouchStart}
    on:touchmove|nonpassive={handleViewerTouchMove}
    on:touchend={handleViewerTouchEnd}
    on:touchcancel={resetViewerTouch}
  >
    <button
      type="button"
      class="galeria-viewer__backdrop"
      aria-label="Cerrar"
      on:click={closeViewer}
    />

    <div class="galeria-viewer__frame">
      <div
        class="galeria-viewer__stage"
        class:galeria-viewer__stage--dragging={viewerDragging}
        class:galeria-viewer__stage--commit={viewerStageCommit}
        class:galeria-viewer__stage--snap-back={viewerStageSnapBack}
        style:transform={viewerDragX ? `translateX(${viewerDragX}px)` : undefined}
      >
        {#key `${viewerSectionIndex}-${viewerPhotoIndex}`}
          <img
            class="galeria-viewer__img"
            src={viewerPhoto.src}
            alt={viewerPhoto.alt}
            width="2195"
            height="3072"
            decoding="async"
            draggable="false"
            in:fly={
              reduceMotion
                ? { duration: 0 }
                : {
                    x: viewerSlideDistance() * viewerNavDir,
                    duration: 210,
                    easing: quartOut,
                  }
            }
            out:fly={
              reduceMotion
                ? { duration: 0 }
                : {
                    x: -viewerSlideDistance() * viewerNavDir,
                    duration: 190,
                    easing: quartOut,
                  }
            }
          />
        {/key}
      </div>
    </div>

    <button
      type="button"
      class="galeria-viewer__close"
      aria-label="Cerrar"
      on:click={closeViewer}
    >
      <span aria-hidden="true">×</span>
    </button>

    {#if canGoPrev}
      <button
        type="button"
        class="galeria-viewer__nav galeria-viewer__nav--prev"
        aria-label="Foto anterior"
        on:click={() => navigateViewer(-1)}
      >
        <span class="galeria-viewer__chev galeria-viewer__chev--left" aria-hidden="true" />
      </button>
    {/if}

    {#if canGoNext}
      <button
        type="button"
        class="galeria-viewer__nav galeria-viewer__nav--next"
        aria-label="Foto siguiente"
        on:click={() => navigateViewer(1)}
      >
        <span class="galeria-viewer__chev galeria-viewer__chev--right" aria-hidden="true" />
      </button>
    {/if}
  </div>
{/if}

<style>
:global(html.is-galeria-fw26),
:global(html.is-galeria-fw26 body),
:global(html.is-galeria-fw26 main) {
  background-color: #0c0c0c;
}

.galeria-page {
  --galeria-ink: #ffffff;
  position: relative;
  z-index: 0;
  min-height: 100vh;
  min-height: 100dvh;
  box-sizing: border-box;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  background: transparent;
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
  background-color: #0c0c0c;
  background-image: url("/show-bg-fw26-mobile.jpg");
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center center;
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.galeria-page__header {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: calc(1.25rem + env(safe-area-inset-top, 0px)) 1.25rem 1.35rem;
  text-align: center;
}

.galeria-look {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
  padding: 0.2rem;
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(12, 12, 12, 0.35);
}

.galeria-look__btn {
  margin: 0;
  padding: 0.28rem 0.55rem;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.72);
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  line-height: 1.2;
  text-transform: uppercase;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.galeria-look__btn.is-active {
  background: #ffffff;
  color: #111111;
}

.galeria-look__btn:focus-visible {
  outline: 1px solid #ffffff;
  outline-offset: 2px;
}

@media screen and (max-width: 767px) {
  .galeria-look__btn {
    font-size: 0.78rem;
    padding: 0.32rem 0.62rem;
  }
}

.galeria-page__home-link {
  font-family: var(--font-isla-00260);
  font-size: clamp(0.78rem, 2.8vw, 0.88rem);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--galeria-ink);
  text-decoration: none;
  opacity: 0.75;
  transition: opacity 0.22s ease, color 0.22s ease;
}

.galeria-page__home-link:hover,
.galeria-page__home-link:focus-visible {
  opacity: 1;
  color: #c8c8c8;
  outline: none;
}

.galeria-page__title {
  font-family: var(--font-isla-00260);
  font-size: clamp(1.35rem, 5.2vw, 1.85rem);
  font-weight: normal;
  line-height: 1.15;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin: 0;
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
  background-color: transparent;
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
  background-color: rgba(235, 230, 220, 0.92);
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

.galeria-grid__label-link:hover,
.galeria-grid__label-link:focus-visible {
  color: #ffffff;
  background-color: rgba(14, 12, 10, 0.88);
  outline: none;
}

.galeria-grid__tile {
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: none;
  background-color: #ebe6dc;
  cursor: pointer;
  line-height: 0;
  overflow: hidden;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.galeria-grid__tile:focus-visible {
  outline: 2px solid rgba(0, 0, 0, 0.45);
  outline-offset: -2px;
}

.galeria-grid__img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 2195 / 3072;
  object-fit: cover;
  object-position: center top;
  transition: opacity 0.22s ease;
  user-select: none;
  -webkit-user-drag: none;
  pointer-events: none;
}

@media (hover: hover) and (pointer: fine) {
  .galeria-grid__tile:hover .galeria-grid__img {
    opacity: 0.92;
  }
}

/* Archive: mono index, thin captions, no name cards */
.galeria-page--archive {
  --galeria-mono: ui-monospace, "SF Mono", "SFMono-Regular", Menlo, Consolas,
    monospace;
}

.galeria-page--archive .galeria-page__header {
  align-items: flex-start;
  gap: 0.45rem;
  text-align: left;
  padding-bottom: 0.85rem;
}

.galeria-page--archive .galeria-page__title,
.galeria-page--archive .galeria-page__home-link {
  font-family: var(--galeria-mono);
  font-weight: 400;
  letter-spacing: 0.06em;
}

.galeria-page--archive .galeria-page__title {
  font-size: clamp(0.82rem, 2.4vw, 0.95rem);
  line-height: 1.3;
}

.galeria-page--archive .galeria-page__home-link {
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  opacity: 0.7;
}

.galeria-page--archive .galeria-grid__label {
  grid-column: 1 / -1;
  aspect-ratio: auto;
  justify-content: flex-start;
  min-height: 0;
  margin: 0;
  padding: 0.7rem 0.65rem 0.35rem;
  background: transparent;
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
  background: transparent;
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
  .galeria-page__bg {
    background-image: url("/show-bg-fw26.jpg");
  }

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
  touch-action: pan-y pinch-zoom;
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
  align-items: center;
  justify-content: center;
  overflow-x: clip;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
    env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
  box-sizing: border-box;
  pointer-events: none;
}

.galeria-viewer__stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 100%;
  min-height: min(100%, 100dvh);
  margin: auto;
  pointer-events: auto;
  transition: none;
}

.galeria-viewer__stage--dragging,
.galeria-viewer__stage--commit {
  transition: none;
}

.galeria-viewer__stage--snap-back {
  transition: transform 0.18s ease-out;
}

.galeria-viewer__img {
  position: relative;
  z-index: 1;
  display: block;
  flex-shrink: 0;
  width: auto !important;
  height: auto !important;
  max-width: 100vw !important;
  max-height: 100dvh !important;
  min-width: 1px;
  min-height: 1px;
  margin: auto;
  object-fit: contain;
  object-position: center center;
  user-select: none;
  -webkit-user-drag: none;
  pointer-events: auto;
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
  font-size: 2.05rem;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.2s ease, opacity 0.2s ease;
}

.galeria-viewer__close:focus {
  outline: none;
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

.galeria-viewer__nav--prev {
  left: max(0.35rem, env(safe-area-inset-left, 0px));
}

.galeria-viewer__nav--next {
  right: max(0.35rem, env(safe-area-inset-right, 0px));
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
    outline: none;
  }

  .galeria-viewer__nav:hover .galeria-viewer__chev,
  .galeria-viewer__nav:focus-visible .galeria-viewer__chev {
    border-color: #000000;
  }

  .galeria-viewer__nav:hover,
  .galeria-viewer__nav:focus-visible {
    background: #ffffff;
    outline: none;
  }
}

.galeria-viewer__nav:active {
  opacity: 0.65;
}

.galeria-viewer__close:active {
  opacity: 0.65;
}

@media screen and (max-width: 640px) {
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