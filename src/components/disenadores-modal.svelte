<script>
import { browser } from "$app/environment";
import { openInstagramProfile, prefersInstagramApp } from "$lib/openInstagram.js";
import { trapFocus, removeTrapFocus } from "$lib/trapFocus";
import { onDestroy, onMount, tick } from "svelte";

const MOBILE_QUERY = "(max-width: 899px)";

/** Swap `src` to `.jpg` under static/designers/ when optimized assets are ready. */
const designers = [
  {
    name: "7 19 13",
    src: "/designers/7-19-13.webp",
    alt: "7 19 13 — La Isla Fashion Show FW26",
    instagram: "https://www.instagram.com/71913_____/",
  },
  {
    name: "NARC Moda",
    src: "/designers/narc-moda.webp",
    alt: "NARC Moda — La Isla Fashion Show FW26",
    instagram: "https://www.instagram.com/narc_moda/",
  },
  {
    name: "Y Boutique",
    src: "/designers/y-boutique.webp",
    alt: "Y Boutique — La Isla Fashion Show FW26",
    instagram: "https://www.instagram.com/yboutiqueshop/",
  },
  {
    name: "Braian Berrocales Silva",
    src: "/designers/braian-berrocales-silva.webp",
    alt: "Braian Berrocales Silva — La Isla Fashion Show FW26",
    instagram: "https://www.instagram.com/braianberrocalessilva/",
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
  scrollToIndex(Math.min(designers.length - 1, currentIndex + 1));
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
    class="disenadores-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="disenadores-modal-title"
  >
    <button
      type="button"
      class="disenadores-overlay__backdrop"
      aria-label="Cerrar diseñadores"
      tabindex="-1"
      on:click={close}
    />

    <div class="disenadores-overlay__panel">
      <div class="disenadores-overlay__paper" aria-hidden="true" />

      <header class="disenadores-overlay__header">
        <h2 id="disenadores-modal-title" class="disenadores-overlay__title">
          Diseñadores
        </h2>
        <button
          bind:this={closeEl}
          type="button"
          class="disenadores-overlay__close"
          aria-label="Cerrar diseñadores"
          on:click={handleCloseClick}
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <nav class="disenadores-nav" aria-label="Navegar diseñadores">
        {#if currentIndex > 0}
          <button
            type="button"
            class="disenadores-nav__btn disenadores-nav__btn--prev"
            aria-label="Diseñador anterior"
            on:click={goPrev}
          >
            <span
              class="disenadores-nav__icon disenadores-nav__icon--left"
              aria-hidden="true"
            />
          </button>
        {/if}

        {#if currentIndex < designers.length - 1}
          <button
            type="button"
            class="disenadores-nav__btn disenadores-nav__btn--next"
            aria-label="Diseñador siguiente"
            on:click={goNext}
          >
            <span
              class="disenadores-nav__icon disenadores-nav__icon--right"
              aria-hidden="true"
            />
          </button>
        {/if}
      </nav>

      <div
        bind:this={contentEl}
        class="disenadores-overlay__content"
        on:scroll={updateIndex}
      >
        {#each designers as designer, index}
          <figure class="disenadores-overlay__card">
            <a
              class="disenadores-overlay__link"
              href={designer.instagram}
              target={prefersInstagramApp() ? undefined : "_blank"}
              rel={prefersInstagramApp() ? undefined : "noopener noreferrer"}
              aria-label="{designer.name} en Instagram"
              on:click={(event) =>
                openInstagramProfile(designer.instagram, event)}
            >
              <img
                class="disenadores-overlay__img"
                src={designer.src}
                alt={designer.alt}
                width="819"
                height="1024"
                decoding="async"
                loading={index === 0 ? "eager" : "lazy"}
              />
            </a>
            <figcaption class="disenadores-overlay__name">{designer.name}</figcaption>
          </figure>
        {/each}
      </div>
    </div>
  </div>
{/if}

<style>
.disenadores-overlay {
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

.disenadores-overlay__backdrop {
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

.disenadores-overlay__panel {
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

.disenadores-overlay__header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1rem 1.25rem 0.75rem;
  flex-shrink: 0;
}

.disenadores-overlay__title {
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

.disenadores-overlay__close {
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

.disenadores-overlay__close:hover,
.disenadores-overlay__close:focus-visible {
  color: #000000;
  outline: none;
}

.disenadores-nav {
  display: none;
}

.disenadores-overlay__content {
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

.disenadores-overlay__card {
  flex: 0 0 auto;
  width: min(85vw, 20rem);
  margin: 0;
  scroll-snap-align: center;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  min-height: 0;
}

.disenadores-overlay__link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  line-height: 0;
  transition: opacity 0.2s ease;
}

.disenadores-overlay__link:hover,
.disenadores-overlay__link:focus-visible {
  opacity: 0.92;
  outline: none;
}

.disenadores-overlay__img {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  object-fit: contain;
  aspect-ratio: 819 / 1024;
}

.disenadores-overlay__name {
  font-family: var(--font-isla-00260);
  font-size: clamp(1.07rem, 2.99vw, 1.25rem);
  line-height: 1.3;
  letter-spacing: 0.08em;
  text-align: center;
  color: #ffffff;
  margin: 0.215rem 0 0;
  padding: 0;
  flex-shrink: 0;
  width: 100%;
  transition: color 0.25s ease;
}

.disenadores-overlay__name:hover,
.disenadores-overlay__name:focus-visible {
  color: #000000;
  outline: none;
}

.disenadores-overlay__paper {
  display: none;
}

@media screen and (max-width: 899px) {
  .disenadores-overlay {
    display: block;
    padding: 0;
    background-color: rgba(14, 12, 10, 0.62);
    -webkit-backdrop-filter: blur(32px) saturate(1.04);
    backdrop-filter: blur(32px) saturate(1.04);
  }

  .disenadores-overlay__backdrop {
    display: block;
  }

  .disenadores-overlay__panel {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-height: none;
    overflow: hidden;
    background: transparent;
  }

  .disenadores-overlay__paper {
    display: none;
  }

  .disenadores-overlay__header {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    z-index: 4;
    justify-content: flex-end;
    padding: calc(0.65rem + env(safe-area-inset-top, 0px)) 1rem 0.35rem;
    pointer-events: none;
  }

  .disenadores-overlay__close {
    pointer-events: auto;
    width: 3.975rem;
    height: 3.975rem;
    font-size: 3.075rem;
    color: #ffffff;
    filter: none;
    touch-action: manipulation;
  }

  .disenadores-overlay__close:hover,
  .disenadores-overlay__close:focus-visible {
    color: #000000;
    outline: none;
  }

  .disenadores-overlay__name {
    color: #ffffff;
  }

  .disenadores-nav {
    display: block;
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
  }

  .disenadores-nav__btn {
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

  .disenadores-nav__btn--prev {
    left: clamp(0.25rem, 2vw, 0.75rem);
  }

  .disenadores-nav__btn--next {
    right: clamp(0.25rem, 2vw, 0.75rem);
  }

  .disenadores-nav__btn:focus-visible {
    outline: none;
  }

  .disenadores-nav__icon {
    display: block;
    width: 2.09rem;
    height: 2.09rem;
    background-color: #ffffff;
    transition: background-color 0.25s ease;
    -webkit-mask: center / contain no-repeat;
    mask: center / contain no-repeat;
  }

  .disenadores-nav__icon--left {
    -webkit-mask-image: url("/itinerario/arrow-left.png");
    mask-image: url("/itinerario/arrow-left.png");
  }

  .disenadores-nav__icon--right {
    -webkit-mask-image: url("/itinerario/arrow-right.png");
    mask-image: url("/itinerario/arrow-right.png");
  }

  .disenadores-nav__btn:hover .disenadores-nav__icon,
  .disenadores-nav__btn:focus-visible .disenadores-nav__icon,
  .disenadores-nav__btn:active .disenadores-nav__icon {
    background-color: #000000;
  }

  .disenadores-overlay__content {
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

  .disenadores-overlay__card {
    position: relative;
    flex: 0 0 100%;
    width: 100%;
    min-width: 100%;
    height: 100svh;
    min-height: 100svh;
    scroll-snap-align: start;
    margin: 0;
    background: transparent;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: clamp(3.25rem, 11vh, 4.75rem) clamp(1.75rem, 8vw, 2.5rem)
      clamp(1.75rem, 5vh, 2.5rem);
    gap: 0;
  }

  .disenadores-overlay__link {
    flex: 0 0 auto;
    width: 100%;
    max-width: min(27.5rem, 92vw);
  }

  .disenadores-overlay__img {
    width: 100%;
    height: auto;
    max-height: min(72svh, 40rem);
  }

  .disenadores-overlay__name {
    max-width: min(27.5rem, 92vw);
    margin-top: 0.215rem;
    font-size: clamp(1.07rem, 3.9vw, 1.31rem);
  }
}

/* Phones: bottom arrow row — avoids overlapping designer posts (tablets keep side arrows). */
@media screen and (max-width: 640px) {
  .disenadores-nav__btn {
    top: auto;
    bottom: calc(env(safe-area-inset-bottom, 0px) + clamp(1rem, 4.25vh, 1.65rem));
    transform: none;
  }

  .disenadores-nav__btn--prev {
    left: clamp(1.35rem, 22vw, 4.5rem);
    right: auto;
  }

  .disenadores-nav__btn--next {
    right: clamp(1.35rem, 22vw, 4.5rem);
    left: auto;
  }

  .disenadores-overlay__card {
    padding: clamp(3rem, 10vh, 4.25rem) clamp(1.15rem, 4.5vw, 1.5rem)
      clamp(4.75rem, 15vh, 5.75rem);
  }

  .disenadores-overlay__link,
  .disenadores-overlay__name {
    max-width: min(27.5rem, 96vw);
  }
}

@media screen and (min-width: 900px) {
  .disenadores-overlay {
    padding: clamp(1rem, 3vh, 1.5rem) 0.75rem;
  }

  .disenadores-overlay__panel {
    position: relative;
    width: min(98vw, 92rem);
    max-height: 96svh;
    background: transparent;
    overflow: visible;
  }

  .disenadores-overlay__header {
    justify-content: flex-end;
    padding: 0 0.25rem 0.75rem;
    pointer-events: none;
  }

  .disenadores-overlay__close {
    pointer-events: auto;
    color: #ffffff;
  }

  .disenadores-overlay__close:hover,
  .disenadores-overlay__close:focus-visible {
    color: #000000;
    outline: none;
  }

  .disenadores-overlay__content {
    position: static;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(0.65rem, 1.75vw, 1.25rem);
    overflow: hidden;
    align-items: stretch;
    height: calc(96svh - 3.25rem);
    max-height: calc(96svh - 3.25rem);
    padding: 0;
    scroll-snap-type: none;
  }

  .disenadores-overlay__card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-width: 0;
    min-height: 0;
    height: 100%;
    background: transparent;
    scroll-snap-align: unset;
    gap: 0;
  }

  .disenadores-overlay__link {
    flex: 0 0 auto;
    width: 100%;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .disenadores-overlay__img {
    width: auto;
    height: auto;
    max-width: 100%;
    max-height: 100%;
    aspect-ratio: unset;
  }

  .disenadores-overlay__name {
    flex: 0 0 auto;
    font-size: clamp(1.13rem, 1.31vw, 1.43rem);
    margin-top: 0.215rem;
    max-width: 100%;
  }
}

@supports not (
  (-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))
) {
  .disenadores-overlay {
    background-color: rgba(0, 0, 0, 0.88);
  }
}
</style>