<script>
// @ts-nocheck

import Nav from "../components/header.svelte";
import SvgGraphics from "../components/svg-graphics.svelte";
import { afterNavigate, beforeNavigate } from "$app/navigation";
import { fade } from "svelte/transition";
import { cubicIn } from "svelte/easing";
import { cubicOut } from "svelte/easing";
import { page } from "$app/stores";

export let data;

let ready = true;

$: loading = false;
$: pathName = $page.url.pathname;

afterNavigate((navigation) => {
  loading = false;
});

beforeNavigate(() => {
  loading = true;
});
</script>

{#if loading}
  <!-- <div
    class="loading-screen"
    in:fade={{ duration: 500, easing: cubicIn }}
    out:fade={{ duration: 600, easing: cubicIn }}
  /> -->
{/if}

{#if loading}
  <div
    class="loading-screenx"
    in:fade={{ duration: 300, easing: cubicIn }}
    out:fade={{ duration: 350, easing: cubicOut }}
  />
{/if}

<a class="skip-link" href="#MainContent">Saltar al contenido</a>
<main id="MainContent" tabindex="-1" data-sveltekit-prefetch>
  <slot />
</main>

<style>
@import "../styles/base.css";
@import "../styles/grid.css";

.skip-link {
  position: absolute;
  left: 0.75rem;
  top: 0.75rem;
  z-index: 2147483646;
  padding: 0.55rem 0.85rem;
  background: #ffffff;
  color: #000000;
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-size: 0.85rem;
  letter-spacing: 0.04em;
  text-decoration: none;
  transform: translateY(-200%);
}

.skip-link:focus,
.skip-link:focus-visible {
  transform: translateY(0);
  outline: 2px solid #000000;
  outline-offset: 2px;
}
</style>
