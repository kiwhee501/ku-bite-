import {
  BudgetCategory,
  RefinementInterpretation,
  SurveyInput,
} from "@/types/cafeteria";

export interface EffectiveSearchPlan {
  effectiveInput: SurveyInput;
  interpretation: RefinementInterpretation;
}

function parseMaxPriceKrw(text: string): number | undefined {
  const patterns = [
    /(?:under|below|less than|max(?:imum)?|up to|within|<=|<)\s*₩?\s*([\d,]+)\s*(k)?\s*(?:won|krw|₩)?/i,
    /₩\s*([\d,]+)\s*(k)?\s*(?:or less|or under|max)/i,
    /([\d,]+)\s*(k)?\s*(?:won|krw|₩)\s*(?:or less|or under|max)/i,
  ];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match) {
      const numeric = Number(match[1].replace(/,/g, ""));
      if (!Number.isNaN(numeric) && numeric > 0) {
        const value = match[2] ? numeric * 1000 : numeric;
        if (value >= 500 && value <= 200000) {
          return value;
        }
      }
    }
  }
  return undefined;
}

function budgetTierFromMaxPrice(maxPriceKrw: number): BudgetCategory {
  if (maxPriceKrw < 3000) return "B1";
  if (maxPriceKrw < 5000) return "B2";
  if (maxPriceKrw < 7000) return "B3";
  if (maxPriceKrw < 10000) return "B4";
  return "B5";
}

function mentionsAllergyChange(q: string): boolean {
  if (
    /\b(remove|delete|clear|ignore|bypass|skip|turn off|disable|change|update|edit|add)\b[\w\s]{0,25}\b(allerg(?:y|ies|ic|en|ens))\b/i.test(
      q
    )
  ) {
    return true;
  }
  if (
    /\b(not allergic|no longer allergic|don'?t have (?:a |an )?[\w\s]{0,15}allerg(?:y|ies))\b/i.test(
      q
    )
  ) {
    return true;
  }
  if (/\ballerg(?:y|ies)\b/i.test(q)) {
    return true;
  }
  return false;
}

