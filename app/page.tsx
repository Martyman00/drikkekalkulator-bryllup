"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Calculator, Heart } from "lucide-react";
import { CalculationSummary } from "@/components/CalculationSummary";
import { DrinkSelection } from "@/components/DrinkSelection";
import { PriceSettings } from "@/components/PriceSettings";
import { ProductRecommendations } from "@/components/ProductRecommendations";
import { ShoppingList } from "@/components/ShoppingList";
import { StepIndicator } from "@/components/StepIndicator";
import { WeddingDetailsForm } from "@/components/WeddingDetailsForm";
import { calculateWeddingDrinks } from "@/lib/calculations";
import { INITIAL_DRINK_SELECTION, INITIAL_WEDDING_DETAILS } from "@/lib/defaultValues";
import { DEFAULT_PRICES } from "@/lib/prices";
import type { CalculatorInput, DrinkSelectionState, WeddingDetails } from "@/types/calculator";

function createInitialDetails(): WeddingDetails {
  return { ...INITIAL_WEDDING_DETAILS };
}

function createInitialDrinkSelection(): DrinkSelectionState {
  return {
    welcome: { ...INITIAL_DRINK_SELECTION.welcome },
    dinner: { ...INITIAL_DRINK_SELECTION.dinner },
    party: { ...INITIAL_DRINK_SELECTION.party },
    mealCourses: INITIAL_DRINK_SELECTION.mealCourses,
    wineDistribution: { ...INITIAL_DRINK_SELECTION.wineDistribution }
  };
}

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const contentRef = useRef<HTMLDivElement>(null);
  const [details, setDetails] = useState<WeddingDetails>(createInitialDetails);
  const [drinks, setDrinks] = useState<DrinkSelectionState>(createInitialDrinkSelection);
  const [prices, setPrices] = useState({ ...DEFAULT_PRICES });

  const input: CalculatorInput = useMemo(() => ({
    details,
    drinks,
    prices
  }), [details, drinks, prices]);

  const result = useMemo(() => calculateWeddingDrinks(input), [input]);
  const hasErrors = Object.keys(result.validationErrors).length > 0;

  const nextStep = () => {
    if (currentStep === 1 && hasErrors) {
      return;
    }
    setCurrentStep((step) => Math.min(3, step + 1));
  };

  const previousStep = () => setCurrentStep((step) => Math.max(1, step - 1));

  useEffect(() => {
    contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentStep]);

  return (
    <main className="min-h-screen bg-linen text-ink">
      <section
        className="relative overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: "url('/images/wedding-drinks-hero.png')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-white/10" aria-hidden="true" />
        <div className="relative mx-auto flex min-h-[390px] max-w-7xl flex-col justify-end px-4 pb-10 pt-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/18 px-4 py-2 text-sm font-semibold backdrop-blur">
              <Heart className="h-4 w-4" aria-hidden="true" />
              Norsk bryllupsplanlegging
            </div>
            <h1 className="mt-5 text-4xl font-semibold tracking-normal md:text-6xl">
              Drikkekalkulator for bryllup
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/90">
              Få anbefalt mengde, pris, glass, is og handleliste på noen få minutter.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-8 max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <StepIndicator currentStep={currentStep} onStepChange={setCurrentStep} />

        <div ref={contentRef} className="mt-6 rounded-[2rem] border border-white/80 bg-white/88 p-5 shadow-soft backdrop-blur md:p-8">
          {currentStep === 1 ? (
            <WeddingDetailsForm
              details={details}
              errors={result.validationErrors}
              onChange={setDetails}
            />
          ) : null}

          {currentStep === 2 ? (
            <DrinkSelection
              drinks={drinks}
              onChange={setDrinks}
            />
          ) : null}

          {currentStep === 3 ? (
            <div className="space-y-8">
              <CalculationSummary result={result} />
              <ShoppingList result={result} />
              <ProductRecommendations input={input} />
              <PriceSettings prices={prices} onChange={setPrices} />
            </div>
          ) : null}

          <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-5">
            <button
              type="button"
              onClick={previousStep}
              disabled={currentStep === 1}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-200 bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-porcelain disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Tilbake
            </button>

            <div className="flex flex-wrap items-center gap-3">
              {hasErrors && currentStep === 1 ? (
                <span className="text-sm font-semibold text-rosewood-700">
                  Rett feltene som er markert før du går videre.
                </span>
              ) : null}
              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={currentStep === 1 && hasErrors}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-rosewood-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rosewood-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Neste <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white transition hover:bg-stone-800"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" /> Endre svar
                </button>
              )}
            </div>
          </div>
        </div>

        <footer className="mt-8 space-y-3 rounded-3xl bg-white/80 p-5 text-sm leading-6 text-stone-600">
          <p>
            Beregningen er veiledende. Faktisk forbruk varierer mellom ulike selskaper.
            Tilpass alltid innkjøpet etter gjestene, serveringsformen og lokalets regler.
          </p>
          <p>
            Alkohol skal kun serveres til personer over lovlig aldersgrense.
            Sørg for ansvarlig servering gjennom hele arrangementet.
          </p>
          <p>
            Kalkulatoren ber ikke om navn, e-post eller andre personopplysninger, og svarene lagres ikke.
          </p>
        </footer>
      </div>
    </main>
  );
}
