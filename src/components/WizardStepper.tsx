"use client";

import { Check } from "lucide-react";

export interface WizardStepMeta {
  id: number;
  emoji: string;
  shortTitle: string;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  { id: 1, emoji: "🛡️", shortTitle: "Allergies" },
  { id: 2, emoji: "🏫", shortTitle: "Halls" },
  { id: 3, emoji: "💰", shortTitle: "Budget" },
  { id: 4, emoji: "🔥", shortTitle: "Calories" },
  { id: 5, emoji: "✨", shortTitle: "Craving" },
];

interface WizardStepperProps {
  currentStep: number;
  isShowingResults: boolean;
  onSelectStep: (step: number) => void;
}

export function WizardStepper({
  currentStep,
  isShowingResults,
  onSelectStep,
}: WizardStepperProps) {
  return (
    <nav aria-label="Survey Progress" className="mb-5">
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
        {WIZARD_STEPS.map((step) => {
          const isCompleted = isShowingResults || step.id < currentStep;
          const isCurrent = !isShowingResults && step.id === currentStep;
          const canClick = isShowingResults || step.id <= currentStep;

          return (
            <li key={step.id} className="min-w-0">
              <button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onSelectStep(step.id)}
                className={`flex w-full min-w-0 flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-center transition sm:flex-row sm:justify-center sm:gap-2 sm:px-3 sm:py-2.5 ${
                  isCurrent
                    ? "border-[#9E1B32] bg-gradient-to-r from-[#9E1B32] to-[#D9385A] text-white shadow-sm shadow-rose-900/15"
                    : isCompleted
                    ? "border-emerald-200 bg-emerald-50/90 text-emerald-900 hover:border-emerald-300"
                    : "cursor-not-allowed border-stone-200/70 bg-white/60 text-stone-400"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    isCurrent
                      ? "bg-white/20 text-white"
                      : isCompleted
                      ? "bg-emerald-500 text-white"
                      : "bg-stone-100 text-stone-400"
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : step.emoji}
                </span>
                <span className="truncate text-[11px] font-bold sm:text-xs">
                  {step.shortTitle}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
