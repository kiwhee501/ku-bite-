"use client";

import { Flame } from "lucide-react";
import { CALORIE_OPTIONS } from "@/lib/constants";
import { CalorieCategory } from "@/types/cafeteria";

interface StepCaloriesProps {
  value: CalorieCategory | "ANY";
  onChange: (value: CalorieCategory | "ANY") => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepCalories({ value, onChange, onBack, onNext }: StepCaloriesProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
          <Flame className="h-3.5 w-3.5" />
          Step 4 · Portion Size
        </span>
        <h2 className="mt-2.5 text-xl font-extrabold text-stone-900">
          Pick your calorie target
        </h2>
        <p className="mt-1 text-xs font-medium text-stone-500">
          All menu calories are estimated per serving.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CALORIE_OPTIONS.map((opt) => {
            const selected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange(opt.value)}
                aria-pressed={selected}
                className={`flex w-full min-w-0 items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                  selected
                    ? "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20"
                    : "border-stone-200 bg-white hover:border-orange-200 hover:bg-orange-50/20"
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100/80 text-2xl">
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
                          ? "bg-orange-500 text-white"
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
          Next: Today&apos;s Craving →
        </button>
      </div>
    </div>
  );
}
