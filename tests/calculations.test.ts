import {
  calculateWeddingDrinks,
  normalizeWineDistribution,
  validateCalculatorInput
} from "@/lib/calculations";
import { buildShoppingCsv } from "@/lib/exporters";
import { getProductRecommendations } from "@/lib/productRecommendations";
import { DEFAULT_PRICES } from "@/lib/prices";
import type { CalculatorInput, DrinkSelectionState, WeddingDetails } from "@/types/calculator";

const emptyDrinks: DrinkSelectionState = {
  welcome: {
    sparklingWine: false,
    champagne: false,
    aperolSpritz: false,
    alcoholFreeWelcome: false
  },
  dinner: {
    whiteWine: false,
    redWine: false,
    roseWine: false,
    beer: false,
    alcoholFreeDrinks: false,
    dessertWine: false
  },
  party: {
    beer: false,
    cider: false,
    wine: false,
    drinks: false,
    avec: false,
    mineralWater: false,
    coffee: false
  },
  mealCourses: "starterMain",
  wineDistribution: {
    white: 40,
    red: 60,
    rose: 0
  }
};

const baseDetails: WeddingDetails = {
  adults: 50,
  children: 0,
  nonAlcoholAdults: 0,
  hours: 5,
  season: "var",
  consumptionLevel: "normalt",
  servingSolution: "self",
  budget: "balansert"
};

function input(details: Partial<WeddingDetails>, drinks: Partial<DrinkSelectionState> = {}): CalculatorInput {
  return {
    details: { ...baseDetails, ...details },
    drinks: {
      ...emptyDrinks,
      ...drinks,
      welcome: { ...emptyDrinks.welcome, ...drinks.welcome },
      dinner: { ...emptyDrinks.dinner, ...drinks.dinner },
      party: { ...emptyDrinks.party, ...drinks.party },
      wineDistribution: {
        ...emptyDrinks.wineDistribution,
        ...drinks.wineDistribution
      }
    },
    prices: { ...DEFAULT_PRICES }
  };
}

function item(result: ReturnType<typeof calculateWeddingDrinks>, id: string) {
  const found = result.items.find((entry) => entry.id === id);
  expect(found).toBeDefined();
  return found!;
}

