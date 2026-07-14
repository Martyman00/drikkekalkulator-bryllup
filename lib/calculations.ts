import { DEFAULT_VALUES } from "@/lib/defaultValues";
import type {
  CalculatorInput,
  CalculationResult,
  DrinkSelectionState,
  GuidanceResult,
  PriceSettings,
  QuantityResult,
  QuantityUnit,
  ValidationErrors,
  WeddingDetails,
  WineDistribution
} from "@/types/calculator";

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const finiteOrZero = (value: number) => Number.isFinite(value) ? value : 0;

const wholeCount = (value: number) => Math.max(0, Math.floor(finiteOrZero(value)));

const roundOne = (value: number) => Math.round(value * 10) / 10;

const ceilWhole = (value: number) => Math.ceil(Math.max(0, finiteOrZero(value)));

function normalizeAmount(value: number, unit: QuantityUnit) {
  if (unit === "liter") {
    return roundOne(Math.max(0, finiteOrZero(value)));
  }
  return ceilWhole(value);
}

function makeItem(params: {
  id: string;
  category: string;
  product: string;
  rawAmount: number;
  unit: QuantityUnit;
  unitPrice: number;
  note?: string;
}): QuantityResult {
  const minimum = normalizeAmount(params.rawAmount * 0.9, params.unit);
  const recommended = normalizeAmount(params.rawAmount, params.unit);
  const safety = normalizeAmount(params.rawAmount * 1.1, params.unit);

  return {
    id: params.id,
    category: params.category,
    product: params.product,
    unit: params.unit,
    minimum,
    recommended,
    safety,
    unitPrice: params.unitPrice,
    estimatedPrice: Math.round(recommended * params.unitPrice),
    note: params.note
  };
}

export function validateCalculatorInput(details: WeddingDetails): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!Number.isFinite(details.adults) || details.adults < 0) {
    errors.adults = "Skriv inn 0 eller et positivt antall voksne.";
  }
  if (!Number.isFinite(details.children) || details.children < 0) {
    errors.children = "Skriv inn 0 eller et positivt antall barn.";
  }
  if (!Number.isFinite(details.nonAlcoholAdults) || details.nonAlcoholAdults < 0) {
    errors.nonAlcoholAdults = "Skriv inn 0 eller et positivt antall voksne som ikke drikker alkohol.";
  } else if (Number.isFinite(details.adults) && details.nonAlcoholAdults > details.adults) {
    errors.nonAlcoholAdults = "Antallet kan ikke være høyere enn antall voksne gjester.";
  }
  if (!Number.isFinite(details.hours) || details.hours < 1 || details.hours > 15) {
    errors.hours = "Serveringstid må være mellom 1 og 15 timer.";
  }

  return errors;
}

function sanitizeDetails(details: WeddingDetails) {
  const adults = wholeCount(details.adults);
  const children = wholeCount(details.children);
  const nonAlcoholAdults = clamp(wholeCount(details.nonAlcoholAdults), 0, adults);
  const hours = clamp(finiteOrZero(details.hours), 1, 15);

  return {
    adults,
    children,
    nonAlcoholAdults,
    alcoholicAdults: Math.max(0, adults - nonAlcoholAdults),
    totalGuests: adults + children,
    hours
  };
}

function selectedCount(values: boolean[]) {
  return values.filter(Boolean).length;
}

export function normalizeWineDistribution(
  distribution: WineDistribution,
  dinner: Pick<DrinkSelectionState["dinner"], "whiteWine" | "redWine" | "roseWine">
): WineDistribution {
  const selected = {
    white: dinner.whiteWine,
    red: dinner.redWine,
    rose: dinner.roseWine
  };

  const selectedKeys = Object.entries(selected)
    .filter(([, isSelected]) => isSelected)
    .map(([key]) => key as keyof WineDistribution);

  if (selectedKeys.length === 0) {
    return { white: 0, red: 0, rose: 0 };
  }
  if (selectedKeys.length === 1) {
    return {
      white: selectedKeys[0] === "white" ? 100 : 0,
      red: selectedKeys[0] === "red" ? 100 : 0,
      rose: selectedKeys[0] === "rose" ? 100 : 0
    };
  }

  const raw = {
    white: selected.white ? Math.max(0, finiteOrZero(distribution.white)) : 0,
    red: selected.red ? Math.max(0, finiteOrZero(distribution.red)) : 0,
    rose: selected.rose ? Math.max(0, finiteOrZero(distribution.rose)) : 0
  };
  const rawTotal = raw.white + raw.red + raw.rose;

  if (rawTotal <= 0) {
    const equal = Math.floor(100 / selectedKeys.length);
    const result: WineDistribution = { white: 0, red: 0, rose: 0 };
    selectedKeys.forEach((key, index) => {
      result[key] = index === selectedKeys.length - 1
        ? 100 - equal * (selectedKeys.length - 1)
        : equal;
    });
    return result;
  }

  const white = selected.white ? Math.round((raw.white / rawTotal) * 100) : 0;
  const red = selected.red ? Math.round((raw.red / rawTotal) * 100) : 0;
  const roseBase = selected.rose ? Math.round((raw.rose / rawTotal) * 100) : 0;
  const roundedTotal = white + red + roseBase;
  const result: WineDistribution = { white, red, rose: roseBase };
  const lastSelected = selectedKeys[selectedKeys.length - 1];
  result[lastSelected] = clamp(result[lastSelected] + (100 - roundedTotal), 0, 100);

  return result;
}

