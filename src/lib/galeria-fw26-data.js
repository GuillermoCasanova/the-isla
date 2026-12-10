/** @typedef {{ src: string; alt: string }} GaleriaPhoto */
/** @typedef {{ id: string; name: string; instagram: string; photos: GaleriaPhoto[] }} GaleriaSection */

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
    photos: photosFor("7-19-13", 7, "7 19 13"),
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