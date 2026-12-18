/** @typedef {{ src: string; alt: string }} GaleriaPhoto */
/** @typedef {{ id: string; name: string; instagram: string; photos: GaleriaPhoto[] }} GaleriaSection */

/**
 * SS26 hero loops via YouTube embed (`heroMedia="youtube"` on /galeria/ss26).
 * `galeria-hero.jpg` is the reduced-motion poster; mp4 is optional if you switch back to file hero.
 */
export const GALERIA_HERO = {
  src: "/show-assets/ss26/galeria-hero.mp4",
  poster: "/show-assets/ss26/galeria-hero.jpg",
  alt: "La Isla SS26 — recap",
  width: 1920,
  height: 1080,
};

export const GALERIA_HERO_YOUTUBE_ID = "pYOXQddqEb8";

export const GALERIA_HERO_YOUTUBE_URL =
  `https://www.youtube.com/watch?v=${GALERIA_HERO_YOUTUBE_ID}`;

const PLACEHOLDER_SRC = "/show-assets/fw26/7-19-13/06.jpg";

/** @param {number} count */
function placeholderPhotos(count) {
  return Array.from({ length: count }, (_, i) => ({
    src: PLACEHOLDER_SRC,
    alt: `place name here — La Isla SS26 — look ${i + 1}`,
  }));
}

/** @param {string} slug @param {number} count @param {string} designerName */
export function photosFor(slug, count, designerName) {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return {
      src: `/show-assets/ss26/${slug}/${n}.jpg`,
      alt: `${designerName} — La Isla SS26`,
    };
  });
}

/** @type {GaleriaSection[]} */
export const GALERIA_SECTIONS = [
  {
    id: "placeholder-01",
    name: "place name here",
    instagram: "",
    photos: placeholderPhotos(8),
  },
  {
    id: "placeholder-02",
    name: "place name here",
    instagram: "",
    photos: placeholderPhotos(7),
  },
  {
    id: "placeholder-03",
    name: "place name here",
    instagram: "",
    photos: placeholderPhotos(7),
  },
  {
    id: "placeholder-04",
    name: "place name here",
    instagram: "",
    photos: placeholderPhotos(6),
  },
];