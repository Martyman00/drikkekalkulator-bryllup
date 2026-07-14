import { PRODUCTS } from "@/data/products";
import type {
  BudgetLevel,
  CalculatorInput,
  Product,
  ProductCategory,
  ProductRecommendationGroup,
  ProductUse
} from "@/types/calculator";

const CATEGORY_TITLES: Record<ProductCategory, string> = {
  musserende_champagne: "Musserende og champagne",
  hvitvin: "Hvitvin",
  rodvin: "Rødvin",
  rosevin: "Rosévin",
  alkoholfri_musserende: "Alkoholfri velkomst",
  alkoholfri_matdrikke: "Alkoholfri matdrikke",
  dessertvin: "Dessertvin",
  avec: "Avec",
  aperol_spritz_pakke: "Aperol Spritz-pakke"
};

const budgetRank: Record<BudgetLevel, number> = {
  rimelig: 1,
  balansert: 2,
  premium: 3
};

function uniqueCategoryUses(input: CalculatorInput): Array<{
  category: ProductCategory;
  use: ProductUse;
  alcoholic?: boolean;
}> {
  const selected: Array<{ category: ProductCategory; use: ProductUse; alcoholic?: boolean }> = [];

  if (input.drinks.welcome.sparklingWine || input.drinks.welcome.champagne) {
    selected.push({ category: "musserende_champagne", use: "velkomst", alcoholic: true });
  }
  if (input.drinks.welcome.aperolSpritz) {
    selected.push({ category: "aperol_spritz_pakke", use: "velkomst", alcoholic: true });
  }
  if (input.drinks.welcome.alcoholFreeWelcome) {
    selected.push({ category: "alkoholfri_musserende", use: "velkomst", alcoholic: false });
  }
  if (input.drinks.dinner.whiteWine) {
    selected.push({ category: "hvitvin", use: "middag", alcoholic: true });
  }
  if (input.drinks.dinner.redWine) {
    selected.push({ category: "rodvin", use: "middag", alcoholic: true });
  }
  if (input.drinks.dinner.roseWine) {
    selected.push({ category: "rosevin", use: "middag", alcoholic: true });
  }
  if (input.drinks.party.wine) {
    selected.push({ category: "hvitvin", use: "fest", alcoholic: true });
    selected.push({ category: "rodvin", use: "fest", alcoholic: true });
  }
  if (input.drinks.dinner.alcoholFreeDrinks) {
    selected.push({ category: "alkoholfri_matdrikke", use: "middag", alcoholic: false });
  }
  if (input.drinks.dinner.dessertWine) {
    selected.push({ category: "dessertvin", use: "middag", alcoholic: true });
  }
  if (input.drinks.party.avec) {
    selected.push({ category: "avec", use: "fest", alcoholic: true });
  }

  const seen = new Set<string>();
  return selected.filter((entry) => {
    const key = `${entry.category}-${entry.use}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function scoreProduct(product: Product, input: CalculatorInput, use: ProductUse) {
  let score = 0;
  if (product.priceLevel === input.details.budget) {
    score += 8;
  }
  if (product.seasons.includes(input.details.season)) {
    score += 4;
  }
  if (product.uses.includes(use)) {
    score += 3;
  }
  score -= Math.abs(budgetRank[product.priceLevel] - budgetRank[input.details.budget]);
  return score;
}

function pickProducts(products: Product[], input: CalculatorInput, use: ProductUse) {
  const activeProducts = products
    .filter((product) => product.active)
    .sort((a, b) => scoreProduct(b, input, use) - scoreProduct(a, input, use));

  const recommended = activeProducts.find((product) => product.priceLevel === input.details.budget) ?? activeProducts[0];
  const cheaper = activeProducts
    .filter((product) => budgetRank[product.priceLevel] < budgetRank[input.details.budget])
    .sort((a, b) => budgetRank[b.priceLevel] - budgetRank[a.priceLevel])[0];
  const premium = activeProducts
    .filter((product) => product.priceLevel === "premium" && product.id !== recommended?.id)[0];

  type PickedProduct = ProductRecommendationGroup["products"][number];
  const picked: Array<PickedProduct | undefined> = [
    recommended ? { label: "Anbefalt valg" as const, product: recommended } : undefined,
    cheaper ? { label: "Rimeligere alternativ" as const, product: cheaper } : undefined,
    premium ? { label: "Premiumalternativ" as const, product: premium } : undefined
  ];

  const seen = new Set<string>();
  return picked.filter((entry): entry is PickedProduct => {
    if (!entry || seen.has(entry.product.id)) {
      return false;
    }
    seen.add(entry.product.id);
    return true;
  });
}

export function getProductRecommendations(input: CalculatorInput): ProductRecommendationGroup[] {
  return uniqueCategoryUses(input)
    .map(({ category, use, alcoholic }) => {
      const products = PRODUCTS.filter((product) => {
        return product.category === category
          && product.uses.includes(use)
          && (typeof alcoholic === "boolean" ? product.alcoholic === alcoholic : true);
      });

      return {
        category,
        use,
        title: CATEGORY_TITLES[category],
        products: pickProducts(products, input, use)
      };
    })
    .filter((group) => group.products.length > 0);
}
