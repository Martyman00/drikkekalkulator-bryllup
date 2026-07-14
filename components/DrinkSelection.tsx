"use client";

import { Wine, Coffee, Martini, Beer, GlassWater, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { WineDistribution } from "@/components/WineDistribution";
import { normalizeWineDistribution } from "@/lib/calculations";
import type { DrinkSelectionState, MealCourses } from "@/types/calculator";

interface DrinkSelectionProps {
  drinks: DrinkSelectionState;
  onChange: (drinks: DrinkSelectionState) => void;
}

type DrinkGroup = "welcome" | "dinner" | "party";

const courseOptions: Array<{ value: MealCourses; label: string }> = [
  { value: "main", label: "Kun hovedrett" },
  { value: "starterMain", label: "Forrett og hovedrett" },
  { value: "starterMainDessert", label: "Forrett, hovedrett og dessert" }
];

function Toggle({
  checked,
  label,
  onChange
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex min-h-12 items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
        checked
          ? "border-rosewood-500 bg-rosewood-50 text-rosewood-800 ring-2 ring-rosewood-100"
          : "border-stone-200 bg-white text-stone-700 hover:border-rosewood-200"
      }`}
      aria-pressed={checked}
    >
      <span>{label}</span>
      <span
        className={`h-5 w-9 rounded-full p-0.5 transition ${
          checked ? "bg-rosewood-600" : "bg-stone-300"
        }`}
        aria-hidden="true"
      >
        <span
          className={`block h-4 w-4 rounded-full bg-white transition ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}

function Section({
  icon,
  title,
  children
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-stone-200 bg-white/90 p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rosewood-50 text-rosewood-700">
          {icon}
        </span>
        <h3 className="text-xl font-semibold text-ink">{title}</h3>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function DrinkSelection({ drinks, onChange }: DrinkSelectionProps) {
  const updateGroup = <TGroup extends DrinkGroup, TKey extends keyof DrinkSelectionState[TGroup]>(
    group: TGroup,
    key: TKey,
    checked: boolean
  ) => {
    const next = {
      ...drinks,
      [group]: {
        ...drinks[group],
        [key]: checked
      }
    };

    if (group === "dinner") {
      const dinner = next.dinner;
      let wineDistribution = drinks.wineDistribution;

      if (key === "roseWine" && checked && wineDistribution.rose === 0) {
        wineDistribution = { white: 34, red: 51, rose: 15 };
      }
      if (key === "roseWine" && !checked) {
        wineDistribution = { ...wineDistribution, rose: 0 };
      }

      onChange({
        ...next,
        wineDistribution: normalizeWineDistribution(wineDistribution, dinner)
      });
      return;
    }

    onChange(next);
  };

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-rosewood-700">Steg 2</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink md:text-4xl">Velg drikke</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">
          Skru av og på det dere ønsker å servere. Resultatet oppdateres automatisk.
        </p>
      </div>

      <Section icon={<Sparkles className="h-5 w-5" aria-hidden="true" />} title="Velkomst">
        <Toggle checked={drinks.welcome.sparklingWine} label="Musserende vin" onChange={(checked) => updateGroup("welcome", "sparklingWine", checked)} />
        <Toggle checked={drinks.welcome.champagne} label="Champagne" onChange={(checked) => updateGroup("welcome", "champagne", checked)} />
        <Toggle checked={drinks.welcome.aperolSpritz} label="Aperol Spritz" onChange={(checked) => updateGroup("welcome", "aperolSpritz", checked)} />
        <Toggle checked={drinks.welcome.alcoholFreeWelcome} label="Alkoholfri velkomstdrink" onChange={(checked) => updateGroup("welcome", "alcoholFreeWelcome", checked)} />
      </Section>

      <Section icon={<Wine className="h-5 w-5" aria-hidden="true" />} title="Til middag">
        <Toggle checked={drinks.dinner.whiteWine} label="Hvitvin" onChange={(checked) => updateGroup("dinner", "whiteWine", checked)} />
        <Toggle checked={drinks.dinner.redWine} label="Rødvin" onChange={(checked) => updateGroup("dinner", "redWine", checked)} />
        <Toggle checked={drinks.dinner.roseWine} label="Rosévin" onChange={(checked) => updateGroup("dinner", "roseWine", checked)} />
        <Toggle checked={drinks.dinner.beer} label="Øl" onChange={(checked) => updateGroup("dinner", "beer", checked)} />
        <Toggle checked={drinks.dinner.alcoholFreeDrinks} label="Alkoholfri drikke" onChange={(checked) => updateGroup("dinner", "alcoholFreeDrinks", checked)} />
        <Toggle checked={drinks.dinner.dessertWine} label="Dessertvin" onChange={(checked) => updateGroup("dinner", "dessertWine", checked)} />
      </Section>

      <fieldset>
        <legend className="text-sm font-semibold text-ink">Antall retter</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {courseOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange({ ...drinks, mealCourses: option.value })}
              className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                drinks.mealCourses === option.value
                  ? "border-rosewood-600 bg-rosewood-600 text-white"
                  : "border-stone-200 bg-white text-stone-700 hover:border-rosewood-200 hover:bg-rosewood-50"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <WineDistribution
        dinner={drinks.dinner}
        distribution={drinks.wineDistribution}
        onChange={(wineDistribution) => onChange({ ...drinks, wineDistribution })}
      />

      <Section icon={<Beer className="h-5 w-5" aria-hidden="true" />} title="Etter middagen">
        <Toggle checked={drinks.party.beer} label="Øl" onChange={(checked) => updateGroup("party", "beer", checked)} />
        <Toggle checked={drinks.party.cider} label="Cider" onChange={(checked) => updateGroup("party", "cider", checked)} />
        <Toggle checked={drinks.party.wine} label="Vin" onChange={(checked) => updateGroup("party", "wine", checked)} />
        <Toggle checked={drinks.party.drinks} label="Drinker" onChange={(checked) => updateGroup("party", "drinks", checked)} />
        <Toggle checked={drinks.party.avec} label="Avec" onChange={(checked) => updateGroup("party", "avec", checked)} />
        <Toggle checked={drinks.party.mineralWater} label="Mineralvann" onChange={(checked) => updateGroup("party", "mineralWater", checked)} />
        <Toggle checked={drinks.party.coffee} label="Kaffe" onChange={(checked) => updateGroup("party", "coffee", checked)} />
        <div className="hidden sm:block" aria-hidden="true" />
      </Section>

      <div className="grid gap-3 rounded-2xl bg-porcelain p-4 text-sm text-stone-700 sm:grid-cols-3">
        <div className="flex items-center gap-2"><Martini className="h-4 w-4 text-rosewood-700" /> Alkohol beregnes kun for voksne som drikker.</div>
        <div className="flex items-center gap-2"><GlassWater className="h-4 w-4 text-rosewood-700" /> Alkoholfritt inkluderer barn og reserve.</div>
        <div className="flex items-center gap-2"><Coffee className="h-4 w-4 text-rosewood-700" /> Kaffe og is er veiledende.</div>
      </div>
    </section>
  );
}
