import type { ConsumptionLevel, MealCourses, Season } from "@/types/calculator";

export const DEFAULT_VALUES = {
  glassesPerBottle: {
    sparkling: 6,
    wine: 5,
    dessertWine: 10,
    alcoholFreeDinner: 5
  },
  welcomeGlassesPerPerson: 1.25,
  dinnerWineGlassesPerAdult: 3,
  mineralWaterLitersPerPerson: 1.25,
  coffeeCupsPerPerson: 1.75,
  coffeeCupLiters: 0.15,
  avecServingsPerBottle: 20,
  consumptionMultipliers: {
    nokternt: 0.8,
    normalt: 1,
    romslig: 1.2
  } satisfies Record<ConsumptionLevel, number>,
  partyUnitsPerPersonPerHour: {
    nokternt: 0.45,
    normalt: 0.65,
    romslig: 0.85
  } satisfies Record<ConsumptionLevel, number>,
  maxPartyUnitsPerPerson: 5,
  courseMultipliers: {
    main: 0.75,
    starterMain: 1,
    starterMainDessert: 1.1
  } satisfies Record<MealCourses, number>,
  dinnerBeerUnitsPerAdult: 0.65,
  dinnerAlcoholFreeGlassesPerPerson: 2,
  dessertWineServingsPerAdult: 0.85,
  avecServingsPerAdult: 0.65,
  alcoholFreeReserveFactor: 0.12,
  partyDistributionDefaults: {
    beer: 25,
    cider: 25,
    wine: 25,
    drinks: 25
  },
  seasonAdjustments: {
    var: {
      mineralWater: 1,
      whiteWine: 1,
      redWine: 1,
      coffee: 1
    },
    sommer: {
      mineralWater: 1.1,
      whiteWine: 1.1,
      redWine: 0.9,
      coffee: 1
    },
    host: {
      mineralWater: 1,
      whiteWine: 1,
      redWine: 1,
      coffee: 1
    },
    vinter: {
      mineralWater: 1,
      whiteWine: 0.95,
      redWine: 1.1,
      coffee: 1.1
    }
  } satisfies Record<Season, {
    mineralWater: number;
    whiteWine: number;
    redWine: number;
    coffee: number;
  }>,
  aperol: {
    proseccoMlPerDrink: 90,
    aperolMlPerDrink: 60,
    sodaMlPerDrink: 30,
    proseccoBottleLiters: 0.75,
    aperolBottleLiters: 0.7,
    sodaBottleLiters: 1.5,
    orangeSlicesPerOrange: 8,
    iceKgPerDrink: 0.18
  },
  glassware: {
    wineGlassesPerWineGuest: 1.35,
    champagneGlassesPerWelcomeGuest: 1.05,
    waterGlassesPerGuest: 1,
    drinkGlassesPerDrinkGuest: 1,
    coffeeCupsPerCoffeeGuest: 1
  },
  ice: {
    bagKg: 2,
    kgPerCocktail: 0.18,
    kgPerGuestForCooling: 0.05,
    summerMultiplier: 1.25
  },
  cooling: {
    bottleSpaceLiters: 1.1,
    canSpaceLiters: 0.35,
    extraCapacityFactor: 1.1
  }
} as const;

export const INITIAL_WEDDING_DETAILS = {
  adults: 70,
  children: 5,
  nonAlcoholAdults: 6,
  hours: 6,
  season: "sommer",
  consumptionLevel: "normalt",
  servingSolution: "self",
  budget: "balansert"
} as const;

export const INITIAL_DRINK_SELECTION = {
  welcome: {
    sparklingWine: true,
    champagne: false,
    aperolSpritz: false,
    alcoholFreeWelcome: true
  },
  dinner: {
    whiteWine: true,
    redWine: true,
    roseWine: false,
    beer: false,
    alcoholFreeDrinks: true,
    dessertWine: false
  },
  party: {
    beer: true,
    cider: false,
    wine: false,
    drinks: false,
    avec: false,
    mineralWater: true,
    coffee: true
  },
  mealCourses: "starterMainDessert",
  wineDistribution: {
    white: 40,
    red: 60,
    rose: 0
  }
} as const;
