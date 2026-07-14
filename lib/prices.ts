import type { PriceKey, PriceSettings } from "@/types/calculator";

export const DEFAULT_PRICES: PriceSettings = {
  sparklingWine: 160,
  champagne: 450,
  whiteWine: 150,
  redWine: 160,
  roseWine: 150,
  dessertWine: 180,
  beer: 35,
  cider: 38,
  drink: 55,
  alcoholFreeSparkling: 110,
  alcoholFreeDinner: 100,
  mineralWater: 25,
  coffee: 70,
  avec: 400,
  aperol: 250,
  soda: 30,
  orange: 8,
  ice: 30
};

export const PRICE_LABELS: Record<PriceKey, string> = {
  sparklingWine: "Musserende vin",
  champagne: "Champagne",
  whiteWine: "Hvitvin",
  redWine: "Rødvin",
  roseWine: "Rosévin",
  dessertWine: "Dessertvin",
  beer: "Øl",
  cider: "Cider",
  drink: "Drink",
  alcoholFreeSparkling: "Alkoholfri musserende",
  alcoholFreeDinner: "Alkoholfri matdrikke",
  mineralWater: "Mineralvann",
  coffee: "Kaffe",
  avec: "Avec",
  aperol: "Aperol",
  soda: "Soda",
  orange: "Appelsin",
  ice: "Is"
};

export const PRICE_ORDER: PriceKey[] = [
  "sparklingWine",
  "champagne",
  "whiteWine",
  "redWine",
  "roseWine",
  "dessertWine",
  "beer",
  "cider",
  "drink",
  "alcoholFreeSparkling",
  "alcoholFreeDinner",
  "mineralWater",
  "coffee",
  "avec",
  "aperol",
  "soda",
  "orange",
  "ice"
];
