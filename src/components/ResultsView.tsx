"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  ChevronDown,
  ChevronUp,
  Cpu,
  Flame,
  Info,
  MapPin,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import { ALLERGEN_KO_TO_EMOJI, ALLERGEN_KO_TO_EN } from "@/lib/constants";
import {
  MenuItem,
  RecommendationApiResponse,
  RecommendedMenu,
} from "@/types/cafeteria";

interface ResultsViewProps {
  data: RecommendationApiResponse;
  onEditSurvey: (step?: number) => void;
  onRerun: () => void;
}

function getFoodCategoryBadge(menu: MenuItem): { emoji: string; label: string } {
  const text = `${menu.menu_name_en} ${menu.corner ?? ""}`.toLowerCase();
  if (/salad|샐러드/.test(text)) return { emoji: "🥗", label: "Salad & Light" };
  if (/noodle|ramen|udon|pasta|jjamppong|면|우동|라면|짬뽕|자장|수제비/.test(text)) {
    return { emoji: "🍜", label: "Noodles" };
  }
  if (/soup|stew|jjigae|porridge|국|탕|찌개|죽/.test(text)) {
    return { emoji: "🍲", label: "Soup & Stew" };
  }
  if (/cutlet|katsu|steak|pork|chicken|돈까스|돈가스|스테이크|치킨|탕수육/.test(text)) {
    return { emoji: "🍤", label: "Grill & Cutlet" };
  }
  if (/breakfast|조식|아침/.test(text) || menu.meal_period === "BREAKFAST") {
    return { emoji: "🍳", label: "Breakfast" };
  }
  if (/rice|bibimbap|cup|bowl|밥|덮밥|비빔밥|카레/.test(text)) {
    return { emoji: "🍚", label: "Rice & Bowl" };
  }
  return { emoji: "🍱", label: "Campus Meal" };
}

function formatMealPeriod(period: MenuItem["meal_period"]): string {
  if (period === "BREAKFAST") return "🌅 Breakfast";
  if (period === "LUNCH") return "☀️ Lunch";
  if (period === "DINNER") return "🌙 Dinner";
  return "🕒 Flexible";
}