describe("calculateWeddingDrinks", () => {
  it("handles 0 guests without crashing", () => {
    const result = calculateWeddingDrinks(input({ adults: 0, children: 0 }, {
      welcome: { sparklingWine: true },
      party: { mineralWater: true }
    }));

    expect(result.guests.totalGuests).toBe(0);
    expect(result.costPerGuest).toBe(0);
    expect(item(result, "welcome-sparkling").recommended).toBe(0);
  });

  it("calculates a normal wedding with 50 adults", () => {
    const result = calculateWeddingDrinks(input({}, {
      welcome: { sparklingWine: true },
      dinner: { whiteWine: true, redWine: true },
      party: { beer: true }
    }));

    expect(result.guests.alcoholicAdults).toBe(50);
    expect(item(result, "welcome-sparkling").recommended).toBe(11);
    expect(item(result, "dinner-white-wine").recommended).toBe(12);
    expect(item(result, "dinner-red-wine").recommended).toBe(18);
    expect(item(result, "party-beer").recommended).toBe(163);
  });

  it("excludes adults who do not drink alcohol from alcohol calculations", () => {
    const allDrink = calculateWeddingDrinks(input({ nonAlcoholAdults: 0 }, {
      party: { beer: true }
    }));
    const someDoNotDrink = calculateWeddingDrinks(input({ nonAlcoholAdults: 10 }, {
      party: { beer: true }
    }));

    expect(item(someDoNotDrink, "party-beer").recommended).toBeLessThan(item(allDrink, "party-beer").recommended);
    expect(someDoNotDrink.guests.alcoholicAdults).toBe(40);
  });

  it("adds children to alcohol-free calculations", () => {
    const withoutChildren = calculateWeddingDrinks(input({ children: 0, nonAlcoholAdults: 5 }, {
      dinner: { alcoholFreeDrinks: true }
    }));
    const withChildren = calculateWeddingDrinks(input({ children: 12, nonAlcoholAdults: 5 }, {
      dinner: { alcoholFreeDrinks: true }
    }));

    expect(item(withChildren, "dinner-alcohol-free").recommended).toBeGreaterThan(item(withoutChildren, "dinner-alcohol-free").recommended);
  });

  it("applies summer adjustments", () => {
    const spring = calculateWeddingDrinks(input({ season: "var" }, {
      dinner: { whiteWine: true, redWine: true },
      party: { mineralWater: true }
    }));
    const summer = calculateWeddingDrinks(input({ season: "sommer" }, {
      dinner: { whiteWine: true, redWine: true },
      party: { mineralWater: true }
    }));

    expect(item(summer, "mineral-water").recommended).toBeGreaterThan(item(spring, "mineral-water").recommended);
    expect(item(summer, "dinner-white-wine").recommended).toBeGreaterThanOrEqual(item(spring, "dinner-white-wine").recommended);
    expect(item(summer, "dinner-red-wine").recommended).toBeLessThanOrEqual(item(spring, "dinner-red-wine").recommended);
  });

  it("applies winter adjustments", () => {
    const spring = calculateWeddingDrinks(input({ season: "var" }, {
      dinner: { whiteWine: true, redWine: true },
      party: { coffee: true }
    }));
    const winter = calculateWeddingDrinks(input({ season: "vinter" }, {
      dinner: { whiteWine: true, redWine: true },
      party: { coffee: true }
    }));

    expect(item(winter, "coffee").recommended).toBeGreaterThan(item(spring, "coffee").recommended);
    expect(item(winter, "dinner-red-wine").recommended).toBeGreaterThanOrEqual(item(spring, "dinner-red-wine").recommended);
    expect(item(winter, "dinner-white-wine").recommended).toBeLessThanOrEqual(item(spring, "dinner-white-wine").recommended);
  });

  it("uses lower quantities for nøkternt consumption", () => {
    const normal = calculateWeddingDrinks(input({ consumptionLevel: "normalt" }, {
      party: { beer: true }
    }));
    const low = calculateWeddingDrinks(input({ consumptionLevel: "nokternt" }, {
      party: { beer: true }
    }));

    expect(item(low, "party-beer").recommended).toBeLessThan(item(normal, "party-beer").recommended);
  });

  it("uses higher quantities for romslig consumption", () => {
    const normal = calculateWeddingDrinks(input({ consumptionLevel: "normalt" }, {
      party: { beer: true }
    }));
    const roomy = calculateWeddingDrinks(input({ consumptionLevel: "romslig" }, {
      party: { beer: true }
    }));

    expect(item(roomy, "party-beer").recommended).toBeGreaterThan(item(normal, "party-beer").recommended);
  });

  it("puts all party units into the only selected party drink", () => {
    const result = calculateWeddingDrinks(input({}, {
      party: { cider: true }
    }));

    expect(item(result, "party-cider").recommended).toBe(163);
    expect(result.items.some((entry) => entry.id === "party-beer")).toBe(false);
  });

  it("splits party units evenly between selected party drinks", () => {
    const result = calculateWeddingDrinks(input({}, {
      party: { beer: true, cider: true }
    }));

    expect(item(result, "party-beer").recommended).toBe(item(result, "party-cider").recommended);
  });

  it("shows safety margin around the recommended amount", () => {
    const result = calculateWeddingDrinks(input({}, {
      welcome: { sparklingWine: true }
    }));
    const sparkling = item(result, "welcome-sparkling");

    expect(sparkling.minimum).toBeLessThanOrEqual(sparkling.recommended);
    expect(sparkling.safety).toBeGreaterThanOrEqual(sparkling.recommended);
  });

  it("rounds bottles up to whole bottles", () => {
    const result = calculateWeddingDrinks(input({ adults: 1 }, {
      welcome: { champagne: true }
    }));

    expect(item(result, "welcome-champagne").recommended).toBe(1);
  });

  it("calculates the Aperol Spritz package", () => {
    const result = calculateWeddingDrinks(input({ adults: 48 }, {
      welcome: { aperolSpritz: true }
    }));

    expect(result.aperolPackage).toEqual({
      drinks: 60,
      proseccoBottles: 8,
      aperolBottles: 6,
      sodaBottles: 2,
      oranges: 8,
      iceBags: 6
    });
  });

  it("builds a CSV shopping list with the required columns", () => {
    const result = calculateWeddingDrinks(input({}, {
      welcome: { sparklingWine: true },
      party: { beer: true }
    }));
    const csv = buildShoppingCsv(result.items);

    expect(csv.split("\n")[0]).toBe("kategori;produkt eller drikketype;minimum;anbefalt mengde;sikkerhetsmargin;pris per enhet;estimert totalpris");
    expect(csv.includes("Velkomst;Musserende vin")).toBe(true);
    expect(csv.includes("Etter middag;Øl til fest")).toBe(true);
  });
});

describe("validation", () => {
  it("does not allow alcohol-free adults to exceed adult guests", () => {
    const errors = validateCalculatorInput({
      ...baseDetails,
      adults: 10,
      nonAlcoholAdults: 11
    });

    expect(errors.nonAlcoholAdults).toBe("Antallet kan ikke være høyere enn antall voksne gjester.");
  });

  it("keeps wine distribution at 100 percent", () => {
    const distribution = normalizeWineDistribution(
      { white: 40, red: 40, rose: 40 },
      { whiteWine: true, redWine: true, roseWine: true }
    );

    expect(distribution.white + distribution.red + distribution.rose).toBe(100);
  });
});

describe("product recommendations", () => {
  it("has unique keys when the same category is used for dinner and party", () => {
    const recommendations = getProductRecommendations(input({}, {
      dinner: { whiteWine: true },
      party: { wine: true }
    }));
    const keys = recommendations.map((group) => `${group.category}-${group.use}`);

    expect(keys.includes("hvitvin-middag")).toBe(true);
    expect(keys.includes("hvitvin-fest")).toBe(true);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
