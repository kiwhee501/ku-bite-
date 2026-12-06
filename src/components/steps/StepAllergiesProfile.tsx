"use client";

import { AlertTriangle, BookmarkCheck, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { ALLERGEN_OPTIONS, BASE_PREFERENCE_OPTIONS } from "@/lib/constants";
import { AllergenStrictness, SavedDietaryProfile } from "@/types/cafeteria";

interface StepAllergiesProfileProps {
  profile: SavedDietaryProfile;
  hasSavedProfile: boolean;
  onChange: (next: SavedDietaryProfile) => void;
  onResetProfile: () => void;
  onNext: () => void;
}

const CATEGORIES = [
  { name: "Common", badgeClass: "text-rose-700 bg-rose-50" },
  { name: "Nuts & Grains", badgeClass: "text-amber-700 bg-amber-50" },
  { name: "Meat & Seafood", badgeClass: "text-sky-700 bg-sky-50" },
  { name: "Produce & Other", badgeClass: "text-emerald-700 bg-emerald-50" },
] as const;

export function StepAllergiesProfile({
  profile,
  hasSavedProfile,
  onChange,
  onResetProfile,
  onNext,
}: StepAllergiesProfileProps) {
  const toggleAllergy = (ko: string) => {
    const exists = profile.allergies.includes(ko);
    const nextAllergies = exists
      ? profile.allergies.filter((item) => item !== ko)
      : [...profile.allergies, ko];
    onChange({ ...profile, allergies: nextAllergies });
  };

  const togglePreference = (id: string) => {
    const exists = profile.basePreferences.includes(id);
    const nextPrefs = exists
      ? profile.basePreferences.filter((item) => item !== id)
      : [...profile.basePreferences, id];
    onChange({ ...profile, basePreferences: nextPrefs });
  };

  const setStrictMode = (mode: AllergenStrictness) => {
    onChange({ ...profile, strictAllergenMode: mode });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
              <ShieldAlert className="h-3.5 w-3.5" />
              Step 1 · Allergy Safety Filter
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-stone-900">
              Any food allergies to block?
            </h2>
            <p className="mt-1 text-xs font-medium text-stone-500">
              Selected items are strictly excluded & auto-saved for next time.
            </p>
          </div>

          {hasSavedProfile && (
            <div className="flex shrink-0 items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <BookmarkCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>Saved</span>
              <button
                type="button"
                onClick={onResetProfile}
                title="Clear saved allergies & preferences"
                className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-stone-700 shadow-2xs hover:bg-stone-100"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-stone-50 px-3.5 py-2.5">
          <div className="text-xs font-semibold text-stone-700">
            Blocked:{" "}
            <span className="text-rose-700">
              {profile.allergies.length === 0 ? "None" : `${profile.allergies.length} selected`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChange({ ...profile, allergies: [] })}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              profile.allergies.length === 0
                ? "bg-emerald-500 text-white shadow-2xs"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
            }`}
          >
            ✅ No Allergies
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {CATEGORIES.map((category) => {
            const items = ALLERGEN_OPTIONS.filter((a) => a.category === category.name);
            return (
              <div key={category.name}>
                <span
                  className={`mb-2 inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${category.badgeClass}`}
                >
                  {category.name}
                </span>
                <div className="flex flex-wrap gap-2">
                  {items.map((item) => {
                    const selected = profile.allergies.includes(item.ko);
                    return (
                      <button
                        key={item.ko}
                        type="button"
                        onClick={() => toggleAllergy(item.ko)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-bold transition sm:text-sm ${
                          selected
                            ? "border-rose-500 bg-rose-50 text-rose-800 ring-2 ring-rose-500/20"
                            : "border-stone-200 bg-white text-stone-700 hover:border-rose-200 hover:bg-rose-50/30"
                        }`}
                      >
                        <span className="text-base leading-none">{item.emoji}</span>
                        <span>{item.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {profile.allergies.length > 0 && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Safety Strictness
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setStrictMode("confirmed_and_estimated")}
                className={`rounded-xl border p-3 text-left transition ${
                  profile.strictAllergenMode === "confirmed_and_estimated"
                    ? "border-emerald-500 bg-white ring-2 ring-emerald-500/20"
                    : "border-amber-200 bg-white/70 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Strict Mode (Recommended)
                </div>
                <p className="mt-1 text-[11px] text-stone-600">
                  Block both confirmed & recipe-estimated risks.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setStrictMode("confirmed_only")}
                className={`rounded-xl border p-3 text-left transition ${
                  profile.strictAllergenMode === "confirmed_only"
                    ? "border-amber-500 bg-white ring-2 ring-amber-500/20"
                    : "border-amber-200 bg-white/70 hover:bg-white"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Confirmed-Only Mode
                </div>
                <p className="mt-1 text-[11px] text-stone-600">
                  Block confirmed only; warn on estimated sauces/broths.
                </p>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-stone-900">Usual Food Preferences</h3>
            <p className="text-xs font-medium text-stone-500">
              Optional · Saved automatically for future visits
            </p>
          </div>
          <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">
            {profile.basePreferences.length} picked
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-2">
          {BASE_PREFERENCE_OPTIONS.map((pref) => {
            const selected = profile.basePreferences.includes(pref.id);
            return (
              <button
                key={pref.id}
                type="button"
                onClick={() => togglePreference(pref.id)}
                aria-pressed={selected}
                className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                  selected
                    ? "border-[#9E1B32] bg-rose-50/70 ring-2 ring-[#9E1B32]/15"
                    : "border-stone-200 bg-white hover:border-rose-200 hover:bg-stone-50"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-lg">
                  {pref.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-stone-900 sm:text-sm">
                    {pref.label}
                  </div>
                  <div className="truncate text-[11px] text-stone-500">{pref.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="w-full rounded-2xl bg-gradient-to-r from-[#9E1B32] to-[#D9385A] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-rose-900/15 transition hover:brightness-105 sm:w-auto"
        >
          Next: Choose Cafeterias →
        </button>
      </div>
    </div>
  );
}
