export type Season = "var" | "sommer" | "host" | "vinter";

export type ConsumptionLevel = "nokternt" | "normalt" | "romslig";

export type ServingSolution =
  | "self"
  | "venue"
  | "combination";

export type BudgetLevel = "rimelig" | "balansert" | "premium";

export type MealCourses =
  | "main"
  | "starterMain"
  | "starterMainDessert";

export type PriceKey =
  | "sparklingWine"
  | "champagne"
  | "whiteWine"
  | "redWine"
  | "roseWine"
  | "dessertWine"
  | "beer"
  | "cider"
  | "drink"
  | "alcoholFreeSparkling"
  | "alcoholFreeDinner"
  | "mineralWater"
  | "coffee"
  | "avec"
  | "aperol"
  | "soda"
  | "orange"
  | "ice";

export type PriceSettings = Record<PriceKey, number>;

export type QuantityUnit = "flasker" | "enheter" | "liter" | "poser" | "stk";

export interface WeddingDetails {
  adults: number;
  children: number;
  nonAlcoholAdults: number;
  hours: number;
  season: Season;
  consumptionLevel: ConsumptionLevel;
  servingSolution: ServingSolution;
  budget: BudgetLevel;
}

export interface DrinkSelectionState {
  welcome: {
    sparklingWine: boolean;
    champagne: boolean;
    aperolSpritz: boolean;
    alcoholFreeWelcome: boolean;
  };
  dinner: {
    whiteWine: boolean;
    redWine: boolean;
    roseWine: boolean;
    beer: boolean;
    alcoholFreeDrinks: boolean;
    dessertWine: boolean;
  };
  party: {
    beer: boolean;
    cider: boolean;
    wine: boolean;
    drinks: boolean;
    avec: boolean;
    mineralWater: boolean;
    coffee: boolean;
  };
  mealCourses: MealCourses;
  wineDistribution: WineDistribution;
}

export interface WineDistribution {
  white: number;
  red: number;
  rose: number;
}

export interface CalculatorInput {
  details: WeddingDetails;
  drinks: DrinkSelectionState;
  prices: PriceSettings;
}

export interface ValidationErrors {
  adults?: string;
  children?: string;
  nonAlcoholAdults?: string;
  hours?: string;
}

export interface QuantityResult {
  id: string;
  category: string;
  product: string;
  unit: QuantityUnit;
  minimum: number;
  recommended: number;
  safety: number;
  unitPrice: number;
  estimatedPrice: number;
  note?: string;
}

export interface GuestBreakdown {
  totalGuests: number;
  adults: number;
  children: number;
  alcoholicAdults: number;
  nonAlcoholAdults: number;
}

export interface GuidanceResult {
  wineGlasses: number;
  champagneGlasses: number;
  waterGlasses: number;
  drinkGlasses: number;
  coffeeCups: number;
  iceBags: number;
  iceKg: number;
  coolingLiters: number;
}

export interface AperolPackageResult {
  drinks: number;
  proseccoBottles: number;
  aperolBottles: number;
  sodaBottles: number;
  oranges: number;
  iceBags: number;
}

export interface CalculationResult {
  guests: GuestBreakdown;
  recommendation: string;
  items: QuantityResult[];
  guidance: GuidanceResult;
  aperolPackage?: AperolPackageResult;
  totalEstimatedPrice: number;
  costPerGuest: number;
  wineDistribution: WineDistribution;
  validationErrors: ValidationErrors;
}

export type ProductCategory =
  | "musserende_champagne"
  | "hvitvin"
  | "rodvin"
  | "rosevin"
  | "alkoholfri_musserende"
  | "alkoholfri_matdrikke"
  | "dessertvin"
  | "avec"
  | "aperol_spritz_pakke";

export type ProductUse = "velkomst" | "middag" | "fest";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  priceLevel: BudgetLevel;
  price: number;
  volume: string;
  itemNumber: string;
  productUrl: string;
  image: string;
  description: string;
  pairsWith: string;
  seasons: Season[];
  alcoholic: boolean;
  active: boolean;
  lastChecked: string;
  uses: ProductUse[];
}

export interface ProductRecommendationGroup {
  category: ProductCategory;
  use: ProductUse;
  title: string;
  products: Array<{
    label: "Anbefalt valg" | "Rimeligere alternativ" | "Premiumalternativ";
    product: Product;
  }>;
}
