"use client";

import { ArrowRight, BookmarkCheck, Building2, ShieldCheck, Sparkles } from "lucide-react";

interface WelcomeScreenProps {
  hasSavedProfile: boolean;
  savedAllergyCount: number;
  menuCount: number;
  cafeteriaCount: number;
  onStart: () => void;
}

export function WelcomeScreen({
  hasSavedProfile,
  savedAllergyCount,
  menuCount,
  cafeteriaCount,
  onStart,
}: WelcomeScreenProps) {
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-50/90 via-white to-amber-50/80 p-6 shadow-sm sm:p-10">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#9E1B32] shadow-2xs">
            <span>🐯 Korea University Dining</span>
            <span className="text-rose-300">•</span>
            <span>English Guide</span>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-2xl sm:text-3xl">
            <span className="rounded-2xl bg-white px-3 py-1.5 shadow-xs ring-1 ring-stone-100">🍜</span>
            <span className="rounded-2xl bg-white px-3 py-1.5 shadow-xs ring-1 ring-stone-100">🍲</span>
            <span className="rounded-2xl bg-white px-3 py-1.5 shadow-xs ring-1 ring-stone-100">🍱</span>
            <span className="rounded-2xl bg-white px-3 py-1.5 shadow-xs ring-1 ring-stone-100">🥗</span>
          </div>

          <h2 className="mt-5 text-4xl font-black tracking-tight text-stone-900 sm:text-5xl">
            <span className="bg-gradient-to-r from-[#9E1B32] via-[#D9385A] to-[#EA580C] bg-clip-text text-transparent">
              KU:BITE
            </span>
          </h2>

          <p className="mt-2 text-lg font-bold text-stone-800 sm:text-xl">
            Your smart KU cafeteria guide
          </p>

          <p className="mx-auto mt-2.5 max-w-md text-sm text-stone-600">
            5 quick taps for allergy-safe, budget-friendly campus meals—explained clearly in English.
          </p>

          {hasSavedProfile && (
            <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-800">
              <BookmarkCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Saved profile ready ·{" "}
                {savedAllergyCount === 0
                  ? "No allergies"
                  : `${savedAllergyCount} allergen${savedAllergyCount > 1 ? "s" : ""} blocked`}
              </span>
            </div>
          )}

          <div className="mt-7 flex flex-col items-center justify-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#9E1B32] to-[#D9385A] px-9 py-4 text-base font-bold text-white shadow-lg shadow-rose-900/20 transition hover:brightness-105 active:scale-[0.98] sm:w-auto"
            >
              <span>Find my meal</span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-stone-500">
              <span className="rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-stone-200/70">
                ⏱️ 30-sec quiz
              </span>
              <span className="rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-stone-200/70">
                🏫 {cafeteriaCount} campus halls
              </span>
              <span className="rounded-full bg-white/80 px-2.5 py-1 ring-1 ring-stone-200/70">
                🍱 {menuCount} menus
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-2xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">Allergy-First Safety</h3>
          </div>
          <p className="mt-2 text-xs text-stone-600">
            19 allergens blocked strictly before ranking & saved automatically.
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-sky-50/50 p-4 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white shadow-2xs">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">Pick Today&apos;s Halls</h3>
          </div>
          <p className="mt-2 text-xs text-stone-600">
            Choose nearby campus cafeterias, budget tier, and calorie goal.
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-2xs">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">Friendly EN Guides</h3>
          </div>
          <p className="mt-2 text-xs text-stone-600">
            Plain-English dish descriptions + Korean counter name to order easily.
          </p>
        </div>
      </section>
    </div>
  );
}