function addIfSelected(items: QuantityResult[], condition: boolean, item: QuantityResult) {
  if (condition) {
    items.push(item);
  }
}

function calculateCoolingLiters(items: QuantityResult[]) {
  const bottles = items
    .filter((item) => item.unit === "flasker")
    .reduce((sum, item) => sum + item.safety, 0);
  const cans = items
    .filter((item) => item.unit === "enheter")
    .reduce((sum, item) => sum + item.safety, 0);
  const liters = items
    .filter((item) => item.unit === "liter")
    .reduce((sum, item) => sum + item.safety, 0);

  return ceilWhole((
    bottles * DEFAULT_VALUES.cooling.bottleSpaceLiters
    + cans * DEFAULT_VALUES.cooling.canSpaceLiters
    + liters
  ) * DEFAULT_VALUES.cooling.extraCapacityFactor);
}

function buildRecommendation(input: CalculatorInput, result: {
  adults: number;
  children: number;
  alcoholicAdults: number;
  nonAlcoholAdults: number;
}) {
  const seasonText = {
    var: "vårbryllup",
    sommer: "sommerbryllup",
    host: "høstbryllup",
    vinter: "vinterbryllup"
  }[input.details.season];

  const seasonAdvice = {
    var: "Beregningen bruker standardfordeling for vårsesongen.",
    sommer: "Vi legger inn litt ekstra mineralvann og hvitvin for varme dager.",
    host: "Beregningen holder en balansert fordeling som passer godt til høstsesongen.",
    vinter: "Vi legger inn litt ekstra rødvin og kaffe for en kaldere ramme."
  }[input.details.season];

  const alcoholFreeText = result.nonAlcoholAdults > 0 || result.children > 0
    ? "Alkoholfri drikke er beregnet for barn, alkoholfrie voksne og en liten reserve."
    : "Alkoholfri reserve er holdt moderat siden dere ikke har lagt inn barn eller alkoholfrie voksne.";

  return `Dere har valgt et ${seasonText} med ${result.adults} voksne, ${result.children} barn og ${input.details.hours} timer servering. ${seasonAdvice} Handlelisten viser anbefalt mengde og en sikkerhetsmargin på 10 prosent. ${alcoholFreeText}`;
}

