<script>
import { onMount, tick } from "svelte";

/** @type {string} */
export let src;
/** @type {boolean} */
export let eager = false;
/** @type {number} */
export let width = 1143;
/** @type {number} */
export let height = 1600;

const MIN_BLUR_MS = 350;

let revealed = false;
let inView = false;

/** @type {HTMLSpanElement | undefined} */
let root;
/** @type {HTMLImageElement | undefined} */
let sharpEl;
/** @type {IntersectionObserver | undefined} */
let io;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let forceRevealId;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let revealDelayId;
let enteredAt = 0;

function reveal() {
  if (revealed) return;
  const wait = Math.max(0, MIN_BLUR_MS - (Date.now() - enteredAt));
  clearTimeout(revealDelayId);
  revealDelayId = window.setTimeout(() => {
    revealed = true;
    clearTimeout(forceRevealId);
    if (io) io.disconnect();
  }, wait);
}

function tryReveal() {
  if (revealed || !inView || !sharpEl) return;
  if (!sharpEl.complete) return;
  if (typeof sharpEl.decode === "function") {
    sharpEl.decode().then(reveal).catch(reveal);
  } else {
    reveal();
  }
}

function onSharpLoad() {
  tryReveal();
}

async function enterView() {
  if (inView) return;
  inView = true;
  enteredAt = Date.now();
  forceRevealId = window.setTimeout(reveal, 5_000);
  await tick();
  tryReveal();
}

onMount(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    inView = true;
    revealed = true;
    return;
  }

  if (eager) void enterView();

  if (!root || typeof IntersectionObserver === "undefined") {
    void enterView();
    return;
  }

  io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) void enterView();
    },
    { root: null, rootMargin: "80px 0px", threshold: 0 },
  );
  io.observe(root);

  requestAnimationFrame(() => {
    if (!root || inView) return;
    const rect = root.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.bottom > 0 && rect.top < vh) void enterView();
  });

  return () => {
    if (io) io.disconnect();
    clearTimeout(forceRevealId);
    clearTimeout(revealDelayId);
  };
});
</script>

<span
  bind:this={root}
  class="galeria-grid__media"
  class:galeria-grid__media--ready={revealed}
  class:galeria-grid__media--revealing={inView && !revealed}
>
  <img
    bind:this={sharpEl}
    class="galeria-grid__img"
    {src}
    alt=""
    {width}
    {height}
    loading={eager ? "eager" : "lazy"}
    decoding="async"
    draggable="false"
    on:load={onSharpLoad}
    on:error={reveal}
  />
</span>

<style>
.galeria-grid__media {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  aspect-ratio: 1143 / 1600;
  line-height: 0;
  background-color: #1c1c1c;
}

.galeria-grid__img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1143 / 1600;
  object-fit: cover;
  object-position: center top;
  user-select: none;
  -webkit-user-drag: none;
  pointer-events: none;
  transform: translateZ(0);
}

.galeria-grid__media--revealing .galeria-grid__img {
  filter: blur(16px) saturate(1.1) brightness(1.03);
  transform: scale(1.06) translateZ(0);
}

.galeria-grid__media--ready .galeria-grid__img {
  filter: none;
  transform: none;
  transition: filter 0.7s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (prefers-reduced-motion: reduce) {
  .galeria-grid__img {
    filter: none !important;
    transform: none !important;
    transition: none !important;
  }
}
</style>