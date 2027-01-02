export const RED_ROSE = { worth: 1, color: "secondary.main", labelColor: "secondary.contrastText" };

const blue = ({ palette }) => (palette.mode === "light" ? "#2F6DB5" : "#9CC4F5");

const RARE_ROSES = [
  {
    chance: 1 / 200,
    worth: 50,
    news: { text: "A gold rose! It counts as 50.", color: "gold.main" },
    color: ({ palette }) => (palette.mode === "light" ? "#DDA41C" : "#FFD257"),
    labelColor: "#3F282D",
    vibration: [40, 40, 40, 40, 40, 40, 40, 40, 300],
  },
  {
    chance: 1 / 50,
    worth: 10,
    news: { text: "A blue rose! They don't grow in nature, so it counts as 10.", color: blue },
    color: blue,
    labelColor: "secondary.contrastText",
    vibration: [40, 40, 40, 40, 120],
  },
];

// What the next tap will send.
export function growRose() {
  return RARE_ROSES.find(({ chance }) => Math.random() < chance) ?? RED_ROSE;
}