function RecommendationCard({
  item,
  rank,
  highlight = false,
}: {
  item: RecommendedMenu;
  rank: number;
  highlight?: boolean;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const { menu, cafeteria, score } = item;
  const foodType = getFoodCategoryBadge(menu);
  const allergenBadges = (menu.allergens || []).map((ko) => ({
    ko,
    en: ALLERGEN_KO_TO_EN[ko] || ko,
    emoji: ALLERGEN_KO_TO_EMOJI[ko] || "⚠️",
  }));

  const isTopOne = highlight && rank === 1;

  return (
    <article
      className={`relative overflow-hidden rounded-3xl border bg-white p-5 shadow-sm transition ${
        isTopOne
          ? "border-[#9E1B32]/40 ring-2 ring-[#9E1B32]/15"
          : "border-stone-200/90"
      }`}
    >
      {isTopOne && (
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#9E1B32] via-[#E85D75] to-[#F59E0B]" />
      )}

      {/* Top Rank & Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
              isTopOne
                ? "bg-gradient-to-r from-[#9E1B32] to-[#D9385A] text-white shadow-2xs"
                : rank <= 3
                ? "bg-stone-900 text-white"
                : "bg-stone-100 text-stone-700"
            }`}
          >
            {isTopOne ? "🏆 #1 Top Pick" : `#${rank} ${rank <= 3 ? "Recommended" : "Match"}`}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            {score.total}% Fit
          </span>
        </div>

        {menu.allergen_status === "CONFIRMED" ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200">
            ✅ Allergens Verified
          </span>
        ) : menu.allergen_status === "UNKNOWN" ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
            <AlertTriangle className="h-3 w-3" />
            Allergens Unverified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
            <Info className="h-3 w-3" />
            {menu.allergen_status === "MIXED" ? "Verified + Est." : "Recipe Est."}
          </span>
        )}
      </div>

      {/* Dish Title & Korean Counter Tag */}
      <div className="mt-3.5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-xl font-black tracking-tight text-stone-900 sm:text-2xl">
            {foodType.emoji} {menu.menu_name_en}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-[#9E1B32]">
              🗣️ Order: {menu.menu_name_ko}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-800">
              <Utensils className="h-3 w-3" />
              {foodType.label}
            </span>
            <span className="inline-flex items-center rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">
              {formatMealPeriod(menu.meal_period)}
            </span>
          </div>
        </div>
      </div>

      {/* 4-Pill Key Info Grid: Price, Calories, Location, Allergens */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-2.5 py-2.5 sm:px-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
            <Wallet className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Price
            </div>
            <div className="truncate text-sm font-extrabold text-stone-900">
              ₩{menu.price_krw.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-orange-200/80 bg-orange-50/70 px-2.5 py-2.5 sm:px-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
            <Flame className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-orange-700">
              Calories
            </div>
            <div className="truncate text-sm font-extrabold text-stone-900">
              ~{menu.calories_kcal} kcal
            </div>
          </div>
        </div>

        <div className="col-span-2 flex min-w-0 items-center gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/70 px-2.5 py-2.5 sm:col-span-1 sm:px-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white">
            <MapPin className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
              Location
            </div>
            <div className="truncate text-xs font-extrabold text-stone-900">
              {cafeteria?.short_name_en || menu.cafeteria_name}
            </div>
          </div>
        </div>
      </div>

      {/* Short English Description */}
      <p className="mt-3.5 text-sm leading-relaxed text-stone-700">
        {item.friendlyDescriptionEn}
      </p>

      {/* AI Personalized Reason */}
      {item.aiReason && (
        <div className="mt-3 rounded-2xl border border-violet-200 bg-violet-50/60 p-3">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-violet-800">
            <Sparkles className="h-3.5 w-3.5" />
            AI Pick Note
          </p>
          <p className="mt-1 text-xs leading-relaxed text-stone-700">{item.aiReason}</p>
          {item.orderingTip && (
            <p className="mt-1 text-[11px] font-semibold text-violet-900">
              💡 {item.orderingTip}
            </p>
          )}
        </div>
      )}

      {/* Match Badges + Dish Allergen Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {item.matchReasons.map((reason) => (
          <span
            key={reason}
            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70"
          >
            ✓ {reason}
          </span>
        ))}
        {allergenBadges.slice(0, 4).map((al) => (
          <span
            key={al.ko}
            className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600"
          >
            <span>{al.emoji}</span>
            <span>{al.en}</span>
          </span>
        ))}
        {allergenBadges.length > 4 && (
          <span className="rounded-full bg-stone-100 px-2 py-1 text-[11px] font-semibold text-stone-500">
            +{allergenBadges.length - 4} more
          </span>
        )}
      </div>

      {/* Compact Safety Warnings */}
      {item.safetyWarnings.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.safetyWarnings.map((warn, idx) => (
            <div
              key={`${warn.type}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium ${
                warn.type === "unknown_allergen_status"
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{warn.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Expandable Details */}
      <div className="mt-3 border-t border-stone-100 pt-2.5">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 hover:text-[#9E1B32]"
        >
          <Tag className="h-3.5 w-3.5" />
          {showDetails ? (
            <>
              Hide details <ChevronUp className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Location details, allergens & score <ChevronDown className="h-3.5 w-3.5" />
            </>
          )}
        </button>

        {showDetails && (
          <div className="mt-2.5 space-y-2 rounded-2xl bg-stone-50 p-3.5 text-xs text-stone-600">
            <div className="grid grid-cols-2 gap-2 font-semibold sm:grid-cols-4">
              <div className="rounded-lg bg-white px-2.5 py-1.5">💰 Budget: {score.budget}/30</div>
              <div className="rounded-lg bg-white px-2.5 py-1.5">🔥 Cal: {score.calories}/25</div>
              <div className="rounded-lg bg-white px-2.5 py-1.5">💜 Pref: {score.preferences}/25</div>
              <div className="rounded-lg bg-white px-2.5 py-1.5">✨ Mood: {score.cravingAndQuery}/20</div>
            </div>
            <div>
              <strong>📍 Exact Spot:</strong> {cafeteria?.location_en || menu.location}
              {menu.corner ? ` · Corner: ${menu.corner}` : ""}
            </div>
            <div>
              <strong>⚠️ Dish Allergens:</strong>{" "}
              {allergenBadges.length > 0
                ? allergenBadges.map((a) => `${a.emoji} ${a.en}`).join(", ")
                : "None listed"}
            </div>
            {menu.meal_components.length > 0 && (
              <div>
                <strong>🍱 Tray Items (KO):</strong> {menu.meal_components.join(" · ")}
              </div>
            )}
            {cafeteria?.hours_en && (
              <div>
                <strong>🕒 Hours:</strong> {cafeteria.hours_en}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export function ResultsView({ data, onEditSurvey, onRerun }: ResultsViewProps) {
  const [showExcludedModal, setShowExcludedModal] = useState(false);

  return (
    <div className="space-y-5">
      {/* Compact Colorful Hero Summary */}
      <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {data.mode === "hybrid_ai" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-3.5 py-1 text-xs font-bold text-white shadow-2xs">
                <Bot className="h-3.5 w-3.5" />
                Hybrid AI ({data.geminiModel || "Gemini"})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-1 text-xs font-bold text-white shadow-2xs">
                <Cpu className="h-3.5 w-3.5" />
                Smart Match Engine
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEditSurvey(5)}
              className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-800 hover:bg-violet-100"
            >
              ✨ New Craving
            </button>
            <button
              type="button"
              onClick={() => onEditSurvey(1)}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Edit All
            </button>
            <button
              type="button"
              onClick={onRerun}
              className="rounded-xl bg-[#9E1B32] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#7A1224]"
            >
              ↻ Refresh
            </button>
          </div>
        </div>

        <p className="mt-3 text-sm font-bold text-stone-800">{data.summaryBanner}</p>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-2.5">
          <div className="min-w-0 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-2.5 sm:p-3">
            <div className="text-lg font-black text-emerald-700 sm:text-xl">
              {data.datasetMeta.safeCandidateCount}
            </div>
            <div className="text-[10px] font-bold text-emerald-900 sm:text-[11px]">
              ✅ Safe
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowExcludedModal(true)}
            className="min-w-0 rounded-2xl border border-rose-200 bg-rose-50/70 p-2.5 text-left transition hover:bg-rose-100/70 sm:p-3"
          >
            <div className="text-lg font-black text-rose-700 sm:text-xl">
              {data.datasetMeta.excludedByAllergyCount}
            </div>
            <div className="text-[10px] font-bold text-rose-900 underline decoration-rose-300 sm:text-[11px]">
              🛡️ Blocked →
            </div>
          </button>

          <div className="min-w-0 rounded-2xl border border-sky-200 bg-sky-50/70 p-2.5 sm:p-3">
            <div className="text-lg font-black text-sky-700 sm:text-xl">
              {data.datasetMeta.cafeteriaFilteredCount}
            </div>
            <div className="text-[10px] font-bold text-sky-900 sm:text-[11px]">
              🏫 Menus
            </div>
          </div>
        </div>
      </div>

      {/* Compact Safety Reminder Pill */}
      <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs font-medium text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
        <span>
          Calories & recipe-inferred allergens are estimates—please confirm severe allergies at the
          counter.
        </span>
      </div>

      {/* Top 3 Recommendations */}
      {data.topRecommendations.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <div className="text-3xl">🍽️</div>
          <h3 className="mt-2 text-lg font-extrabold text-stone-900">
            No safe menus matched all filters
          </h3>
          <p className="mt-1 text-xs text-stone-600">
            Try adding more cafeterias or relaxing budget/calorie limits.
          </p>
          <button
            type="button"
            onClick={() => onEditSurvey(2)}
            className="mt-4 rounded-2xl bg-[#9E1B32] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#7A1224]"
          >
            Adjust Filters
          </button>
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-stone-900">✨ Top 3 Picks for You</h2>
            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-[#9E1B32]">
              Best Overall
            </span>
          </div>
          <div className="space-y-4">
            {data.topRecommendations.map((item, idx) => (
              <RecommendationCard
                key={item.menu.menu_id}
                item={item}
                rank={idx + 1}
                highlight
              />
            ))}
          </div>
        </section>
      )}

      {/* Other Matches */}
      {data.otherMatches.length > 0 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-stone-800">
              🍽️ More Safe Options ({data.otherMatches.length})
            </h2>
          </div>
          <div className="grid gap-3.5">
            {data.otherMatches.map((item, idx) => (
              <RecommendationCard key={item.menu.menu_id} item={item} rank={idx + 4} />
            ))}
          </div>
        </section>
      )}

      {/* Excluded by Allergy Modal */}
      {showExcludedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[80vh] w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
              <div>
                <h3 className="text-base font-extrabold text-stone-900">
                  🛡️ Blocked by Allergy Filter ({data.excludedByAllergy.length})
                </h3>
                <p className="text-xs text-stone-500">
                  Removed strictly before ranking.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowExcludedModal(false)}
                className="rounded-xl p-1.5 text-stone-500 hover:bg-stone-100"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-5">
              {data.excludedByAllergy.length === 0 ? (
                <p className="text-sm text-stone-600">No dishes were blocked by allergies.</p>
              ) : (
                <ul className="space-y-2.5">
                  {data.excludedByAllergy.map((ex) => (
                    <li
                      key={ex.menu_id}
                      className="rounded-2xl border border-stone-200 bg-stone-50 p-3 text-xs"
                    >
                      <div className="flex flex-col items-start justify-between gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                        <span className="break-words font-bold text-stone-900">
                          {ex.menu_name_en}{" "}
                          <span className="font-normal text-stone-500">({ex.menu_name_ko})</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-800">
                          {ex.matchedSource === "confirmed" ? "Confirmed" : "Est."}:{" "}
                          {ex.matchedAllergens.join(", ")}
                        </span>
                      </div>
                      <p className="mt-1 text-stone-500">🏫 {ex.cafeteria_name_en}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
