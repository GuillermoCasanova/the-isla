<script>
import { browser } from "$app/environment";
import { trapFocus, removeTrapFocus } from "$lib/trapFocus";
import { onDestroy, tick } from "svelte";

const SCHEDULE = {
  src: "/itinerario/fw26-itinerario.webp",
  alt: "Itinerario La Isla Fashion Show FW26 — 4 al 6 de diciembre, La Parguera",
};

export let isOpen = false;

let overlayEl;
let triggerEl;
let closeEl;

export async function open(trigger = null) {
  if (!browser) return;

  triggerEl = trigger;
  isOpen = true;
  document.body.style.overflow = "hidden";

  await tick();
  await tick();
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

function handleKeydown(event) {
  if (!isOpen) return;

  if (event.key === "Escape") {
    close();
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
    class="itinerario-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="itinerario-modal-title"
  >
    <button
      type="button"
      class="itinerario-overlay__backdrop"
      aria-label="Cerrar itinerario"
      tabindex="-1"
      on:click={close}
    />

    <div class="itinerario-overlay__panel">
      <header class="itinerario-overlay__header">
        <h2 id="itinerario-modal-title" class="itinerario-overlay__title">
          Itinerario
        </h2>
        <button
          bind:this={closeEl}
          type="button"
          class="itinerario-overlay__close"
          aria-label="Cerrar itinerario"
          on:click={handleCloseClick}
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div class="itinerario-overlay__content itinerario-overlay__content--single">
        <figure class="itinerario-overlay__day">
          <img
            class="itinerario-overlay__img"
            src={SCHEDULE.src}
            alt={SCHEDULE.alt}
            width="819"
            height="1024"
            decoding="async"
          />
        </figure>
      </div>
    </div>
  </div>
{/if}

<style>
.itinerario-overlay {
  position: fixed;
  inset: 0;
  z-index: 500000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding:
    calc(clamp(0.75rem, 3vh, 1.25rem) + env(safe-area-inset-top, 0px))
    clamp(0.5rem, 3vw, 1rem)
    calc(clamp(0.75rem, 3vh, 1.25rem) + env(safe-area-inset-bottom, 0px));
  box-sizing: border-box;
  background-color: rgba(14, 12, 10, 0.58);
  -webkit-backdrop-filter: blur(32px) saturate(1.04);
  backdrop-filter: blur(32px) saturate(1.04);
  overflow: hidden;
}

.itinerario-overlay__backdrop {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.itinerario-overlay__panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: fit-content;
  max-width: min(46rem, 94vw);
  max-height: 96svh;
  margin: 0;
  background: transparent;
  box-sizing: border-box;
  pointer-events: none;
}

.itinerario-overlay__header {
  position: fixed;
  z-index: 2;
  top: calc(clamp(0.65rem, 2.5vh, 1rem) + env(safe-area-inset-top, 0px));
  right: calc(clamp(0.65rem, 3vw, 1.1rem) + env(safe-area-inset-right, 0px));
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0;
  margin: 0;
  padding: 0;
  pointer-events: none;
}

.itinerario-overlay__title {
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

.itinerario-overlay__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.65rem;
  height: 2.65rem;
  padding: 0;
  border: none;
  background: transparent;
  color: #ffffff;
  font-size: 2.05rem;
  line-height: 1;
  cursor: pointer;
  pointer-events: auto;
  transition: color 0.25s ease;
}

.itinerario-overlay__close:hover,
.itinerario-overlay__close:focus-visible {
  color: #000000;
  outline: none;
}

.itinerario-overlay__content {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  pointer-events: auto;
}

.itinerario-overlay__day {
  margin: 0;
  background: transparent;
}

.itinerario-overlay__img {
  display: block;
  width: auto;
  height: auto;
  max-width: min(46rem, 94vw);
  max-height: calc(
    96svh - 3.25rem - env(safe-area-inset-top, 0px) -
      env(safe-area-inset-bottom, 0px)
  );
  object-fit: contain;
  object-position: center center;
}

@media screen and (max-width: 899px) {
  .itinerario-overlay__close {
    width: 3.975rem;
    height: 3.975rem;
    font-size: 3.075rem;
    touch-action: manipulation;
  }

  .itinerario-overlay__img {
    max-height: calc(
      92svh - 2.5rem - env(safe-area-inset-top, 0px) -
        env(safe-area-inset-bottom, 0px)
    );
  }
}

@supports not (
  (
    -webkit-backdrop-filter: blur(1px)
  ) or (backdrop-filter: blur(1px))
) {
  .itinerario-overlay {
    background-color: rgba(0, 0, 0, 0.88);
  }
}
</style>
