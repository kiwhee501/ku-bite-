import { ALLERGEN_KO_TO_EMOJI, ALLERGEN_KO_TO_EN } from "@/lib/constants";
import { RecommendationApiResponse, RecommendedMenu } from "@/types/cafeteria";

export interface ComparisonReconciliation {
  keptIds: string[];
  removedCount: number;
  changeNotice: string | null;
}

export interface ComparisonAllergyDisplay {
  statusLabel: "Confirmed list" | "Confirmation needed";
  statusDetail: string;
  needsConfirmation: boolean;
  confirmedItems: Array<{ ko: string; en: string; emoji: string }>;
  estimatedItems: Array<{ ko: string; en: string; emoji: string }>;
  emptyRecordedText: string;
}

export interface MenuComparisonFields {
  menuId: string;
  menuNameEn: string;
  menuNameKo: string | null;
  cafeteriaName: string;
  location: string;
  price: {
    display: string;
    isEstimated: boolean;
    isUnavailable: boolean;
    badge: string;
  };
  calories: {
    display: string;
    isEstimated: boolean;
    isUnavailable: boolean;
    badge: string;
  };
  allergy: ComparisonAllergyDisplay;
}

export function reconcileComparisonSelection(
  selectedIds: string[],
  results: RecommendationApiResponse
): ComparisonReconciliation {
  if (selectedIds.length === 0) {
    return { keptIds: [], removedCount: 0, changeNotice: null };
  }

  const availableIds = new Set(
    [...results.topRecommendations, ...results.otherMatches].map(
      (item) => item.menu.menu_id
    )
  );

  const keptIds = selectedIds.filter((id) => availableIds.has(id));
  const removedCount = selectedIds.length - keptIds.length;

  if (removedCount === 0) {
    return { keptIds, removedCount: 0, changeNotice: null };
  }

  const changeNotice =
    removedCount === 1
      ? "1 menu was removed from your comparison because it is no longer in the updated recommendations."
      : `${removedCount} menus were removed from your comparison because they are no longer in the updated recommendations.`;

  return { keptIds, removedCount, changeNotice };
}

function mapAllergenItems(list: string[]) {
  return list.map((ko) => ({
    ko,
    en: ALLERGEN_KO_TO_EN[ko] || ko,
    emoji: ALLERGEN_KO_TO_EMOJI[ko] || "⚠️",
  }));
}

export function getMenuComparisonFields(item: RecommendedMenu): MenuComparisonFields {
  const { menu, cafeteria } = item;

  const menuNameEn = menu.menu_name_en?.trim() || "Information unavailable";
  const menuNameKo = menu.menu_name_ko?.trim() || null;

  const cafeteriaName =
    cafeteria?.short_name_en?.trim() ||
    cafeteria?.cafeteria_name_en?.trim() ||
    menu.cafeteria_name?.trim() ||
    "Information unavailable";

  const location =
    cafeteria?.location_en?.trim() ||
    menu.location?.trim() ||
    "Information unavailable";

  const hasPrice =
    typeof menu.price_krw === "number" &&
    Number.isFinite(menu.price_krw) &&
    menu.price_krw > 0;
  const isPriceEstimated =
    hasPrice &&
    Array.isArray(menu.estimated_fields) &&
    menu.estimated_fields.includes("price_krw");

  const price = hasPrice
    ? {
        display: `₩${menu.price_krw.toLocaleString()}`,
        isEstimated: isPriceEstimated,
        isUnavailable: false,
        badge: isPriceEstimated ? "Estimated price" : "Listed price",
      }
    : {
        display: "Information unavailable",
        isEstimated: false,
        isUnavailable: true,
        badge: "Information unavailable",
      };

  const hasCalories =
    typeof menu.calories_kcal === "number" &&
    Number.isFinite(menu.calories_kcal) &&
    menu.calories_kcal > 0;

  const calories = hasCalories
    ? {
        display: `~${menu.calories_kcal} kcal`,
        isEstimated: true,
        isUnavailable: false,
        badge: "Estimated per serving",
      }
    : {
        display: "Information unavailable",
        isEstimated: false,
        isUnavailable: true,
        badge: "Information unavailable",
      };

  const confirmedRaw =
    menu.confirmed_allergens && menu.confirmed_allergens.length > 0
      ? menu.confirmed_allergens
      : menu.allergen_status === "CONFIRMED"
      ? menu.allergens || []
      : [];

  const estimatedRaw =
    menu.estimated_allergens && menu.estimated_allergens.length > 0
      ? menu.estimated_allergens
      : menu.allergen_status === "ESTIMATED"
      ? menu.allergens || []
      : (menu.allergens || []).filter((a) => !confirmedRaw.includes(a));

  const status = menu.allergen_status;
  const needsConfirmation = status !== "CONFIRMED";

  let statusDetail = "Only covers listed items; confirm cross-contact on-site.";
  if (status === "UNKNOWN" || !status) {
    statusDetail = "Incomplete or unverified allergen records—verify with cafeteria staff.";
  } else if (status === "ESTIMATED") {
    statusDetail = "Inferred from typical recipes—confirm ingredients with cafeteria staff.";
  } else if (status === "MIXED") {
    statusDetail = "Includes both confirmed and recipe-estimated allergens—confirm on-site.";
  }

  return {
    menuId: menu.menu_id,
    menuNameEn,
    menuNameKo,
    cafeteriaName,
    location,
    price,
    calories,
    allergy: {
      statusLabel: needsConfirmation ? "Confirmation needed" : "Confirmed list",
      statusDetail,
      needsConfirmation,
      confirmedItems: mapAllergenItems(confirmedRaw),
      estimatedItems: mapAllergenItems(estimatedRaw),
      emptyRecordedText:
        "None recorded (does not guarantee unlisted allergens are absent)",
    },
  };
}