export function calculateWeddingDrinks(input: CalculatorInput): CalculationResult {
  const validationErrors = validateCalculatorInput(input.details);
  const guests = sanitizeDetails(input.details);
  const prices: PriceSettings = input.prices;
  const items: QuantityResult[] = [];
  const multiplier = DEFAULT_VALUES.consumptionMultipliers[input.details.consumptionLevel];
  const seasonAdjustments = DEFAULT_VALUES.seasonAdjustments[input.details.season];
  const courseMultiplier = DEFAULT_VALUES.courseMultipliers[input.drinks.mealCourses];
  const alcoholFreeGuests = guests.nonAlcoholAdults
    + guests.children
    + guests.alcoholicAdults * DEFAULT_VALUES.alcoholFreeReserveFactor;

  const welcomeAlcoholicChoices = selectedCount([
    input.drinks.welcome.sparklingWine,
    input.drinks.welcome.champagne,
    input.drinks.welcome.aperolSpritz
  ]);
  const welcomeAlcoholicDrinks = guests.alcoholicAdults
    * DEFAULT_VALUES.welcomeGlassesPerPerson
    * multiplier;
  const welcomeShare = welcomeAlcoholicChoices > 0 ? welcomeAlcoholicDrinks / welcomeAlcoholicChoices : 0;

  addIfSelected(items, input.drinks.welcome.sparklingWine, makeItem({
    id: "welcome-sparkling",
    category: "Velkomst",
    product: "Musserende vin",
    rawAmount: welcomeShare / DEFAULT_VALUES.glassesPerBottle.sparkling,
    unit: "flasker",
    unitPrice: prices.sparklingWine
  }));

  addIfSelected(items, input.drinks.welcome.champagne, makeItem({
    id: "welcome-champagne",
    category: "Velkomst",
    product: "Champagne",
    rawAmount: welcomeShare / DEFAULT_VALUES.glassesPerBottle.sparkling,
    unit: "flasker",
    unitPrice: prices.champagne
  }));

  let aperolPackage: CalculationResult["aperolPackage"];
  if (input.drinks.welcome.aperolSpritz) {
    const drinks = welcomeShare;
    const proseccoLiters = drinks * DEFAULT_VALUES.aperol.proseccoMlPerDrink / 1000;
    const aperolLiters = drinks * DEFAULT_VALUES.aperol.aperolMlPerDrink / 1000;
    const sodaLiters = drinks * DEFAULT_VALUES.aperol.sodaMlPerDrink / 1000;
    const iceKg = drinks * DEFAULT_VALUES.aperol.iceKgPerDrink;

    aperolPackage = {
      drinks: ceilWhole(drinks),
      proseccoBottles: ceilWhole(proseccoLiters / DEFAULT_VALUES.aperol.proseccoBottleLiters),
      aperolBottles: ceilWhole(aperolLiters / DEFAULT_VALUES.aperol.aperolBottleLiters),
      sodaBottles: ceilWhole(sodaLiters / DEFAULT_VALUES.aperol.sodaBottleLiters),
      oranges: ceilWhole(drinks / DEFAULT_VALUES.aperol.orangeSlicesPerOrange),
      iceBags: ceilWhole(iceKg / DEFAULT_VALUES.ice.bagKg)
    };

    items.push(makeItem({
      id: "aperol-prosecco",
      category: "Aperol Spritz",
      product: "Prosecco til Aperol Spritz",
      rawAmount: proseccoLiters / DEFAULT_VALUES.aperol.proseccoBottleLiters,
      unit: "flasker",
      unitPrice: prices.sparklingWine,
      note: `${ceilWhole(drinks)} drinker`
    }));
    items.push(makeItem({
      id: "aperol-aperol",
      category: "Aperol Spritz",
      product: "Aperol",
      rawAmount: aperolLiters / DEFAULT_VALUES.aperol.aperolBottleLiters,
      unit: "flasker",
      unitPrice: prices.aperol
    }));
    items.push(makeItem({
      id: "aperol-soda",
      category: "Aperol Spritz",
      product: "Soda",
      rawAmount: sodaLiters / DEFAULT_VALUES.aperol.sodaBottleLiters,
      unit: "flasker",
      unitPrice: prices.soda
    }));
    items.push(makeItem({
      id: "aperol-oranges",
      category: "Aperol Spritz",
      product: "Appelsiner",
      rawAmount: drinks / DEFAULT_VALUES.aperol.orangeSlicesPerOrange,
      unit: "stk",
      unitPrice: prices.orange
    }));
    items.push(makeItem({
      id: "aperol-ice",
      category: "Aperol Spritz",
      product: "Is til Aperol Spritz",
      rawAmount: iceKg / DEFAULT_VALUES.ice.bagKg,
      unit: "poser",
      unitPrice: prices.ice,
      note: `${roundOne(iceKg)} kg`
    }));
  }

  addIfSelected(items, input.drinks.welcome.alcoholFreeWelcome, makeItem({
    id: "welcome-alcohol-free",
    category: "Velkomst",
    product: "Alkoholfri velkomstdrink",
    rawAmount: (alcoholFreeGuests * DEFAULT_VALUES.welcomeGlassesPerPerson) / DEFAULT_VALUES.glassesPerBottle.sparkling,
    unit: "flasker",
    unitPrice: prices.alcoholFreeSparkling
  }));

  const normalizedWineDistribution = normalizeWineDistribution(input.drinks.wineDistribution, input.drinks.dinner);
  const dinnerWineGlasses = guests.alcoholicAdults
    * DEFAULT_VALUES.dinnerWineGlassesPerAdult
    * multiplier
    * courseMultiplier;

  addIfSelected(items, input.drinks.dinner.whiteWine, makeItem({
    id: "dinner-white-wine",
    category: "Middag",
    product: "Hvitvin",
    rawAmount: (dinnerWineGlasses * normalizedWineDistribution.white / 100)
      / DEFAULT_VALUES.glassesPerBottle.wine
      * seasonAdjustments.whiteWine,
    unit: "flasker",
    unitPrice: prices.whiteWine,
    note: `${normalizedWineDistribution.white} prosent av middagsvinen`
  }));

  addIfSelected(items, input.drinks.dinner.redWine, makeItem({
    id: "dinner-red-wine",
    category: "Middag",
    product: "Rødvin",
    rawAmount: (dinnerWineGlasses * normalizedWineDistribution.red / 100)
      / DEFAULT_VALUES.glassesPerBottle.wine
      * seasonAdjustments.redWine,
    unit: "flasker",
    unitPrice: prices.redWine,
    note: `${normalizedWineDistribution.red} prosent av middagsvinen`
  }));

  addIfSelected(items, input.drinks.dinner.roseWine, makeItem({
    id: "dinner-rose-wine",
    category: "Middag",
    product: "Rosévin",
    rawAmount: (dinnerWineGlasses * normalizedWineDistribution.rose / 100)
      / DEFAULT_VALUES.glassesPerBottle.wine,
    unit: "flasker",
    unitPrice: prices.roseWine,
    note: `${normalizedWineDistribution.rose} prosent av middagsvinen`
  }));

  addIfSelected(items, input.drinks.dinner.beer, makeItem({
    id: "dinner-beer",
    category: "Middag",
    product: "Øl til middag",
    rawAmount: guests.alcoholicAdults * DEFAULT_VALUES.dinnerBeerUnitsPerAdult * multiplier,
    unit: "enheter",
    unitPrice: prices.beer
  }));

  addIfSelected(items, input.drinks.dinner.alcoholFreeDrinks, makeItem({
    id: "dinner-alcohol-free",
    category: "Middag",
    product: "Alkoholfri matdrikke",
    rawAmount: (alcoholFreeGuests * DEFAULT_VALUES.dinnerAlcoholFreeGlassesPerPerson * courseMultiplier)
      / DEFAULT_VALUES.glassesPerBottle.alcoholFreeDinner,
    unit: "flasker",
    unitPrice: prices.alcoholFreeDinner
  }));

  addIfSelected(items, input.drinks.dinner.dessertWine, makeItem({
    id: "dinner-dessert-wine",
    category: "Middag",
    product: "Dessertvin",
    rawAmount: (guests.alcoholicAdults * DEFAULT_VALUES.dessertWineServingsPerAdult * multiplier)
      / DEFAULT_VALUES.glassesPerBottle.dessertWine,
    unit: "flasker",
    unitPrice: prices.dessertWine
  }));

  const partyChoices = [
    input.drinks.party.beer,
    input.drinks.party.cider,
    input.drinks.party.wine,
    input.drinks.party.drinks
  ];
  const partyChoiceCount = selectedCount(partyChoices);
  const partyUnitsPerPerson = Math.min(
    input.details.hours * DEFAULT_VALUES.partyUnitsPerPersonPerHour[input.details.consumptionLevel],
    DEFAULT_VALUES.maxPartyUnitsPerPerson
  );
  const totalPartyUnits = guests.alcoholicAdults * partyUnitsPerPerson;
  const partyShare = partyChoiceCount > 0 ? totalPartyUnits / partyChoiceCount : 0;

  addIfSelected(items, input.drinks.party.beer, makeItem({
    id: "party-beer",
    category: "Etter middag",
    product: "Øl til fest",
    rawAmount: partyShare,
    unit: "enheter",
    unitPrice: prices.beer
  }));

  addIfSelected(items, input.drinks.party.cider, makeItem({
    id: "party-cider",
    category: "Etter middag",
    product: "Cider",
    rawAmount: partyShare,
    unit: "enheter",
    unitPrice: prices.cider
  }));

  addIfSelected(items, input.drinks.party.wine, makeItem({
    id: "party-wine",
    category: "Etter middag",
    product: "Vin til fest",
    rawAmount: partyShare / DEFAULT_VALUES.glassesPerBottle.wine,
    unit: "flasker",
    unitPrice: Math.round((prices.whiteWine + prices.redWine) / 2),
    note: "Fordeles som enkel festvin"
  }));

  addIfSelected(items, input.drinks.party.drinks, makeItem({
    id: "party-drinks",
    category: "Etter middag",
    product: "Drinker",
    rawAmount: partyShare,
    unit: "enheter",
    unitPrice: prices.drink
  }));

  addIfSelected(items, input.drinks.party.avec, makeItem({
    id: "party-avec",
    category: "Etter middag",
    product: "Avec",
    rawAmount: (guests.alcoholicAdults * DEFAULT_VALUES.avecServingsPerAdult * multiplier)
      / DEFAULT_VALUES.avecServingsPerBottle,
    unit: "flasker",
    unitPrice: prices.avec,
    note: `${DEFAULT_VALUES.avecServingsPerBottle} serveringer per flaske`
  }));

  const needsMineralWater = input.drinks.party.mineralWater || input.drinks.dinner.alcoholFreeDrinks;
  addIfSelected(items, needsMineralWater, makeItem({
    id: "mineral-water",
    category: "Alkoholfritt",
    product: "Mineralvann og vann",
    rawAmount: guests.totalGuests
      * DEFAULT_VALUES.mineralWaterLitersPerPerson
      * seasonAdjustments.mineralWater,
    unit: "liter",
    unitPrice: prices.mineralWater
  }));

  addIfSelected(items, input.drinks.party.coffee, makeItem({
    id: "coffee",
    category: "Etter middag",
    product: "Kaffe",
    rawAmount: guests.totalGuests
      * DEFAULT_VALUES.coffeeCupsPerPerson
      * DEFAULT_VALUES.coffeeCupLiters
      * seasonAdjustments.coffee,
    unit: "liter",
    unitPrice: prices.coffee,
    note: `${DEFAULT_VALUES.coffeeCupsPerPerson} kopper per person`
  }));

  const partyDrinkUnits = input.drinks.party.drinks ? partyShare : 0;
  const cocktailIceKg = partyDrinkUnits * DEFAULT_VALUES.ice.kgPerCocktail;
  const generalCoolingIceKg = needsMineralWater
    ? guests.totalGuests * DEFAULT_VALUES.ice.kgPerGuestForCooling
    : 0;
  const summerIceMultiplier = input.details.season === "sommer"
    ? DEFAULT_VALUES.ice.summerMultiplier
    : 1;
  const standaloneIceKg = (cocktailIceKg + generalCoolingIceKg) * summerIceMultiplier;

  addIfSelected(items, standaloneIceKg > 0, makeItem({
    id: "ice-general",
    category: "Kjøling og is",
    product: "Is",
    rawAmount: standaloneIceKg / DEFAULT_VALUES.ice.bagKg,
    unit: "poser",
    unitPrice: prices.ice,
    note: `${roundOne(standaloneIceKg)} kg veiledende`
  }));

  const hasWine = input.drinks.dinner.whiteWine
    || input.drinks.dinner.redWine
    || input.drinks.dinner.roseWine
    || input.drinks.party.wine;
  const hasChampagneGlassNeed = input.drinks.welcome.sparklingWine
    || input.drinks.welcome.champagne
    || input.drinks.welcome.alcoholFreeWelcome;
  const hasDrinkGlassNeed = input.drinks.welcome.aperolSpritz || input.drinks.party.drinks;
  const totalIceBags = items
    .filter((item) => item.unit === "poser" && item.product.toLowerCase().includes("is"))
    .reduce((sum, item) => sum + item.safety, 0);

  const guidance: GuidanceResult = {
    wineGlasses: hasWine ? ceilWhole(guests.alcoholicAdults * DEFAULT_VALUES.glassware.wineGlassesPerWineGuest) : 0,
    champagneGlasses: hasChampagneGlassNeed ? ceilWhole(guests.totalGuests * DEFAULT_VALUES.glassware.champagneGlassesPerWelcomeGuest) : 0,
    waterGlasses: needsMineralWater ? ceilWhole(guests.totalGuests * DEFAULT_VALUES.glassware.waterGlassesPerGuest) : 0,
    drinkGlasses: hasDrinkGlassNeed ? ceilWhole(guests.alcoholicAdults * DEFAULT_VALUES.glassware.drinkGlassesPerDrinkGuest) : 0,
    coffeeCups: input.drinks.party.coffee ? ceilWhole(guests.totalGuests * DEFAULT_VALUES.glassware.coffeeCupsPerCoffeeGuest) : 0,
    iceBags: totalIceBags,
    iceKg: roundOne(totalIceBags * DEFAULT_VALUES.ice.bagKg),
    coolingLiters: calculateCoolingLiters(items)
  };

  const totalEstimatedPrice = items.reduce((sum, item) => sum + item.estimatedPrice, 0);

  return {
    guests: {
      totalGuests: guests.totalGuests,
      adults: guests.adults,
      children: guests.children,
      alcoholicAdults: guests.alcoholicAdults,
      nonAlcoholAdults: guests.nonAlcoholAdults
    },
    recommendation: buildRecommendation(input, guests),
    items,
    guidance,
    aperolPackage,
    totalEstimatedPrice,
    costPerGuest: guests.totalGuests > 0 ? Math.round(totalEstimatedPrice / guests.totalGuests) : 0,
    wineDistribution: normalizedWineDistribution,
    validationErrors
  };
}
