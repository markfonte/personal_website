// What a guest earns for the roses they've sent, fewest first. Each badge's icon is in RoseBadge.jsx.
const TITLES = [
  { roses: 1, title: "Rosebud", icon: "bud", color: "pink" },
  { roses: 12, title: "Hopeless Romantic", icon: "heart", color: "red" },
  { roses: 50, title: "Flower Child", icon: "flower", color: "deepPurple" },
  { roses: 100, title: "Local Florist", icon: "shop", color: "cyan" },
  { roses: 250, title: "Green Thumb", icon: "thumb", color: "green" },
  { roses: 500, title: "Head Gardener", icon: "garden", color: "deepOrange" },
  { roses: 1000, title: "Rose Royalty", icon: "crown", color: "purple", solid: true },
  { roses: 2500, title: "Thumb Athlete", icon: "weights", color: "deepOrange", solid: true },
  { roses: 5000, title: "Please Drink Some Water", icon: "water", color: "blue", solid: true },
  { roses: 10000, title: "Married to This Button", icon: "rings", color: "pink", solid: true },
];

export function badgeFor(roses) {
  return TITLES.findLast((step) => step.roses <= roses);
}

// How many more roses the next title takes, and how far along they are, from 0 to 100.
export function nextTitle(roses) {
  const next = TITLES.find((step) => step.roses > roses);
  if (!next) {
    return { left: 0, progress: 100 };
  }
  const start = badgeFor(roses)?.roses ?? 0;
  return { left: next.roses - roses, progress: 100 * (roses - start) / (next.roses - start) };
}
