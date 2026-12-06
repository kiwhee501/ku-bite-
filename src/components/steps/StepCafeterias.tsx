"use client";

import { Building2, Calendar, CheckSquare, Clock, MapPin } from "lucide-react";
import { DAY_OPTIONS, MEAL_PERIOD_OPTIONS } from "@/lib/constants";
import { CafeteriaInfo } from "@/types/cafeteria";

interface StepCafeteriasProps {
  cafeterias: CafeteriaInfo[];
  selectedIds: string[];
  dayFilter: "ALL" | "월" | "화" | "수" | "목" | "금";
  mealPeriodFilter: "ALL" | "BREAKFAST" | "LUNCH" | "DINNER";
  onChangeSelectedIds: (ids: string[]) => void;
  onChangeDayFilter: (day: "ALL" | "월" | "화" | "수" | "목" | "금") => void;
  onChangeMealPeriodFilter: (period: "ALL" | "BREAKFAST" | "LUNCH" | "DINNER") => void;
  onBack: () => void;
  onNext: () => void;
}

function getZoneBadgeStyle(zone: string): string {
  if (zone.includes("Science")) return "bg-sky-100 text-sky-800";
  if (zone.includes("Dorm")) return "bg-violet-100 text-violet-800";
  if (zone.includes("East")) return "bg-amber-100 text-amber-800";
  return "bg-rose-100 text-rose-800";
}

export function StepCafeterias({
  cafeterias,
  selectedIds,
  dayFilter,
  mealPeriodFilter,
  onChangeSelectedIds,
  onChangeDayFilter,
  onChangeMealPeriodFilter,
  onBack,
  onNext,
}: StepCafeteriasProps) {
  const toggleCafeteria = (id: string) => {
    const exists = selectedIds.includes(id);
    const next = exists
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    onChangeSelectedIds(next);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800">
              <Building2 className="h-3.5 w-3.5" />
              Step 2 · Campus Halls
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-stone-900">
              Where can you eat today?
            </h2>
            <p className="mt-1 text-xs font-medium text-stone-500">
              Tap all dining buildings you can walk to right now.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeSelectedIds(cafeterias.map((c) => c.cafeteria_id))}
              className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              All
            </button>
            <button
              type="button"
              onClick={() => onChangeSelectedIds([])}
              className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-600 hover:bg-stone-50"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {cafeterias.map((caf) => {
            const selected = selectedIds.includes(caf.cafeteria_id);
            return (
              <button
                key={caf.cafeteria_id}
                type="button"
                onClick={() => toggleCafeteria(caf.cafeteria_id)}
                aria-pressed={selected}
                className={`flex w-full min-w-0 flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  selected
                    ? "border-[#9E1B32] bg-rose-50/40 ring-2 ring-[#9E1B32]/15"
                    : "border-stone-200 bg-white hover:border-sky-200 hover:bg-stone-50"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex max-w-full flex-wrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getZoneBadgeStyle(
                        caf.campus_zone
                      )}`}
                    >
                      {caf.campus_zone.replace(" Campus", "")}
                    </span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        selected
                          ? "bg-[#9E1B32] text-white"
                          : "border border-stone-300 bg-white text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                  </div>

                  <h3 className="mt-2.5 break-words text-base font-extrabold text-stone-900">
                    {caf.short_name_en}
                  </h3>
                  <p className="break-words text-xs font-medium text-stone-500">
                    {caf.cafeteria_name}
                  </p>
                </div>

                <div className="mt-3 min-w-0 space-y-1.5 border-t border-stone-100 pt-2.5 text-xs text-stone-600">
                  <div className="flex min-w-0 items-start gap-1.5">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                    <span className="min-w-0 flex-1 break-words">{caf.location_en}</span>
                  </div>
                  <div className="flex min-w-0 items-start gap-1.5">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <span className="min-w-0 flex-1 break-words text-[11px] leading-relaxed text-stone-500">
                      {caf.hours_en}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-sky-600" />
          <h3 className="text-base font-extrabold text-stone-900">
            Schedule Filter <span className="text-xs font-medium text-stone-400">(Optional)</span>
          </h3>
        </div>

        <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-600">Day</label>
            <div className="flex flex-wrap gap-1.5">
              {DAY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeDayFilter(opt.value)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    dayFilter === opt.value
                      ? "border-sky-600 bg-sky-600 text-white"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-stone-600">Meal Time</label>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeMealPeriodFilter(opt.value)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    mealPeriodFilter === opt.value
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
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
          Next: Budget →
        </button>
      </div>
    </div>
  );
}
