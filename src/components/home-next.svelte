<script>
import { onMount } from "svelte";
import laIslaLogo from "$lib/assets/la-isla/la-isla-logo.svg";

/** @type {HTMLDetailsElement | undefined} */
let showsDetailsEl;
let ss26Soon = false;

onMount(() => {
  document.documentElement.classList.add("is-home-locked");

  return () => {
    document.documentElement.classList.remove("is-home-locked");
  };
});

function closeShows() {
  if (showsDetailsEl) showsDetailsEl.open = false;
  ss26Soon = false;
}

function handleToggle() {
  if (!showsDetailsEl?.open) ss26Soon = false;
}

function blockSs26(event) {
  event.preventDefault();
  event.stopPropagation();
  ss26Soon = true;
}

function handleKeydown(event) {
  if (event.key === "Escape") closeShows();
}
</script>

<svelte:window on:keydown={handleKeydown} />

<div class="home-next">
  <section class="home-next__stage" aria-label="La Isla Fashion Show">
    <div class="home-next__brand">
      <img
        class="home-next__logo"
        src={laIslaLogo}
        alt="La Isla Fashion Show"
        width="469"
        height="177"
        decoding="async"
        fetchpriority="high"
      />
      <details
        bind:this={showsDetailsEl}
        class="home-next__shows-details"
        on:toggle={handleToggle}
      >
        <summary class="home-next__shows">shows</summary>
        <div class="home-next__modal" role="dialog" aria-label="Shows">
          <button
            type="button"
            class="home-next__modal-backdrop"
            aria-label="Close shows"
            tabindex="-1"
            on:click={closeShows}
          />
          <div class="home-next__modal-panel">
            <p class="home-next__modal-title">shows</p>
            <nav class="home-next__modal-nav" aria-label="Shows">
              <a class="home-next__modal-link" href="/galeria">Fw2026</a>
              <button
                type="button"
                class="home-next__modal-link home-next__modal-link--soon"
                aria-disabled="true"
                onclick="event.preventDefault(); this.textContent = 'coming soon';"
                on:click={blockSs26}
              >
                {ss26Soon ? "coming soon" : "SS26"}
              </button>
            </nav>
          </div>
        </div>
      </details>
    </div>
  </section>
</div>

<style>
:global(html.is-home-locked),
:global(html.is-home-locked body) {
  overflow: hidden;
  width: 100%;
  height: 100%;
  overscroll-behavior: none;
  position: fixed;
}

.home-next {
  --home-next-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    "Liberation Mono", "Courier New", monospace;
  position: fixed;
  inset: 0;
  z-index: 0;
  width: 100%;
  min-height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  background: #000;
  color: #fff;
  touch-action: manipulation;
}

.home-next__stage {
  position: relative;
  z-index: 1;
  min-height: 100svh;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(1.5rem, 5vw, 3rem);
  padding-top: calc(
    clamp(2.5rem, 8vh, 4rem) + env(safe-area-inset-top, 0px)
  );
  padding-bottom: calc(
    clamp(2rem, 6vh, 3rem) + env(safe-area-inset-bottom, 0px)
  );
  box-sizing: border-box;
}

.home-next__brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(1.25rem, 3.5vh, 2rem);
  width: min(72vw, 28rem);
  max-width: 100%;
}

.home-next__logo {
  width: 100%;
  height: auto;
  display: block;
}

.home-next__shows-details {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.home-next__shows,
.home-next__modal-title,
.home-next__modal-link {
  font-family: var(--home-next-mono);
  font-size: clamp(0.95rem, 2.8vw, 1.15rem);
  font-weight: normal;
  line-height: 1.2;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #fff;
}

.home-next__shows {
  list-style: none;
  cursor: pointer;
  margin: 0;
  padding: 0.35rem 0.5rem;
  -webkit-tap-highlight-color: transparent;
}

.home-next__shows::-webkit-details-marker {
  display: none;
}

.home-next__shows::marker {
  content: "";
  font-size: 0;
}

.home-next__shows:focus-visible,
.home-next__modal-link:focus-visible {
  outline: 1px solid #fff;
  outline-offset: 4px;
}

@media (hover: hover) and (pointer: fine) {
  .home-next__shows:hover,
  .home-next__modal-link:hover {
    opacity: 0.65;
  }
}

.home-next__modal {
  position: fixed;
  inset: 0;
  z-index: 80;
}

.home-next__modal-backdrop {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  border: none;
  background: #000;
  cursor: pointer;
}

.home-next__modal-panel {
  position: relative;
  z-index: 1;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(1.75rem, 5vh, 2.75rem);
  padding: 2rem;
  box-sizing: border-box;
  pointer-events: none;
}

.home-next__modal-title {
  margin: 0;
}

.home-next__modal-nav {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(1rem, 3vh, 1.5rem);
  pointer-events: auto;
}

.home-next__modal-link {
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  text-decoration: none;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  -webkit-tap-highlight-color: transparent;
}

.home-next__modal-link--soon {
  cursor: default;
}

@media screen and (min-width: 768px) {
  .home-next__brand {
    width: min(58vw, 32rem);
  }
}
</style>
