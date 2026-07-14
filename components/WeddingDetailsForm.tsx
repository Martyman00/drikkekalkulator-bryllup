"use client";

import { ConsumptionLevel } from "@/components/ConsumptionLevel";
import type {
  BudgetLevel,
  Season,
  ServingSolution,
  ValidationErrors,
  WeddingDetails
} from "@/types/calculator";

interface WeddingDetailsFormProps {
  details: WeddingDetails;
  errors: ValidationErrors;
  onChange: (details: WeddingDetails) => void;
}

function numberValue(value: number) {
  return Number.isFinite(value) ? String(value) : "";
}

function parseNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-2 text-sm font-medium text-rosewood-700">{message}</p>;
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
  error
}: {
  label: string;
  value: number;
  min: number;
  max?: number;
  onChange: (value: number) => void;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={numberValue(value)}
        onChange={(event) => onChange(parseNumber(event.target.value))}
        className={`mt-2 h-12 w-full rounded-xl border bg-white px-4 text-base text-ink outline-none transition focus:ring-4 ${
          error
            ? "border-rosewood-500 focus:ring-rosewood-100"
            : "border-stone-200 focus:border-rosewood-400 focus:ring-rosewood-100"
        }`}
      />
      <FieldError message={error} />
    </label>
  );
}

function SegmentedButtonGroup<T extends string>({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              value === option.value
                ? "border-rosewood-600 bg-rosewood-600 text-white"
                : "border-stone-200 bg-white text-stone-700 hover:border-rosewood-200 hover:bg-rosewood-50"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function WeddingDetailsForm({ details, errors, onChange }: WeddingDetailsFormProps) {
  const update = (patch: Partial<WeddingDetails>) => onChange({ ...details, ...patch });

  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-rosewood-700">Steg 1</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink md:text-4xl">Om bryllupet</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-stone-600">
          Fyll inn det viktigste. Kalkulatoren tåler 0 gjester og gir tydelig beskjed hvis noe må rettes.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <NumberField
          label="Antall voksne gjester"
          value={details.adults}
          min={0}
          onChange={(adults) => update({ adults })}
          error={errors.adults}
        />
        <NumberField
          label="Antall barn"
          value={details.children}
          min={0}
          onChange={(children) => update({ children })}
          error={errors.children}
        />
        <NumberField
          label="Voksne som ikke drikker alkohol"
          value={details.nonAlcoholAdults}
          min={0}
          onChange={(nonAlcoholAdults) => update({ nonAlcoholAdults })}
          error={errors.nonAlcoholAdults}
        />
        <NumberField
          label="Timer med servering eller fest"
          value={details.hours}
          min={1}
          max={15}
          onChange={(hours) => update({ hours })}
          error={errors.hours}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <SegmentedButtonGroup<Season>
          label="Sesong"
          value={details.season}
          onChange={(season) => update({ season })}
          options={[
            { value: "var", label: "Vår" },
            { value: "sommer", label: "Sommer" },
            { value: "host", label: "Høst" },
            { value: "vinter", label: "Vinter" }
          ]}
        />
        <SegmentedButtonGroup<ServingSolution>
          label="Serveringsløsning"
          value={details.servingSolution}
          onChange={(servingSolution) => update({ servingSolution })}
          options={[
            { value: "self", label: "Vi kjøper inn all drikken selv" },
            { value: "venue", label: "Lokalet står for drikken" },
            { value: "combination", label: "Kombinasjonsløsning" }
          ]}
        />
      </div>

      <ConsumptionLevel
        value={details.consumptionLevel}
        onChange={(consumptionLevel) => update({ consumptionLevel })}
      />

      <SegmentedButtonGroup<BudgetLevel>
        label="Budsjettklasse"
        value={details.budget}
        onChange={(budget) => update({ budget })}
        options={[
          { value: "rimelig", label: "Rimelig" },
          { value: "balansert", label: "Balansert" },
          { value: "premium", label: "Premium" }
        ]}
      />
    </section>
  );
}
