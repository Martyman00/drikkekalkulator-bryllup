"use client";

import { normalizeWineDistribution } from "@/lib/calculations";
import type { DrinkSelectionState, WineDistribution as WineDistributionType } from "@/types/calculator";

interface WineDistributionProps {
  dinner: DrinkSelectionState["dinner"];
  distribution: WineDistributionType;
  onChange: (distribution: WineDistributionType) => void;
}

function selectedWineCount(dinner: DrinkSelectionState["dinner"]) {
  return [dinner.whiteWine, dinner.redWine, dinner.roseWine].filter(Boolean).length;
}

export function WineDistribution({ dinner, distribution, onChange }: WineDistributionProps) {
  const normalized = normalizeWineDistribution(distribution, dinner);
  const count = selectedWineCount(dinner);
  const hasWhiteRedPair = dinner.whiteWine && dinner.redWine;
  const whiteRedTotal = normalized.white + normalized.red;
  const whiteShareWithinPair = whiteRedTotal > 0 ? Math.round((normalized.white / whiteRedTotal) * 100) : 40;
  const canAdjustRose = dinner.roseWine && (dinner.whiteWine || dinner.redWine);

  const updateWhiteRed = (balance: number, roseValue = normalized.rose) => {
    const rose = dinner.roseWine ? roseValue : 0;
    const remaining = 100 - rose;
    let white = 0;
    let red = 0;

    if (dinner.whiteWine && dinner.redWine) {
      white = Math.round((remaining * balance) / 100);
      red = remaining - white;
    } else if (dinner.whiteWine) {
      white = remaining;
    } else if (dinner.redWine) {
      red = remaining;
    }

    onChange(normalizeWineDistribution({ white, red, rose }, dinner));
  };

  const updateRose = (rose: number) => {
    updateWhiteRed(whiteShareWithinPair, rose);
  };

  if (count === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-5 text-sm text-stone-600">
        Velg minst én vintype til middag for å justere vinfordelingen.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-ink">Fordeling av vin til middag</h3>
          <p className="mt-1 text-sm text-stone-600">Totalen holdes alltid på 100 prosent.</p>
        </div>
        <span className="rounded-full bg-sage px-3 py-1 text-sm font-semibold text-ink">
          {normalized.white + normalized.red + normalized.rose} %
        </span>
      </div>

      {hasWhiteRedPair ? (
        <label className="mt-5 block">
          <span className="flex justify-between text-sm font-semibold text-ink">
            <span>Hvitvin {normalized.white} %</span>
            <span>Rødvin {normalized.red} %</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={whiteShareWithinPair}
            onChange={(event) => updateWhiteRed(Number(event.target.value))}
            className="mt-3 w-full accent-rosewood-600"
          />
        </label>
      ) : null}

      {canAdjustRose ? (
        <label className="mt-5 block">
          <span className="flex justify-between text-sm font-semibold text-ink">
            <span>Rosévin</span>
            <span>{normalized.rose} %</span>
          </span>
          <input
            type="range"
            min={0}
            max={80}
            value={normalized.rose}
            onChange={(event) => updateRose(Number(event.target.value))}
            className="mt-3 w-full accent-rosewood-600"
          />
        </label>
      ) : null}

      <div className="mt-5 grid gap-2 text-sm text-stone-700 sm:grid-cols-3">
        <div className="rounded-xl bg-porcelain p-3">Hvitvin: <strong>{normalized.white} %</strong></div>
        <div className="rounded-xl bg-porcelain p-3">Rødvin: <strong>{normalized.red} %</strong></div>
        <div className="rounded-xl bg-porcelain p-3">Rosévin: <strong>{normalized.rose} %</strong></div>
      </div>
    </div>
  );
}
