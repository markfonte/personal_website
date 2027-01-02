// What a guest earns for the roses they've sent, fewest first. Each badge's icon is in RoseBadge.jsx.
const RANKS = [
  { roses: 1, name: "Rosebud", icon: "bud", color: "pink" },
  { roses: 12, name: "Hopeless Romantic", icon: "heart", color: "red" },
  { roses: 50, name: "Flower Child", icon: "flower", color: "deepPurple" },
  { roses: 100, name: "Local Florist", icon: "shop", color: "cyan" },
  { roses: 250, name: "Green Thumb", icon: "thumb", color: "green" },
  { roses: 500, name: "Head Gardener", icon: "garden", color: "deepOrange" },
  { roses: 1000, name: "Rose Royalty", icon: "crown", color: "purple", solid: true },
  { roses: 2500, name: "Thumb Athlete", icon: "weights", color: "deepOrange", solid: true },
  { roses: 5000, name: "Please Drink Some Water", icon: "water", color: "blue", solid: true },
  { roses: 10000, name: "Married to This Button", icon: "rings", color: "pink", solid: true },
];

export function badgeFor(roses) {
  return RANKS.findLast((step) => step.roses <= roses);
}

// How many more roses the next rank takes, and how far along they are, from 0 to 100.
export function nextRank(roses) {
  const next = RANKS.find((step) => step.roses > roses);
  if (!next) {
    return { left: 0, progress: 100 };
  }
  const start = badgeFor(roses)?.roses ?? 0;
  return { left: next.roses - roses, progress: 100 * (roses - start) / (next.roses - start) };
}
