"use client";

import type { ConsumptionLevel as ConsumptionLevelType } from "@/types/calculator";

const options: Array<{
  value: ConsumptionLevelType;
  title: string;
  description: string;
}> = [
  {
    value: "nokternt",
    title: "Nøkternt",
    description: "Passer korte bryllup, begrenset servering eller gjester med lavt forbruk."
  },
  {
    value: "normalt",
    title: "Normalt",
    description: "Passer de fleste bryllup."
  },
  {
    value: "romslig",
    title: "Romslig",
    description: "Passer lange fester, fri bar eller når man ønsker ekstra sikkerhetsmargin."
  }
];

interface ConsumptionLevelProps {
  value: ConsumptionLevelType;
  onChange: (value: ConsumptionLevelType) => void;
}

export function ConsumptionLevel({ value, onChange }: ConsumptionLevelProps) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">Ønsket forbruksnivå</legend>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className={`cursor-pointer rounded-2xl border bg-white p-4 transition ${
              value === option.value
                ? "border-rosewood-500 ring-2 ring-rosewood-100"
                : "border-stone-200 hover:border-rosewood-200"
            }`}
          >
            <input
              type="radio"
              name="consumption-level"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="block text-base font-semibold text-ink">{option.title}</span>
            <span className="mt-2 block text-sm leading-6 text-stone-600">{option.description}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
