"use client";

import { Snowflake, Wine, GlassWater, Coffee, Martini, CupSoda } from "lucide-react";
import type { ReactNode } from "react";
import { ResultCard } from "@/components/ResultCard";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { CalculationResult } from "@/types/calculator";

interface CalculationSummaryProps {
  result: CalculationResult;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <dt className="text-sm text-stone-600">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold text-ink">{value}</dd>
    </div>
  );
}

function GuidanceItem({
  icon,
  label,
  value
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rosewood-50 text-rosewood-700">
        {icon}
      </span>
      <div>
        <p className="text-sm text-stone-600">{label}</p>
        <p className="font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}

export function CalculationSummary({ result }: CalculationSummaryProps) {
  return (
    <section className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-rosewood-700">Steg 3</p>
        <h2 className="mt-2 text-3xl font-semibold text-ink md:text-4xl">Resultat og handleliste</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-stone-700">{result.recommendation}</p>
      </div>

      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Totalt antall gjester" value={result.guests.totalGuests} />
        <Stat label="Voksne som drikker alkohol" value={result.guests.alcoholicAdults} />
        <Stat label="Alkoholfrie voksne" value={result.guests.nonAlcoholAdults} />
        <Stat label="Barn" value={result.guests.children} />
        <Stat label="Kostnad per gjest" value={formatCurrency(result.costPerGuest)} />
      </dl>

      <div className="rounded-3xl bg-rosewood-600 p-5 text-white shadow-soft md:p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-white/75">Estimert totalpris</p>
        <p className="mt-2 text-4xl font-semibold">{formatCurrency(result.totalEstimatedPrice)}</p>
        <p className="mt-2 text-sm text-white/80">Basert på anbefalt mengde og prisene som er satt i kalkulatoren.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {result.items.map((item) => (
          <ResultCard key={item.id} item={item} />
        ))}
      </div>

      <section className="rounded-3xl bg-porcelain p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-semibold text-ink">Glass, is og kjøling</h3>
            <p className="mt-2 text-sm text-stone-600">Tallene er veiledende og bør tilpasses lokale, serveringsform og vaskemuligheter.</p>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-stone-700">Veiledende</span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <GuidanceItem icon={<Wine className="h-5 w-5" />} label="Vinglass" value={`${result.guidance.wineGlasses} stk`} />
          <GuidanceItem icon={<CupSoda className="h-5 w-5" />} label="Champagneglass" value={`${result.guidance.champagneGlasses} stk`} />
          <GuidanceItem icon={<GlassWater className="h-5 w-5" />} label="Vannglass" value={`${result.guidance.waterGlasses} stk`} />
          <GuidanceItem icon={<Martini className="h-5 w-5" />} label="Drinkglass" value={`${result.guidance.drinkGlasses} stk`} />
          <GuidanceItem icon={<Coffee className="h-5 w-5" />} label="Kaffekopper" value={`${result.guidance.coffeeCups} stk`} />
          <GuidanceItem icon={<Snowflake className="h-5 w-5" />} label="Is" value={`${result.guidance.iceBags} poser / ${formatNumber(result.guidance.iceKg)} kg`} />
          <GuidanceItem icon={<Snowflake className="h-5 w-5" />} label="Kjølekapasitet" value={`ca. ${result.guidance.coolingLiters} liter`} />
        </div>
      </section>

      {result.aperolPackage ? (
        <section className="rounded-3xl border border-rosewood-100 bg-white p-5 md:p-6">
          <h3 className="text-2xl font-semibold text-ink">Aperol Spritz-pakke</h3>
          <p className="mt-2 text-sm text-stone-600">
            Beregnet etter 90 ml prosecco, 60 ml Aperol, 30 ml soda, appelsinskive og is per drink.
          </p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Stat label="Antall drinker" value={result.aperolPackage.drinks} />
            <Stat label="Prosecco" value={`${result.aperolPackage.proseccoBottles} flasker`} />
            <Stat label="Aperol" value={`${result.aperolPackage.aperolBottles} flasker`} />
            <Stat label="Soda" value={`${result.aperolPackage.sodaBottles} flasker`} />
            <Stat label="Appelsiner" value={`${result.aperolPackage.oranges} stk`} />
          </dl>
        </section>
      ) : null}
    </section>
  );
}
