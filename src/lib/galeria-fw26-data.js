/**
 * FW26 gallery manifest (sections, counts, hero).
 * For SS26: duplicate → `galeria-ss26-data.js`, update slugs/paths under `/show-assets/ss26/`,
 * and reuse `GaleriaGridPhoto.svelte` + the `galeria-viewer__*` markup/CSS on the season route.
 */
/** @typedef {{ src: string; alt: string }} GaleriaPhoto */
/** @typedef {{ id: string; name: string; instagram: string; photos: GaleriaPhoto[] }} GaleriaSection */

/** Photographer credited in the FW26 gallery header. */
export const GALERIA_PHOTOGRAPHER = "Nathalie Rosado";

/** Show date shown in the galería header credit. */
export const GALERIA_SHOW_DATE = "12/06/2026";

/** Hero clip (Instagram /p/DgqqquoS5AO, 30s–40s loop). */
export const GALERIA_HERO = {
  src: "/show-assets/fw26/galeria-hero.mp4",
  poster: "/show-assets/fw26/galeria-hero.jpg",
  alt: "La Isla FW26 — recap",
  width: 1920,
  height: 1080,
};

/** @param {string} slug @param {number} count @param {string} designerName */
function photosFor(slug, count, designerName) {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return {
      src: `/show-assets/fw26/${slug}/${n}.jpg`,
      alt: `${designerName} — La Isla FW26`,
    };
  });
}

/** @type {GaleriaSection[]} */
export const GALERIA_SECTIONS = [
  {
    id: "7-19-13",
    name: "7 19 13",
    instagram: "https://www.instagram.com/71913_____/",
    photos: photosFor("7-19-13", 8, "7 19 13"),
  },
  {
    id: "narc-moda",
    name: "NARC Moda",
    instagram: "https://www.instagram.com/narc_moda/",
    photos: photosFor("narc-moda", 7, "NARC Moda"),
  },
  {
    id: "y-boutique",
    name: "Y Boutique",
    instagram: "https://www.instagram.com/yboutiqueshop/",
    photos: photosFor("y-boutique", 7, "Y Boutique"),
  },
  {
    id: "braian-berrocales-silva",
    name: "Braian Berrocales Silva",
    instagram: "https://www.instagram.com/braianberrocalessilva/",
    photos: photosFor("braian-berrocales-silva", 6, "Braian Berrocales Silva"),
  },
];