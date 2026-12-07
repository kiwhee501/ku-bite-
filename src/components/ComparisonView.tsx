"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Flame,
  Info,
  MapPin,
  Scale,
  ShieldAlert,
  Trash2,
  Utensils,
  Wallet,
} from "lucide-react";
import { ALLERGEN_KO_TO_EMOJI, ALLERGEN_KO_TO_EN } from "@/lib/constants";
import { getMenuComparisonFields } from "@/lib/comparison";
import { RecommendedMenu } from "@/types/cafeteria";

interface ComparisonViewProps {
  selectedMenus: RecommendedMenu[];
  userAllergies: string[];
  comparisonChangeNotice: string | null;
  onDismissNotice: () => void;
  onRemoveMenu: (menuId: string) => void;
  onBackToCards: () => void;
}

export function ComparisonView({
  selectedMenus,
  userAllergies,
  comparisonChangeNotice,
  onDismissNotice,
  onRemoveMenu,
  onBackToCards,
}: ComparisonViewProps) {
  const fieldsList = selectedMenus.map((item) => getMenuComparisonFields(item));
  const userAllergyTags = userAllergies.map((ko) => ({
    ko,
    en: ALLERGEN_KO_TO_EN[ko] || ko,
    emoji: ALLERGEN_KO_TO_EMOJI[ko] || "⚠️",
  }));

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-[#9E1B32]">
              <Scale className="h-3.5 w-3.5" />
              Menu Comparison
            </span>
            <h2 className="mt-2 text-xl font-black text-stone-900">
              Comparing {selectedMenus.length} Menu{selectedMenus.length === 1 ? "" : "s"}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Side-by-side overview using recorded KU cafeteria data.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToCards}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-[#9E1B32] transition hover:bg-rose-100 sm:self-start"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Recommendations
          </button>
        </div>

        {/* User's Separate Allergy Selection Context */}
        <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50/80 p-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-stone-800">
              🛡️ Your Excluded Allergies:
            </span>
            {userAllergyTags.length === 0 ? (
              <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-stone-600 ring-1 ring-stone-200">
                None selected
              </span>
            ) : (
              userAllergyTags.map((al) => (
                <span
                  key={al.ko}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-800"
                >
                  <span>{al.emoji}</span>
                  <span>{al.en}</span>
                </span>
              ))
            )}
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-[11px] text-stone-600">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>
              Your personal allergy filter above is separate from each dish&apos;s recorded
              allergens below. Recorded lists may be estimated or incomplete—no dish is guaranteed
              &ldquo;allergy-free&rdquo;; confirm severe allergies with cafeteria staff.
            </span>
          </p>
        </div>

        {comparisonChangeNotice && (
          <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900 sm:flex-row sm:items-center sm:justify-between">
            <span>ℹ️ {comparisonChangeNotice}</span>
            <button
              type="button"
              onClick={onDismissNotice}
              className="shrink-0 self-start rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Empty or Fewer-than-2 Warning */}
      {selectedMenus.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <div className="text-3xl">⚖️</div>
          <h3 className="mt-2 text-lg font-extrabold text-stone-900">
            No menus selected for comparison
          </h3>
          <p className="mt-1 text-xs text-stone-600">
            Return to the recommendation cards and select at least two menus to compare side by
            side.
          </p>
          <button
            type="button"
            onClick={onBackToCards}
            className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-[#9E1B32] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7A1224]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Recommendations
          </button>
        </div>
      ) : (
        <>
          {selectedMenus.length < 2 && (
            <div className="flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-semibold text-amber-900 sm:flex-row sm:items-center sm:justify-between">
              <span>
                ⚠️ Select at least two menus to compare side by side. You currently have 1 menu
                selected.
              </span>
              <button
                type="button"
                onClick={onBackToCards}
                className="shrink-0 self-start rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
              >
                Add Another Menu
              </button>
            </div>
          )}

          {/* Horizontal Scrollable Side-by-Side Table */}
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
            <div className="border-b border-stone-100 bg-stone-50/70 px-4 py-2 text-[11px] font-medium text-stone-500 sm:hidden">
              👉 Swipe horizontally to compare all selected columns
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-rose-50/60">
                    <th
                      scope="col"
                      className="sticky left-0 z-10 w-36 bg-rose-50/95 px-4 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#9E1B32] backdrop-blur sm:w-44"
                    >
                      Details
                    </th>
                    {fieldsList.map((f) => (
                      <th
                        key={f.menuId}
                        scope="col"
                        className="min-w-[200px] border-l border-stone-200/80 px-4 py-3.5 align-top"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-stone-500 ring-1 ring-stone-200">
                            {f.menuId}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveMenu(f.menuId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] font-bold text-rose-700 transition hover:bg-rose-50"
                            aria-label={`Remove ${f.menuNameEn} from comparison`}
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-200">
                  {/* 1. Menu Name in English */}
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-white px-4 py-3.5 align-top text-xs font-extrabold text-stone-700"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Utensils className="h-3.5 w-3.5 text-[#9E1B32]" />
                        Menu Name
                      </span>
                    </th>
                    {fieldsList.map((f) => (
                      <td
                        key={`${f.menuId}-name`}
                        className="border-l border-stone-100 px-4 py-3.5 align-top"
                      >
                        <div className="text-sm font-extrabold text-stone-900">
                          {f.menuNameEn}
                        </div>
                        {f.menuNameKo && (
                          <div className="mt-1 inline-block rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                            {f.menuNameKo}
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* 2. Cafeteria Name */}
                  <tr className="bg-stone-50/40">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-stone-50/95 px-4 py-3.5 align-top text-xs font-extrabold text-stone-700"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-sky-600" />
                        Cafeteria
                      </span>
                    </th>
                    {fieldsList.map((f) => (
                      <td
                        key={`${f.menuId}-caf`}
                        className="border-l border-stone-100 px-4 py-3.5 align-top"
                      >
                        <div className="font-bold text-stone-900">{f.cafeteriaName}</div>
                        <div className="mt-0.5 text-xs text-stone-500">{f.location}</div>
                      </td>
                    ))}
                  </tr>

                  {/* 3. Price in KRW */}
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-white px-4 py-3.5 align-top text-xs font-extrabold text-stone-700"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 text-amber-600" />
                        Price (KRW)
                      </span>
                    </th>
                    {fieldsList.map((f) => (
                      <td
                        key={`${f.menuId}-price`}
                        className="border-l border-stone-100 px-4 py-3.5 align-top"
                      >
                        <div
                          className={`text-sm font-extrabold ${
                            f.price.isUnavailable ? "text-stone-500" : "text-stone-900"
                          }`}
                        >
                          {f.price.display}
                        </div>
                        <span
                          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            f.price.isUnavailable
                              ? "bg-stone-100 text-stone-600"
                              : f.price.isEstimated
                              ? "bg-amber-100 text-amber-900"
                              : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {f.price.badge}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* 4. Estimated Calories */}
                  <tr className="bg-stone-50/40">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-stone-50/95 px-4 py-3.5 align-top text-xs font-extrabold text-stone-700"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Flame className="h-3.5 w-3.5 text-orange-500" />
                        Calories
                      </span>
                    </th>
                    {fieldsList.map((f) => (
                      <td
                        key={`${f.menuId}-cal`}
                        className="border-l border-stone-100 px-4 py-3.5 align-top"
                      >
                        <div
                          className={`text-sm font-extrabold ${
                            f.calories.isUnavailable ? "text-stone-500" : "text-stone-900"
                          }`}
                        >
                          {f.calories.display}
                        </div>
                        <span
                          className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            f.calories.isUnavailable
                              ? "bg-stone-100 text-stone-600"
                              : "bg-orange-100 text-orange-800"
                          }`}
                        >
                          {f.calories.badge}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* 5. Recorded Allergy Information */}
                  <tr>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-white px-4 py-3.5 align-top text-xs font-extrabold text-stone-700"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                        Recorded Allergens
                      </span>
                    </th>
                    {fieldsList.map((f) => (
                      <td
                        key={`${f.menuId}-allergens`}
                        className="border-l border-stone-100 px-4 py-3.5 align-top"
                      >
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            f.allergy.needsConfirmation
                              ? "bg-amber-100 text-amber-900"
                              : "bg-sky-100 text-sky-800"
                          }`}
                        >
                          {f.allergy.needsConfirmation ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <Info className="h-3 w-3" />
                          )}
                          {f.allergy.statusLabel}
                        </span>

                        <p className="mt-1.5 text-[11px] leading-snug text-stone-500">
                          {f.allergy.statusDetail}
                        </p>

                        <div className="mt-2.5 space-y-1.5 text-[11px]">
                          {f.allergy.confirmedItems.length > 0 && (
                            <div>
                              <span className="font-bold text-stone-700">Confirmed: </span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {f.allergy.confirmedItems.map((a) => (
                                  <span
                                    key={`c-${a.ko}`}
                                    className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 font-semibold text-sky-900 ring-1 ring-sky-200"
                                  >
                                    <span>{a.emoji}</span>
                                    <span>{a.en}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {f.allergy.estimatedItems.length > 0 && (
                            <div>
                              <span className="font-bold text-stone-700">
                                Recipe-estimated:{" "}
                              </span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {f.allergy.estimatedItems.map((a) => (
                                  <span
                                    key={`e-${a.ko}`}
                                    className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-900 ring-1 ring-amber-200"
                                  >
                                    <span>{a.emoji}</span>
                                    <span>{a.en}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {f.allergy.confirmedItems.length === 0 &&
                            f.allergy.estimatedItems.length === 0 && (
                              <p className="font-medium text-stone-600">
                                {f.allergy.emptyRecordedText}
                              </p>
                            )}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
