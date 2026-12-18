<script>
import { page } from "$app/stores";
import {
  GALERIA_HERO,
  GALERIA_PHOTOGRAPHER,
  GALERIA_SHOW_DATE,
  GALERIA_SECTIONS,
} from "$lib/galeria-fw26-data.js";
import GaleriaShowPage from "$lib/GaleriaShowPage.svelte";

const description =
  "Galería La Isla Fashion Show FW26 — looks de 7 19 13, NARC Moda, Y Boutique y Braian Berrocales Silva.";
const ogTitle = "La Isla FW26 — Galería";

$: canonicalUrl = `${$page.url.origin}${$page.url.pathname}`;
$: ogImageUrl = `${$page.url.origin}/open-graph-image.png`;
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

<GaleriaShowPage
  sections={GALERIA_SECTIONS}
  hero={GALERIA_HERO}
  heroVideoStart={4}
  pageTitle="La Isla FW26"
  photographer={GALERIA_PHOTOGRAPHER}
  showDate={GALERIA_SHOW_DATE}
  theme="fw26"
  htmlClass="is-galeria-fw26"
/>