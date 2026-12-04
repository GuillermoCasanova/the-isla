<script>
import { browser } from "$app/environment";
import { openInstagramProfile, prefersInstagramApp } from "$lib/openInstagram.js";
import { trapFocus, removeTrapFocus } from "$lib/trapFocus";
import { onDestroy, onMount, tick } from "svelte";

const MOBILE_QUERY = "(max-width: 899px)";

const artists = [
  {
    desktopSrc: "/artistas/colectivo-family.jpg",
    mobileSrc: "/artistas/colectivo-family.jpg",
    alt: "Colectivo Family — La Isla FW26",
    name: "Colectivo Family",
    instagram: "https://www.instagram.com/colectivo_fam/",
  },
  {
    desktopSrc: "/artistas/nogi-wulia.jpg",
    mobileSrc: "/artistas/nogi-wulia.jpg",
    alt: "Nogi Wulia — La Isla FW26",
    name: "Nogi Wulia",
    instagram: "https://www.instagram.com/nogiwulia/",
  },
  {
    desktopSrc: "/artistas/aurelio-adasme.jpg",
    mobileSrc: "/artistas/aurelio-adasme.jpg",
    alt: "Aurelio Adasme — La Isla FW26",
    name: "Aurelio Adasme",
    instagram: "https://www.instagram.com/aurelioadasme/",
  },
  {
    desktopSrc: "/artistas/dj-kamion.jpg",
    mobileSrc: "/artistas/dj-kamion.jpg",
    alt: "DJ Kamion — La Isla FW26",
    name: "DJ Kamion",
    instagram: "https://www.instagram.com/djkamion/",
  },
  {
    desktopSrc: "/artistas/javylamonta.jpg",
    mobileSrc: "/artistas/javylamonta.jpg",
    alt: "JAVYLAMONTA — La Isla FW26",
    name: "JAVYLAMONTA",
    instagram: "https://www.instagram.com/javylamonta/",
  },
];

export let isOpen = false;

let overlayEl;
let triggerEl;
let closeEl;
let contentEl;
let currentIndex = 0;
let isMobile = false;
let mobileQuery;

function syncViewport() {
  if (!browser) return;

  if (!mobileQuery) {
    mobileQuery = window.matchMedia(MOBILE_QUERY);
  }

  isMobile = mobileQuery.matches;
}

onMount(() => {
  if (!browser) return;

  mobileQuery = window.matchMedia(MOBILE_QUERY);
  syncViewport();
  mobileQuery.addEventListener("change", syncViewport);

  return () => {
    mobileQuery.removeEventListener("change", syncViewport);
  };
});

export async function open(trigger = null) {
  if (!browser) return;

  syncViewport();
  triggerEl = trigger;
  isOpen = true;
  document.body.style.overflow = "hidden";

  await tick();
  await tick();
  currentIndex = 0;
  if (contentEl) {
    contentEl.scrollLeft = 0;
  }
  if (overlayEl && closeEl) {
    try {
      trapFocus(overlayEl, closeEl);
    } catch {
      /* focus trap is non-critical */
    }
  }
}

