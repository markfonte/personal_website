const files = import.meta.glob("../static/photos/gimble/*.webp", { eager: true, import: "default" });

const photos = [
  { name: "halloween-show", width: 2048, height: 1152, alt: "Gimble singing in Halloween costumes under green light" },
  { name: "river-deck", width: 2048, height: 1534, alt: "Gimble on a deck above a river at dusk" },
  { name: "concert-solo", width: 2048, height: 1365, alt: "A solo at a Gimble concert, with everyone in black" },
  { name: "campus-path", width: 2048, height: 1365, alt: "Gimble on a leafy path in the sun" },
  { name: "holiday-beatbox", width: 2048, height: 1365, alt: "Beatboxing with Gimble in holiday sweaters" },
  { name: "disco-barn", width: 2048, height: 1536, alt: "Gimble dressed up under disco balls in a barn" },
  { name: "stage-solo", width: 1020, height: 672, alt: "A solo on a big stage, with Gimble singing behind" },
  { name: "twentieth-anniversary", width: 1334, height: 1000, alt: "Gimble's 20th anniversary, in matching green shirts" },
];

// Each photo is up to 2048 pixels on its long side, with a "-small" copy 600 tall for the wall.
export const gimblePhotos = photos.map(({ name, ...photo }) => ({
  ...photo,
  src: files[`../static/photos/gimble/${name}.webp`],
  small: files[`../static/photos/gimble/${name}-small.webp`],
}));
