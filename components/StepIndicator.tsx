"use client";

import { Check } from "lucide-react";

const steps = [
  "Om bryllupet",
  "Velg drikke",
  "Resultat og handleliste"
];

interface StepIndicatorProps {
  currentStep: number;
  onStepChange: (step: number) => void;
}

export function StepIndicator({ currentStep, onStepChange }: StepIndicatorProps) {
  return (
    <nav className="no-print rounded-full border border-white/70 bg-white/85 p-2 shadow-soft backdrop-blur" aria-label="Steg">
      <ol className="grid gap-2 sm:grid-cols-3">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = currentStep === stepNumber;
          const isComplete = currentStep > stepNumber;

          return (
            <li key={step}>
              <button
                type="button"
                onClick={() => onStepChange(stepNumber)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-full px-4 py-2 text-left text-sm font-semibold transition ${
                  isActive
                    ? "bg-rosewood-600 text-white shadow-sm"
                    : "bg-transparent text-ink hover:bg-rosewood-50"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm ${
                    isActive
                      ? "border-white/70 bg-white/20"
                      : isComplete
                        ? "border-rosewood-200 bg-rosewood-100 text-rosewood-700"
                        : "border-stone-200 bg-white text-stone-600"
                  }`}
                >
                  {isComplete ? <Check className="h-4 w-4" aria-hidden="true" /> : stepNumber}
                </span>
                <span>{step}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