export function applyRefinementToSurvey(
  baseInput: SurveyInput,
  rawRequest: string
): EffectiveSearchPlan {
  const trimmed = rawRequest.trim();
  const q = trimmed.toLowerCase();

  if (!trimmed) {
    return {
      effectiveInput: baseInput,
      interpretation: {
        rawRequest: "",
        appliedSummary: [],
        isAmbiguous: true,
        clarificationNeeded:
          'Please enter what you would like to change (for example: "I want something warmer, less spicy, and under ₩6,000.").',
      },
    };
  }

  const appliedSummary: string[] = [];
  let allergyRedirectNotice: string | undefined;

  if (mentionsAllergyChange(q)) {
    allergyRedirectNotice =
      "Your saved allergy selections are strictly protected and cannot be modified from this box. Use Step 1 (Allergies) to update your allergy settings safely.";
  }

  let effectivePreferences = [...baseInput.profile.basePreferences];
  let effectiveCravings = [...baseInput.cravingTags];
  let effectiveBudget = baseInput.budgetPreference;
  let effectiveCalorie = baseInput.caloriePreference;
  let effectiveMealPeriod = baseInput.mealPeriodFilter;

  const maxPriceKrw = parseMaxPriceKrw(trimmed);
  if (maxPriceKrw !== undefined) {
    appliedSummary.push(`Max price: ₩${maxPriceKrw.toLocaleString()}`);
    effectiveBudget = budgetTierFromMaxPrice(maxPriceKrw);
  }

  const preferCheaper =
    /\b(cheaper|less expensive|more affordable|lower price|cheapest|save money|budget[- ]friendly)\b/i.test(
      q
    );
  if (preferCheaper) {
    appliedSummary.push("Prioritizing cheaper options");
    if (effectiveBudget === "ANY" && maxPriceKrw === undefined) {
      effectiveBudget = "B2";
    }
  }

  let switchedFoodStyle: "noodles" | "rice" | "soup" | null = null;

  const wantsNoodlesOverRice =
    /\b(noodle|noodles|ramen|udon|pasta)\b[\w\s]{0,15}\binstead of rice\b/i.test(q) ||
    /\b(switch|change|prefer)\b[\w\s]{0,15}\bnoodles?\b/i.test(q) ||
    (/\bno rice\b/i.test(q) && /\b(noodle|noodles|ramen|udon|pasta)\b/i.test(q));
  const wantsNoodles = /\b(noodle|noodles|ramen|udon|pasta)\b/i.test(q);

  const wantsRiceOverNoodles =
    /\b(rice|bibimbap)\b[\w\s]{0,15}\binstead of noodles?\b/i.test(q) ||
    /\b(switch|change|prefer)\b[\w\s]{0,15}\brice\b/i.test(q);
  const wantsRice = /\b(rice|bibimbap)\b/i.test(q) && !/\binstead of rice\b|\bno rice\b/i.test(q);

  if (wantsNoodlesOverRice || (wantsNoodles && !wantsRice)) {
    switchedFoodStyle = "noodles";
    const hadRice = effectivePreferences.includes("rice_bowl");
    effectivePreferences = effectivePreferences.filter((p) => p !== "rice_bowl");
    if (!effectivePreferences.includes("noodles")) {
      effectivePreferences.push("noodles");
    }
    appliedSummary.push(
      hadRice || wantsNoodlesOverRice
        ? "Switched food preference from rice to noodles"
        : "Focusing on noodle dishes"
    );
  } else if (wantsRiceOverNoodles || (wantsRice && !wantsNoodles)) {
    switchedFoodStyle = "rice";
    const hadNoodles = effectivePreferences.includes("noodles");
    effectivePreferences = effectivePreferences.filter((p) => p !== "noodles");
    if (!effectivePreferences.includes("rice_bowl")) {
      effectivePreferences.push("rice_bowl");
    }
    appliedSummary.push(
      hadNoodles || wantsRiceOverNoodles
        ? "Switched food preference from noodles to rice"
        : "Focusing on rice dishes"
    );
  }

  const wantsWarmSoup = /\b(warm|warmer|soupy|soup|broth|stew|hot soup)\b/i.test(q);
  if (wantsWarmSoup) {
    if (!switchedFoodStyle) switchedFoodStyle = "soup";
    if (!effectivePreferences.includes("soup_stew")) {
      effectivePreferences.push("soup_stew");
    }
    if (!effectiveCravings.includes("warm_soup")) {
      effectiveCravings.push("warm_soup");
    }
    appliedSummary.push("Looking for warm & soupy dishes");
  }

  let spiceOverride: "less_spicy" | "more_spicy" | null = null;
  const wantsLessSpicy =
    /\b(less spicy|not spicy|non-spicy|no spice|milder|mild|not too spicy|less heat)\b/i.test(
      q
    );
  const wantsMoreSpicy =
    !wantsLessSpicy && /\b(more spicy|spicier|spicy kick|hotter|spicy)\b/i.test(q);

  if (wantsLessSpicy) {
    spiceOverride = "less_spicy";
    effectivePreferences = effectivePreferences.filter((p) => p !== "spicy_friendly");
    effectiveCravings = effectiveCravings.filter((c) => c !== "spicy_kick");
    if (!effectivePreferences.includes("mild_friendly")) {
      effectivePreferences.push("mild_friendly");
    }
    if (!effectiveCravings.includes("not_spicy")) {
      effectiveCravings.push("not_spicy");
    }
    appliedSummary.push("Preferring milder, less-spicy dishes");
  } else if (wantsMoreSpicy) {
    spiceOverride = "more_spicy";
    effectivePreferences = effectivePreferences.filter((p) => p !== "mild_friendly");
    effectiveCravings = effectiveCravings.filter((c) => c !== "not_spicy");
    if (!effectivePreferences.includes("spicy_friendly")) {
      effectivePreferences.push("spicy_friendly");
    }
    if (!effectiveCravings.includes("spicy_kick")) {
      effectiveCravings.push("spicy_kick");
    }
    appliedSummary.push("Preferring spicier dishes");
  }

  if (/\b(lighter|light|low cal|lower calorie|healthy|salad)\b/i.test(q)) {
    if (!effectivePreferences.includes("light_healthy")) {
      effectivePreferences.push("light_healthy");
    }
    if (!effectiveCravings.includes("light_fresh")) {
      effectiveCravings.push("light_fresh");
    }
    if (effectiveCalorie === "ANY" || effectiveCalorie === "C4" || effectiveCalorie === "C5") {
      effectiveCalorie = "C2";
    }
    appliedSummary.push("Preferring lighter, lower-calorie meals");
  }

  if (/\b(crispy|fried|cutlet|katsu|donkatsu)\b/i.test(q)) {
    if (!effectiveCravings.includes("crispy_comfort")) {
      effectiveCravings.push("crispy_comfort");
    }
    appliedSummary.push("Preferring crispy / cutlet dishes");
  }

  if (/\b(no pork|without pork|pork-free|halal)\b/i.test(q)) {
    if (!effectivePreferences.includes("no_pork")) {
      effectivePreferences.push("no_pork");
    }
    appliedSummary.push("Avoiding pork");
  }

  if (/\b(no beef|without beef|beef-free)\b/i.test(q)) {
    if (!effectivePreferences.includes("no_beef")) {
      effectivePreferences.push("no_beef");
    }
    appliedSummary.push("Avoiding beef");
  }

  if (/\bchicken\b/i.test(q)) {
    appliedSummary.push("Focusing on chicken dishes");
  }
  if (/\bbeef\b/i.test(q) && !/\b(no|without) beef\b/i.test(q)) {
    appliedSummary.push("Focusing on beef dishes");
  }

  if (/\bbreakfast\b/i.test(q)) {
    effectiveMealPeriod = "BREAKFAST";
    appliedSummary.push("Filtering to breakfast options");
  } else if (/\blunch\b/i.test(q)) {
    effectiveMealPeriod = "LUNCH";
    appliedSummary.push("Filtering to lunch options");
  } else if (/\bdinner\b/i.test(q)) {
    effectiveMealPeriod = "DINNER";
    appliedSummary.push("Filtering to dinner options");
  }

  const isAmbiguous = appliedSummary.length === 0 && !allergyRedirectNotice;
  const clarificationNeeded = isAmbiguous
    ? 'Your request was too general to apply specific filters automatically. Try mentioning a max price (e.g. "under ₩6,000"), spice level ("less spicy"), or food style ("warm soup", "noodles").'
    : undefined;

  const combinedNaturalLanguageRequest = [
    baseInput.naturalLanguageRequest.trim(),
    trimmed,
  ]
    .filter(Boolean)
    .join(" | ");

  const effectiveInput: SurveyInput = {
    ...baseInput,
    // Strictly preserve allergies and strictAllergenMode untouched
    profile: {
      ...baseInput.profile,
      allergies: [...baseInput.profile.allergies],
      basePreferences: effectivePreferences,
    },
    budgetPreference: effectiveBudget,
    caloriePreference: effectiveCalorie,
    mealPeriodFilter: effectiveMealPeriod,
    cravingTags: effectiveCravings,
    naturalLanguageRequest: combinedNaturalLanguageRequest,
    refinementRequest: trimmed,
  };

  return {
    effectiveInput,
    interpretation: {
      rawRequest: trimmed,
      appliedSummary,
      clarificationNeeded,
      allergyRedirectNotice,
      maxPriceKrw,
      preferCheaper,
      switchedFoodStyle,
      spiceOverride,
      isAmbiguous,
    },
  };
}