export function close() {
  isOpen = false;

  if (!browser) return;

  document.body.style.overflow = "";
  removeTrapFocus();
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

function handleCloseClick(event) {
  event.preventDefault();
  event.stopPropagation();
  close();
}

function updateIndex() {
  if (!contentEl) return;
  const slideWidth = contentEl.clientWidth;
  if (slideWidth <= 0) return;
  currentIndex = Math.round(contentEl.scrollLeft / slideWidth);
}

function scrollToIndex(index) {
  if (!contentEl) return;
  contentEl.scrollTo({
    left: index * contentEl.clientWidth,
    behavior: "smooth",
  });
}

function goPrev() {
  scrollToIndex(Math.max(0, currentIndex - 1));
}

function goNext() {
  scrollToIndex(Math.min(artists.length - 1, currentIndex + 1));
}

function handleKeydown(event) {
  if (!isOpen) return;

  if (event.key === "Escape") {
    close();
    return;
  }

  if (!isMobile) return;

  if (event.key === "ArrowLeft") {
    goPrev();
  } else if (event.key === "ArrowRight") {
    goNext();
  }
}

onDestroy(() => {
  if (!browser) return;

  document.body.style.overflow = "";
  removeTrapFocus();
});
</script>

<svelte:window on:keydown={handleKeydown} />

{#if isOpen}
  <div
    bind:this={overlayEl}
    class="artistas-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="artistas-modal-title"
  >
    <button
      type="button"
      class="artistas-overlay__backdrop"
      aria-label="Cerrar artistas"
      tabindex="-1"
      on:click={close}
    />

    <div class="artistas-overlay__panel">
      <div class="artistas-overlay__paper" aria-hidden="true" />

      <header class="artistas-overlay__header">
        <h2 id="artistas-modal-title" class="artistas-overlay__title">
          Artistas
        </h2>
        <button
          bind:this={closeEl}
          type="button"
          class="artistas-overlay__close"
          aria-label="Cerrar artistas"
          on:click={handleCloseClick}
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <nav class="artistas-nav" aria-label="Navegar artistas">
        {#if currentIndex > 0}
          <button
            type="button"
            class="artistas-nav__btn artistas-nav__btn--prev"
            aria-label="Artista anterior"
            on:click={goPrev}
          >
            <span
              class="artistas-nav__icon artistas-nav__icon--left"
              aria-hidden="true"
            />
          </button>
        {/if}

        {#if currentIndex < artists.length - 1}
          <button
            type="button"
            class="artistas-nav__btn artistas-nav__btn--next"
            aria-label="Artista siguiente"
            on:click={goNext}
          >
            <span
              class="artistas-nav__icon artistas-nav__icon--right"
              aria-hidden="true"
            />
          </button>
        {/if}
      </nav>

      <div
        bind:this={contentEl}
        class="artistas-overlay__content"
        on:scroll={updateIndex}
      >
        {#each artists as artist, index}
          <figure class="artistas-overlay__card">
            <a
              class="artistas-overlay__link"
              href={artist.instagram}
              target={prefersInstagramApp() ? undefined : "_blank"}
              rel={prefersInstagramApp() ? undefined : "noopener noreferrer"}
              aria-label="{artist.name} en Instagram"
              on:click={(event) => openInstagramProfile(artist.instagram, event)}
            >
              <img
                class="artistas-overlay__img"
                src={isMobile ? artist.mobileSrc : artist.desktopSrc}
                alt={artist.alt}
                width="1080"
                height="1350"
                decoding="async"
                loading={index === 0 ? "eager" : "lazy"}
              />
            </a>
          </figure>
        {/each}
      </div>
    </div>
  </div>
{/if}

<style>
.artistas-overlay {
  position: fixed;
  inset: 0;
  z-index: 500000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(1rem, 4vh, 2rem) 1rem;
  box-sizing: border-box;
  background-color: rgba(14, 12, 10, 0.58);
  -webkit-backdrop-filter: blur(32px) saturate(1.04);
  backdrop-filter: blur(32px) saturate(1.04);
  overflow: hidden;
}

.artistas-overlay__backdrop {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.artistas-overlay__panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  width: min(98vw, 82rem);
  max-height: 96svh;
  background: transparent;
  box-sizing: border-box;
  pointer-events: auto;
  overflow: hidden;
}

.artistas-overlay__header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1rem 1.25rem 0.75rem;
  flex-shrink: 0;
}

.artistas-overlay__title {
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

.artistas-overlay__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.65rem;
  height: 2.65rem;
  padding: 0;
  border: none;
  background: transparent;
  color: #4a6eb7;
  font-size: 2.05rem;
  line-height: 1;
  cursor: pointer;
  transition: color 0.25s ease;
}

.artistas-overlay__close:hover,
.artistas-overlay__close:focus-visible {
  color: #000000;
  outline: none;
}

.artistas-nav {
  display: none;
}

.artistas-overlay__content {
  display: flex;
  flex-direction: row;
  gap: 0.75rem;
  max-height: calc(96svh - 3rem);
  overflow-x: auto;
  overflow-y: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 0.5rem;
  padding: 0 0.5rem 1rem;
  -webkit-overflow-scrolling: touch;
}

.artistas-overlay__card {
  flex: 0 0 auto;
  width: min(85vw, 20rem);
  margin: 0;
  scroll-snap-align: center;
}

.artistas-overlay__link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  line-height: 0;
  transition: opacity 0.2s ease;
}

.artistas-overlay__link:hover,
.artistas-overlay__link:focus-visible {
  opacity: 0.92;
  outline: none;
}

.artistas-overlay__img {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
}

.artistas-overlay__paper {
  display: none;
}

@media screen and (max-width: 899px) {
  .artistas-overlay {
    display: block;
    padding: 0;
    background-color: rgba(14, 12, 10, 0.62);
    -webkit-backdrop-filter: blur(32px) saturate(1.04);
    backdrop-filter: blur(32px) saturate(1.04);
  }

  .artistas-overlay__backdrop {
    display: block;
  }

  .artistas-overlay__panel {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-height: none;
    overflow: hidden;
    background: transparent;
  }

  .artistas-overlay__paper {
    display: none;
  }

  .artistas-overlay__header {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    z-index: 4;
    justify-content: flex-end;
    padding: calc(0.65rem + env(safe-area-inset-top, 0px)) 1rem 0.35rem;
    pointer-events: none;
  }

  .artistas-overlay__title {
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

  .artistas-overlay__close {
    pointer-events: auto;
    width: 3.05rem;
    height: 3.05rem;
    font-size: 2.36rem;
    color: #ffffff;
    filter: none;
    touch-action: manipulation;
  }

  .artistas-overlay__close:hover,
  .artistas-overlay__close:focus-visible {
    color: #000000;
    outline: none;
  }

  .artistas-nav {
    display: block;
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
  }

  .artistas-nav__btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.93rem;
    height: 2.93rem;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    pointer-events: auto;
  }

  .artistas-nav__btn--prev {
    left: clamp(0.25rem, 2vw, 0.75rem);
  }

  .artistas-nav__btn--next {
    right: clamp(0.25rem, 2vw, 0.75rem);
  }

  .artistas-nav__btn:focus-visible {
    outline: none;
  }

  .artistas-nav__icon {
    display: block;
    width: 2.09rem;
    height: 2.09rem;
    background-color: #ffffff;
    transition: background-color 0.25s ease;
    -webkit-mask: center / contain no-repeat;
    mask: center / contain no-repeat;
  }

  .artistas-nav__icon--left {
    -webkit-mask-image: url("/itinerario/arrow-left.png");
    mask-image: url("/itinerario/arrow-left.png");
  }

  .artistas-nav__icon--right {
    -webkit-mask-image: url("/itinerario/arrow-right.png");
    mask-image: url("/itinerario/arrow-right.png");
  }

  .artistas-nav__btn:hover .artistas-nav__icon,
  .artistas-nav__btn:focus-visible .artistas-nav__icon,
  .artistas-nav__btn:active .artistas-nav__icon {
    background-color: #000000;
  }

  .artistas-overlay__content {
    position: absolute;
    inset: 0;
    z-index: 1;
    width: 100%;
    height: 100%;
    max-height: none;
    gap: 0;
    padding: 0;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 0;
  }

  .artistas-overlay__card {
    position: relative;
    flex: 0 0 100%;
    width: 100%;
    min-width: 100%;
    height: 100svh;
    min-height: 100svh;
    scroll-snap-align: start;
    margin: 0;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .artistas-overlay__link {
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    padding: clamp(3.5rem, 12vh, 5rem) clamp(2.5rem, 12vw, 4rem);
    background: transparent;
  }

  .artistas-overlay__img {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    object-position: center;
  }
}

/* Phones: arrows below the post so they do not overlap artwork (tablets keep side arrows). */
@media screen and (max-width: 640px) {
  .artistas-nav__btn {
    top: auto;
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(1rem, 4.25vh, 1.65rem));
    transform: none;
  }

  .artistas-nav__btn--prev {
    left: clamp(1.35rem, 22vw, 4.5rem);
    right: auto;
  }

  .artistas-nav__btn--next {
    right: clamp(1.35rem, 22vw, 4.5rem);
    left: auto;
  }

  .artistas-overlay__link {
    padding: calc(clamp(3.65rem, 13vh, 5.15rem) + env(safe-area-inset-top, 0px))
      clamp(1.15rem, 4.5vw, 1.5rem) clamp(4.75rem, 15vh, 5.75rem);
  }
}

@media screen and (min-width: 900px) {
  .artistas-overlay {
    padding: clamp(1rem, 3vh, 1.5rem) 0.75rem;
  }

  .artistas-overlay__panel {
    position: relative;
    width: min(98vw, 92rem);
    max-height: 96svh;
    background: transparent;
    overflow: visible;
  }

  .artistas-overlay__header {
    justify-content: flex-end;
    padding: 0 0.25rem 0.75rem;
    pointer-events: none;
  }

  .artistas-overlay__title {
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

  .artistas-overlay__close {
    pointer-events: auto;
    color: #ffffff;
  }

  .artistas-overlay__close:hover,
  .artistas-overlay__close:focus-visible {
    color: #000000;
    outline: none;
  }

  .artistas-overlay__content {
    position: static;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: clamp(0.5rem, 1.5vw, 1rem);
    overflow: hidden;
    align-items: stretch;
    height: calc(96svh - 3.25rem);
    max-height: calc(96svh - 3.25rem);
    padding: 0;
    scroll-snap-type: none;
  }

  .artistas-overlay__card {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-width: 0;
    min-height: 0;
    height: 100%;
    background: transparent;
    scroll-snap-align: unset;
  }

  .artistas-overlay__img {
    display: block;
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    object-position: center;
  }
}

@supports not (
  (-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))
) {
  .artistas-overlay {
    background-color: rgba(0, 0, 0, 0.88);
  }
}
</style>
