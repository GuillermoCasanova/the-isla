<script>
import { page } from "$app/stores";
import HomeFw26 from "../components/home-fw26.svelte";
import HomeNext from "../components/home-next.svelte";

/** Default public homepage. Override with `?era=fw26` or `?era=next`. */
const SITE_ERA = "next";

$: eraParam = $page.url.searchParams.get("era");
$: era = eraParam === "fw26" || eraParam === "next" ? eraParam : SITE_ERA;
$: isFw26 = era === "fw26";

$: canonicalUrl = `${$page.url.origin}${$page.url.pathname}`;
$: ogImageUrl = `${$page.url.origin}/open-graph-image.png`;
$: ogTitle = isFw26 ? "La Isla Fashion Show FW26" : "La Isla Fashion Show";
$: description = isFw26
  ? "La Isla Fashion Show FW26 en La Parguera Plaza Hotel, del 4 al 6 de diciembre. Moda local e internacional, música en vivo, galería, arte y pop-ups. Cultura y creatividad caribeña en un solo lugar"
  : "La Isla Fashion Show. Cultura y creatividad caribeña.";
</script>

<svelte:head>
  <title>{ogTitle}</title>
  <meta name="description" content={description} />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={ogTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={ogImageUrl} />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={ogTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={ogImageUrl} />
</svelte:head>

{#if isFw26}
  <HomeFw26 />
{:else}
  <HomeNext />
{/if}
