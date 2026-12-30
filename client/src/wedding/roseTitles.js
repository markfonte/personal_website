// What a guest earns for the roses they've sent, fewest first.
const TITLES = [
  { roses: 1, title: "Rosebud" },
  { roses: 12, title: "Hopeless Romantic" },
  { roses: 50, title: "Flower Child" },
  { roses: 100, title: "Local Florist" },
  { roses: 250, title: "Green Thumb" },
  { roses: 500, title: "Head Gardener" },
  { roses: 1000, title: "Rose Royalty" },
  { roses: 2500, title: "Thumb Athlete" },
  { roses: 5000, title: "Please Drink Some Water" },
  { roses: 10000, title: "Married to This Button" },
];

export function titleFor(roses) {
  return TITLES.findLast((step) => step.roses <= roses)?.title;
}

// How many more roses the next title takes, and how far along they are, from 0 to 100.
export function nextTitle(roses) {
  const next = TITLES.find((step) => step.roses > roses);
  if (!next) {
    return { left: 0, progress: 100 };
  }
  const start = TITLES.findLast((step) => step.roses <= roses)?.roses ?? 0;
  return { left: next.roses - roses, progress: 100 * (roses - start) / (next.roses - start) };
}
