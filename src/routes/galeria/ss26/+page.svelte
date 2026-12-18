<script>
import { page } from "$app/stores";
import {
  GALERIA_HERO,
  GALERIA_HERO_YOUTUBE_ID,
  GALERIA_HERO_YOUTUBE_URL,
  GALERIA_SECTIONS,
} from "$lib/galeria-ss26-data.js";
import GaleriaShowPage from "$lib/GaleriaShowPage.svelte";

const description =
  "Galería La Isla Fashion Show SS26 — próximamente looks de diseñadores locales.";
const ogTitle = "La Isla SS26 — Galería";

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
  heroMedia="youtube"
  heroYoutubeId={GALERIA_HERO_YOUTUBE_ID}
  heroVideoStart={4}
  heroExternalUrl={GALERIA_HERO_YOUTUBE_URL}
  pageTitle="La Isla SS26"
  theme="ss26"
  htmlClass="is-galeria-ss26"
/>