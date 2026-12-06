"use client";

import { Wallet } from "lucide-react";
import { BUDGET_OPTIONS } from "@/lib/constants";
import { BudgetCategory } from "@/types/cafeteria";

interface StepBudgetProps {
  value: BudgetCategory | "ANY";
  onChange: (value: BudgetCategory | "ANY") => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepBudget({ value, onChange, onBack, onNext }: StepBudgetProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-amber-100 bg-white p-5 shadow-sm sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
          <Wallet className="h-3.5 w-3.5" />
          Step 3 · Price Range
        </span>
        <h2 className="mt-2.5 text-xl font-extrabold text-stone-900">
          What&apos;s your budget today?
        </h2>
        <p className="mt-1 text-xs font-medium text-stone-500">
          Meals within or below your budget earn top scores.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {BUDGET_OPTIONS.map((opt) => {
            const selected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange(opt.value)}
                aria-pressed={selected}
                className={`flex w-full min-w-0 items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                  selected
                    ? "border-amber-500 bg-amber-50/70 ring-2 ring-amber-500/20"
                    : "border-stone-200 bg-white hover:border-amber-200 hover:bg-amber-50/20"
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100/80 text-2xl">
                  {opt.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-sm font-extrabold text-stone-900 sm:text-base">
                      {opt.label}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        selected
                          ? "bg-amber-500 text-white"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {opt.range}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">{opt.hint}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="rounded-2xl bg-gradient-to-r from-[#9E1B32] to-[#D9385A] px-7 py-3 text-sm font-bold text-white shadow-md shadow-rose-900/15 transition hover:brightness-105"
        >
          Next: Calories →
        </button>
      </div>
    </div>
  );
}
