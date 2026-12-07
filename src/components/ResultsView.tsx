"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Flame,
  Info,
  Loader2,
  MapPin,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import { ComparisonView } from "@/components/ComparisonView";
import { ALLERGEN_KO_TO_EMOJI, ALLERGEN_KO_TO_EN } from "@/lib/constants";
import {
  MenuItem,
  RecommendationApiResponse,
  RecommendedMenu,
} from "@/types/cafeteria";

interface ResultsViewProps {
  data: RecommendationApiResponse;
  userAllergies: string[];
  refinementText: string;
  isRefining: boolean;
  refineError: string | null;
  refineSequence: number;
  selectedComparisonIds: string[];
  isComparing: boolean;
  comparisonChangeNotice: string | null;
  onChangeRefinementText: (text: string) => void;
  onRefine: (requestText: string) => void;
  onToggleCompare: (menuId: string) => void;
  onRemoveCompare: (menuId: string) => void;
  onClearCompare: () => void;
  onOpenComparison: () => void;
  onCloseComparison: () => void;
  onDismissComparisonNotice: () => void;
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
  isSelectedForComparison,
  selectedComparisonCount,
  onToggleCompare,
  onOpenComparison,
}: {
  item: RecommendedMenu;
  rank: number;
  highlight?: boolean;
  isSelectedForComparison: boolean;
  selectedComparisonCount: number;
  onToggleCompare: (menuId: string) => void;
  onOpenComparison: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const { menu, cafeteria, score } = item;
  const foodType = getFoodCategoryBadge(menu);
  const isPriceEstimated =
    Array.isArray(menu.estimated_fields) && menu.estimated_fields.includes("price_krw");
  const hasPrice = typeof menu.price_krw === "number" && menu.price_krw > 0;
  const hasCalories = typeof menu.calories_kcal === "number" && menu.calories_kcal > 0;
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
              {isPriceEstimated ? "Estimated price" : "Price"}
            </div>
            <div className="truncate text-sm font-extrabold text-stone-900">
              {hasPrice ? `₩${menu.price_krw.toLocaleString()}` : "Information unavailable"}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-orange-200/80 bg-orange-50/70 px-2.5 py-2.5 sm:px-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
            <Flame className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-orange-700">
              Est. Calories
            </div>
            <div className="truncate text-sm font-extrabold text-stone-900">
              {hasCalories ? `~${menu.calories_kcal} kcal` : "Information unavailable"}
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
                  : warn.type === "unconfirmed_hours"
                  ? "border-sky-200 bg-sky-50 text-sky-900"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              {warn.type === "unconfirmed_hours" ? (
                <Clock className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{warn.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Expandable Details + Comparison Control */}
      <div className="mt-3 border-t border-stone-100 pt-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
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

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleCompare(menu.menu_id)}
              aria-pressed={isSelectedForComparison}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                isSelectedForComparison
                  ? "border-[#9E1B32] bg-[#9E1B32] text-white shadow-2xs"
                  : "border-rose-200 bg-rose-50/70 text-[#9E1B32] hover:bg-rose-100"
              }`}
            >
              {isSelectedForComparison ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added to comparison
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Add to comparison
                </>
              )}
            </button>

            {isSelectedForComparison && selectedComparisonCount >= 2 && (
              <button
                type="button"
                onClick={onOpenComparison}
                className="rounded-xl border border-stone-200 bg-stone-900 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-stone-800"
              >
                Compare →
              </button>
            )}
          </div>
        </div>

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

export function ResultsView({
  data,
  userAllergies,
  refinementText,
  isRefining,
  refineError,
  refineSequence,
  selectedComparisonIds,
  isComparing,
  comparisonChangeNotice,
  onChangeRefinementText,
  onRefine,
  onToggleCompare,
  onRemoveCompare,
  onClearCompare,
  onOpenComparison,
  onCloseComparison,
  onDismissComparisonNotice,
  onEditSurvey,
  onRerun,
}: ResultsViewProps) {
  const [showExcludedModal, setShowExcludedModal] = useState(false);
  const [localValidationError, setLocalValidationError] = useState<string | null>(null);
  const [compareTooFewNotice, setCompareTooFewNotice] = useState(false);
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const refineSectionRef = useRef<HTMLElement>(null);

  const allVisibleMenus = [...data.topRecommendations, ...data.otherMatches];
  const selectedComparisonMenus = selectedComparisonIds
    .map((id) => allVisibleMenus.find((item) => item.menu.menu_id === id))
    .filter((item): item is RecommendedMenu => Boolean(item));

  useEffect(() => {
    if (refineSequence > 0) {
      resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [refineSequence]);

  const handleOpenComparisonClick = () => {
    if (selectedComparisonMenus.length < 2) {
      setCompareTooFewNotice(true);
      return;
    }
    setCompareTooFewNotice(false);
    onOpenComparison();
    resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRefining) return;
    if (!refinementText.trim()) {
      setLocalValidationError(
        'Please enter what you are looking for first (e.g., "I want something warmer, less spicy, and under ₩6,000.").'
      );
      return;
    }
    setLocalValidationError(null);
    onRefine(refinementText.trim());
  };

  if (isComparing) {
    return (
      <div ref={resultsTopRef} className="scroll-mt-20">
        <ComparisonView
          selectedMenus={selectedComparisonMenus}
          userAllergies={userAllergies}
          comparisonChangeNotice={comparisonChangeNotice}
          onDismissNotice={onDismissComparisonNotice}
          onRemoveMenu={onRemoveCompare}
          onBackToCards={onCloseComparison}
        />
      </div>
    );
  }

  return (
    <div ref={resultsTopRef} className="space-y-5 scroll-mt-20">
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
                Smart Match Engine (Local Fallback)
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

        {data.refinement && (
          <div className="mt-3 space-y-2 rounded-2xl border border-rose-200/80 bg-rose-50/50 p-3.5 text-xs">
            <div className="font-bold text-[#9E1B32]">
              Refined Request: &ldquo;{data.refinement.rawRequest}&rdquo;
            </div>

            {data.refinement.appliedSummary.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {data.refinement.appliedSummary.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-stone-800 ring-1 ring-rose-200"
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>
            )}

            {data.refinement.allergyRedirectNotice && (
              <div className="flex flex-col gap-2 rounded-xl border border-rose-300 bg-white p-3 text-rose-900 sm:flex-row sm:items-center sm:justify-between">
                <span>🛡️ {data.refinement.allergyRedirectNotice}</span>
                <button
                  type="button"
                  onClick={() => onEditSurvey(1)}
                  className="shrink-0 rounded-lg bg-[#9E1B32] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#7A1224]"
                >
                  Edit Allergies (Step 1)
                </button>
              </div>
            )}

            {data.refinement.clarificationNeeded && (
              <div className="flex flex-col gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-900 sm:flex-row sm:items-center sm:justify-between">
                <span>❓ {data.refinement.clarificationNeeded}</span>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      refineSectionRef.current?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                  >
                    Clarify Below
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditSurvey(1)}
                    className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                  >
                    Edit Survey
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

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

      {/* Comparison Selection Bar */}
      {allVisibleMenus.length > 0 && (
        <section
          aria-label="Menu comparison selection"
          className="rounded-3xl border border-rose-200/80 bg-white p-4 shadow-xs"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-stone-900">
                  <Scale className="h-4 w-4 text-[#9E1B32]" />
                  Compare Menus
                </span>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-[#9E1B32]">
                  {selectedComparisonMenus.length} selected
                </span>
              </div>
              <p className="mt-0.5 text-xs text-stone-500">
                {selectedComparisonMenus.length < 2
                  ? "Select at least two menus using \"Add to comparison\" to view them side by side."
                  : "Ready to compare price, calories, cafeteria, and recorded allergens."}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {selectedComparisonMenus.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClearCompare();
                    setCompareTooFewNotice(false);
                  }}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenComparisonClick}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  selectedComparisonMenus.length >= 2
                    ? "bg-[#9E1B32] text-white shadow-xs hover:bg-[#7A1224]"
                    : "border border-stone-200 bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                Compare Selected ({selectedComparisonMenus.length})
              </button>
            </div>
          </div>

          {selectedComparisonMenus.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-stone-100 pt-3">
              {selectedComparisonMenus.map((item) => (
                <span
                  key={`chip-${item.menu.menu_id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-[#9E1B32]"
                >
                  <span className="max-w-[180px] truncate">{item.menu.menu_name_en}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveCompare(item.menu.menu_id)}
                    aria-label={`Remove ${item.menu.menu_name_en} from comparison`}
                    className="rounded-full p-0.5 hover:bg-rose-200/70"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {compareTooFewNotice && selectedComparisonMenus.length < 2 && (
            <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
              Please select at least 2 menus before opening the comparison table.
            </div>
          )}

          {comparisonChangeNotice && (
            <div className="mt-2.5 flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 sm:flex-row sm:items-center sm:justify-between">
              <span>ℹ️ {comparisonChangeNotice}</span>
              <button
                type="button"
                onClick={onDismissComparisonNotice}
                className="shrink-0 self-start rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 ring-1 ring-amber-300"
              >
                Dismiss
              </button>
            </div>
          )}
        </section>
      )}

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
                isSelectedForComparison={selectedComparisonIds.includes(item.menu.menu_id)}
                selectedComparisonCount={selectedComparisonMenus.length}
                onToggleCompare={(id) => {
                  setCompareTooFewNotice(false);
                  onToggleCompare(id);
                }}
                onOpenComparison={handleOpenComparisonClick}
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
              <RecommendationCard
                key={item.menu.menu_id}
                item={item}
                rank={idx + 4}
                isSelectedForComparison={selectedComparisonIds.includes(item.menu.menu_id)}
                selectedComparisonCount={selectedComparisonMenus.length}
                onToggleCompare={(id) => {
                  setCompareTooFewNotice(false);
                  onToggleCompare(id);
                }}
                onOpenComparison={handleOpenComparisonClick}
              />
            ))}
          </div>
        </section>
      )}

      {/* Bottom Additional Request / Refinement Section */}
      <section
        ref={refineSectionRef}
        aria-labelledby="refine-heading"
        className="rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50/70 via-white to-amber-50/50 p-5 shadow-sm sm:p-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#9E1B32] text-white shadow-xs">
            <MessageSquarePlus className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="refine-heading" className="text-lg font-black text-stone-900">
              Still looking for something else?
            </h2>
            <p className="mt-1 text-xs font-medium text-stone-600">
              Tell us how to adjust these results. Your saved allergies stay strictly protected.
            </p>
          </div>
        </div>

        <form onSubmit={handleRefineSubmit} className="mt-4 space-y-3">
          <div>
            <label htmlFor="refine-request-input" className="sr-only">
              Describe what you want instead
            </label>
            <textarea
              id="refine-request-input"
              rows={3}
              maxLength={500}
              value={refinementText}
              disabled={isRefining}
              onChange={(e) => {
                onChangeRefinementText(e.target.value);
                if (localValidationError) setLocalValidationError(null);
              }}
              placeholder="Describe what you would prefer instead..."
              className="w-full rounded-2xl border border-rose-200 bg-white p-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#9E1B32] focus:outline-none focus:ring-2 focus:ring-[#9E1B32]/20 disabled:opacity-60"
            />
            <p className="mt-1.5 text-xs text-stone-500">
              Example:{" "}
              <button
                type="button"
                disabled={isRefining}
                onClick={() => {
                  onChangeRefinementText("I want something warmer, less spicy, and under ₩6,000.");
                  setLocalValidationError(null);
                }}
                className="font-semibold text-[#9E1B32] underline decoration-rose-300 hover:text-[#7A1224]"
              >
                &ldquo;I want something warmer, less spicy, and under ₩6,000.&rdquo;
              </button>
            </p>
          </div>

          {localValidationError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
              {localValidationError}
            </div>
          )}

          {refineError && (
            <div className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-900 sm:flex-row sm:items-center sm:justify-between">
              <span>{refineError}</span>
              <button
                type="button"
                disabled={isRefining}
                onClick={() => onRefine(refinementText.trim())}
                className="shrink-0 rounded-lg bg-[#9E1B32] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#7A1224]"
              >
                Try Again
              </button>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[11px] text-stone-500">
              Need to change allergies?{" "}
              <button
                type="button"
                onClick={() => onEditSurvey(1)}
                className="font-bold text-[#9E1B32] underline decoration-rose-300"
              >
                Edit Step 1 Allergies
              </button>
            </span>

            <button
              type="submit"
              disabled={isRefining}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#9E1B32] to-[#D9385A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-rose-900/15 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
            >
              {isRefining ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Recommendations...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Update My Recommendations
                </>
              )}
            </button>
          </div>
        </form>
      </section>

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
