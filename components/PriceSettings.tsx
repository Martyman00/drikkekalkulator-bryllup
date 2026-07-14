"use client";

import { RotateCcw } from "lucide-react";
import { DEFAULT_PRICES, PRICE_LABELS, PRICE_ORDER } from "@/lib/prices";
import type { PriceKey, PriceSettings } from "@/types/calculator";

interface PriceSettingsProps {
  prices: PriceSettings;
  onChange: (prices: PriceSettings) => void;
}

export function PriceSettings({ prices, onChange }: PriceSettingsProps) {
  const updatePrice = (key: PriceKey, value: number) => {
    onChange({
      ...prices,
      [key]: Number.isFinite(value) ? Math.max(0, value) : 0
    });
  };

  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold text-ink">Juster priser og standardverdier</h3>
          <p className="mt-2 text-sm text-stone-600">Endre prisene direkte her. Tallene lagres ikke og deles ikke videre.</p>
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_PRICES })}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-porcelain"
        >
          <RotateCcw className="h-4 w-4" /> Tilbakestill
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PRICE_ORDER.map((key) => (
          <label key={key} className="block">
            <span className="text-sm font-semibold text-ink">{PRICE_LABELS[key]}</span>
            <span className="mt-2 flex h-12 items-center rounded-xl border border-stone-200 bg-porcelain px-3 focus-within:border-rosewood-400 focus-within:ring-4 focus-within:ring-rosewood-100">
              <input
                type="number"
                min={0}
                value={prices[key]}
                onChange={(event) => updatePrice(key, Number(event.target.value))}
                className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none"
              />
              <span className="ml-2 text-sm text-stone-500">kr</span>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
