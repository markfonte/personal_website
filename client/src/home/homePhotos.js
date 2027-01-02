const files = import.meta.glob("../static/photos/home/*.webp", { eager: true, import: "default" });

const photos = [
  { name: "calico-cat", width: 2048, height: 1365, alt: "A calico cat next to a red toy tunnel" },
  { name: "robotaxi-launch", width: 2048, height: 1536, alt: "A crowd watching a wall of screens at the Tesla Robotaxi launch" },
  { name: "robotaxi-team", width: 2048, height: 1536, alt: "The Tesla Robotaxi team on launch day" },
  { name: "evening-sun", width: 1536, height: 2048, alt: "A selfie in the evening sun" },
  { name: "soccer-field", width: 1536, height: 2048, alt: "Goofing around on a soccer field at night" },
  { name: "lake-dock", width: 1536, height: 2048, alt: "Mark on a dock by a lake" },
  { name: "red-light", width: 1536, height: 2048, alt: "Mark on a couch in red light, petting a cat" },
  { name: "rose-garden", width: 2048, height: 1366, alt: "Dressed up in a rose garden" },
  { name: "night-out", width: 1536, height: 2048, alt: "A group photo outside at night" },
  { name: "red-rose", width: 2048, height: 1536, alt: "A selfie in the car, with a red rose" },
  { name: "mountain-hike", width: 2048, height: 1536, alt: "A group selfie on a mountain hike" },
  { name: "front-desk", width: 2048, height: 696, alt: "Mark leaning back behind a huge front desk" },
  { name: "game-day", width: 2048, height: 1536, alt: "A group selfie on game day in Texas" },
  { name: "tacos", width: 1536, height: 2048, alt: "Mark at a picnic table with tacos and a beer" },
  { name: "jerseys", width: 1536, height: 2048, alt: "Two friends in Texas and Michigan jerseys" },
  { name: "cybertruck", width: 1536, height: 2048, alt: "Mark next to a Cybertruck at night" },
  { name: "cat-nap", width: 1536, height: 2048, alt: "Mark holding a sleeping calico cat" },
  { name: "selfie-at-home", width: 1536, height: 2048, alt: "Smiling together in a selfie at home" },
  { name: "spike", width: 375, height: 500, alt: "Mark on a couch, holding Spike, a sleeping puppy" },
];

// Each photo is 2048 pixels on its long side (except the small one of Spike), with a "-small" copy about 660 wide for the wall.
export const homePhotos = photos.map(({ name, ...photo }) => ({
  ...photo,
  src: files[`../static/photos/home/${name}.webp`],
  small: files[`../static/photos/home/${name}-small.webp`],
}));
