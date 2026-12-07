import { ALLERGEN_KO_TO_EN } from "@/lib/constants";
import {
  BudgetCategory,
  CalorieCategory,
  CafeteriaInfo,
  DatasetBundle,
  ExcludedMenuSummary,
  MenuItem,
  RecommendedMenu,
  RefinementInterpretation,
  SafetyWarning,
  ScoreBreakdown,
  SurveyInput,
} from "@/types/cafeteria";

const BUDGET_ORDER: Record<BudgetCategory, number> = {
  B1: 1,
  B2: 2,
  B3: 3,
  B4: 4,
  B5: 5,
};

const CALORIE_ORDER: Record<CalorieCategory, number> = {
  C1: 1,
  C2: 2,
  C3: 3,
  C4: 4,
  C5: 5,
};

function buildSearchCorpus(menu: MenuItem): string {
  return [
    menu.menu_name_en,
    menu.menu_name_ko,
    menu.description_en,
    menu.corner ?? "",
    ...menu.ingredients,
    ...menu.meal_components,
  ]
    .join(" ")
    .toLowerCase();
}

const SIGNALS = {
  soup: /\b(soup|stew|broth|jjigae|tang|guk|gukbap|jjamppong|ramen|udon|noodle soup)\b|국|탕|찌개|전골|수제비|짬뽕|우동|라면|육개장|설렁탕|갈비탕|순두부|미역국|된장국/,
  noodle: /\b(noodle|noodles|ramen|udon|pasta|spaghetti|jjamppong|jajang|jjajang|naengmyeon|soba)\b|면|국수|우동|라면|짬뽕|자장|짜장|파스타|스파게티|수제비|칼국수/,
  rice: /\b(rice|bibimbap|cupbap|deopbap|fried rice|porridge|risotto|curry|omurice|kimbap|gimbap)\b|밥|덮밥|비빔밥|볶음밥|카레|죽|오므라이스|김밥|정식|백반/,
  spicy: /\b(spicy|fiery|chili|kimchi|jjamppong|mara|mala|buldak|tteokbokki|kimchi stew|spicy pork)\b|매운|매콤|얼큰|짬뽕|김치찌개|제육|마라|불닭|떡볶이|육개장|고추|순두부찌개/,
  crispy: /\b(crispy|fried|cutlet|katsu|donkatsu|tonkatsu|tempura|sweet and sour|tangsuyuk|nugget|karaage)\b|튀김|까스|가스|돈가스|돈까스|탕수육|유린기|깐풍|치킨|크로켓|프라이/,
  seafood: /\b(seafood|shrimp|prawn|squid|cuttlefish|oyster|clam|mussel|fish|crab|salmon|tuna)\b|새우|오징어|굴|조개|홍합|해물|삼선|게|어묵|생선|연어|참치|고등어/,
  pork: /\b(pork|bacon|ham|sausage|jeyuk|donkatsu|tonkatsu|bossam)\b|돼지|돈가스|돈까스|제육|삼겹|목살|햄|소시지|베이컨|수육|보쌈|탕수육/,
  beef: /\b(beef|brisket|bulgogi|steak|sirloin|galbi|chadol)\b|쇠고기|소고기|불고기|스테이크|차돌|갈비|우육/,
  chicken: /\b(chicken|poultry|dak|samgyetang)\b|닭|치킨|유린기|깐풍기|기스면/,
  light: /\b(salad|light|clear|porridge|tofu|veggie|vegetable|steamed|boiled)\b|샐러드|죽|두부|맑은|야채|나물|백김치|미소/,
  koreanClassic: /\b(bibimbap|bulgogi|kimchi|stew|jjigae|guk|tofu|doenjang|jeon|japchae)\b|비빔밥|불고기|김치|찌개|된장|정식|백반|국밥|갈비탕|설렁탕|잡채/,
  quick: /\b(cup|bowl|noodle|ramen|udon|kimbap|toast|sandwich|curry|omelet|fried rice)\b|컵밥|덮밥|라면|우동|김밥|카레|토스트|샌드위치|볶음밥|자장면/,
};

function hasAllergen(menu: MenuItem, allergenKo: string, includeEstimated: boolean): "confirmed" | "estimated" | null {
  const confirmedSet = new Set(menu.confirmed_allergens || []);
  const estimatedSet = new Set(menu.estimated_allergens || []);
  const allSet = new Set(menu.allergens || []);

  if (confirmedSet.has(allergenKo)) {
    return "confirmed";
  }
  // If confirmed_allergens wasn't separated on a CONFIRMED record, treat allergens as confirmed
  if (menu.allergen_status === "CONFIRMED" && allSet.has(allergenKo)) {
    return "confirmed";
  }
  if (includeEstimated && (estimatedSet.has(allergenKo) || allSet.has(allergenKo))) {
    return "estimated";
  }
  return null;
}

function makeFriendlyEnglishDescription(menu: MenuItem): string {
  let desc = (menu.description_en || "").trim();
  if (desc.startsWith("The kitchen serves ")) {
    desc = desc.replace(/^The kitchen serves /, "");
    desc = desc.charAt(0).toUpperCase() + desc.slice(1);
  }
  if (!desc) {
    desc = `${menu.menu_name_en} prepared in Korean campus style.`;
  }
  if (menu.meal_components.length > 1) {
    return `${desc} Served as a ${menu.meal_components.length}-item set.`;
  }
  return desc;
}

function scoreBudget(menu: MenuItem, target: BudgetCategory | "ANY"): { points: number; reason?: string } {
  if (target === "ANY") {
    return { points: 24 };
  }
  const diff = BUDGET_ORDER[menu.budget_category] - BUDGET_ORDER[target];
  if (diff === 0) {
    return { points: 30, reason: `Matches your ${target} budget target (₩${menu.price_krw.toLocaleString()})` };
  }
  if (diff === -1) {
    return { points: 25, reason: `Under budget at ₩${menu.price_krw.toLocaleString()}` };
  }
  if (diff <= -2) {
    return { points: 18, reason: `Very affordable at ₩${menu.price_krw.toLocaleString()}` };
  }
  if (diff === 1) {
    return { points: 9 };
  }
  return { points: 0 };
}

function scoreCalories(menu: MenuItem, target: CalorieCategory | "ANY"): { points: number; reason?: string } {
  if (target === "ANY") {
    return { points: 20 };
  }
  const diff = Math.abs(CALORIE_ORDER[menu.calorie_category] - CALORIE_ORDER[target]);
  if (diff === 0) {
    return { points: 25, reason: `Hits your ~${menu.calories_kcal} kcal target` };
  }
  if (diff === 1) {
    return { points: 15, reason: `Close to your calorie range (~${menu.calories_kcal} kcal)` };
  }
  if (diff === 2) {
    return { points: 6 };
  }
  return { points: 0 };
}

function scorePreferences(menu: MenuItem, preferences: string[]): { points: number; reasons: string[] } {
  if (preferences.length === 0) {
    return { points: 18, reasons: [] };
  }

  const corpus = buildSearchCorpus(menu);
  const allergenSet = new Set(menu.allergens);
  let rawScore = 0;
  let maxPossible = 0;
  const reasons: string[] = [];

  for (const pref of preferences) {
    if (pref === "no_pork") {
      if (allergenSet.has("돼지고기") || SIGNALS.pork.test(corpus)) {
        rawScore -= 25;
      } else {
        rawScore += 10;
        maxPossible += 10;
      }
      continue;
    }
    if (pref === "no_beef") {
      if (allergenSet.has("쇠고기") || SIGNALS.beef.test(corpus)) {
        rawScore -= 25;
      } else {
        rawScore += 10;
        maxPossible += 10;
      }
      continue;
    }

    maxPossible += 10;
    if (pref === "rice_bowl" && SIGNALS.rice.test(corpus)) {
      rawScore += 10;
      reasons.push("Rice-based meal");
    } else if (pref === "noodles" && SIGNALS.noodle.test(corpus)) {
      rawScore += 10;
      reasons.push("Noodle dish");
    } else if (pref === "soup_stew" && SIGNALS.soup.test(corpus)) {
      rawScore += 10;
      reasons.push("Warm soup/stew");
    } else if (pref === "mild_friendly" && !SIGNALS.spicy.test(corpus)) {
      rawScore += 10;
      reasons.push("Mild & non-spicy");
    } else if (pref === "spicy_friendly" && SIGNALS.spicy.test(corpus)) {
      rawScore += 10;
      reasons.push("Spicy flavor profile");
    } else if (pref === "crispy_fried" && SIGNALS.crispy.test(corpus)) {
      rawScore += 10;
      reasons.push("Crispy / cutlet style");
    } else if (pref === "seafood_lover" && SIGNALS.seafood.test(corpus)) {
      rawScore += 10;
      reasons.push("Contains seafood");
    } else if (pref === "light_healthy" && (menu.calories_kcal <= 600 || SIGNALS.light.test(corpus))) {
      rawScore += 10;
      reasons.push("Lighter & balanced portion");
    }
  }

  if (rawScore < 0) {
    return { points: 0, reasons: [] };
  }
  const normalized = maxPossible > 0 ? Math.round((rawScore / maxPossible) * 25) : 18;
  return { points: Math.min(25, Math.max(0, normalized)), reasons };
}

function scoreCravingAndQuery(
  menu: MenuItem,
  cravingTags: string[],
  query: string
): { points: number; reasons: string[] } {
  const corpus = buildSearchCorpus(menu);
  const q = query.trim().toLowerCase();
  const reasons: string[] = [];

  if (cravingTags.length === 0 && !q) {
    return { points: 14, reasons: [] };
  }

  let earned = 0;
  let totalWeight = 0;

  for (const tag of cravingTags) {
    totalWeight += 10;
    if (tag === "warm_soup" && SIGNALS.soup.test(corpus)) {
      earned += 10;
      reasons.push("Warm & comforting broth");
    } else if (tag === "not_spicy" && !SIGNALS.spicy.test(corpus)) {
      earned += 10;
      reasons.push("Gentle, non-spicy option");
    } else if (tag === "spicy_kick" && SIGNALS.spicy.test(corpus)) {
      earned += 10;
      reasons.push("Matches spicy craving");
    } else if (tag === "high_protein" && (SIGNALS.beef.test(corpus) || SIGNALS.pork.test(corpus) || SIGNALS.chicken.test(corpus) || SIGNALS.seafood.test(corpus) || /egg|tofu|계란|달걀|두부/.test(corpus))) {
      earned += 10;
      reasons.push("Protein-rich dish");
    } else if (tag === "quick_bite" && (SIGNALS.quick.test(corpus) || menu.meal_components.length <= 2)) {
      earned += 10;
      reasons.push("Quick counter meal");
    } else if (tag === "korean_classic" && SIGNALS.koreanClassic.test(corpus)) {
      earned += 10;
      reasons.push("Authentic Korean classic");
    } else if (tag === "crispy_comfort" && SIGNALS.crispy.test(corpus)) {
      earned += 10;
      reasons.push("Crispy comfort food");
    } else if (tag === "light_fresh" && (menu.calories_kcal <= 580 || SIGNALS.light.test(corpus))) {
      earned += 10;
      reasons.push("Light & clean meal");
    }
  }

  if (q) {
    const queryMatchers: Array<{ test: RegExp; match: () => boolean; label: string }> = [
      { test: /\b(not spicy|non-spicy|no spice|less spicy|milder|mild)\b/, match: () => !SIGNALS.spicy.test(corpus), label: "Less spicy / mild match" },
      { test: /\b(no pork|without pork|halal)\b/, match: () => !SIGNALS.pork.test(corpus) && !menu.allergens.includes("돼지고기"), label: "Pork-free match" },
      { test: /\b(no beef|without beef)\b/, match: () => !SIGNALS.beef.test(corpus) && !menu.allergens.includes("쇠고기"), label: "Beef-free match" },
      { test: /\b(soup|soupy|warm|warmer|broth|stew|hot soup|rainy|chilly|cold)\b/, match: () => SIGNALS.soup.test(corpus), label: "Matches warm/soup request" },
      { test: /\b(spicy|spicier|hot spice|chili)\b/, match: () => !/\b(not|non|no|less)\s+spicy\b/.test(q) && SIGNALS.spicy.test(corpus), label: "Matches spicy request" },
      { test: /\b(noodle|noodles|ramen|udon|pasta)\b/, match: () => SIGNALS.noodle.test(corpus), label: "Matches noodle request" },
      { test: /\b(rice|bibimbap|bowl)\b/, match: () => !/\b(instead of|no)\s+rice\b/.test(q) && SIGNALS.rice.test(corpus), label: "Matches rice request" },
      { test: /\b(chicken)\b/, match: () => SIGNALS.chicken.test(corpus), label: "Chicken dish" },
      { test: /\b(beef|steak|bulgogi)\b/, match: () => !/\b(no|without)\s+beef\b/.test(q) && SIGNALS.beef.test(corpus), label: "Beef dish" },
      { test: /\b(crispy|fried|cutlet|katsu)\b/, match: () => SIGNALS.crispy.test(corpus), label: "Crispy dish" },
      { test: /\b(light|lighter|healthy|diet|salad|low cal|lower calorie)\b/, match: () => menu.calories_kcal <= 580 || SIGNALS.light.test(corpus), label: "Lighter option" },
      { test: /\b(cheap|cheaper|less expensive|affordable|budget|1000)\b/, match: () => menu.price_krw <= 5000, label: "Budget-friendly" },
      { test: /\b(breakfast|morning)\b/, match: () => menu.meal_period === "BREAKFAST", label: "Breakfast option" },
    ];

    for (const rule of queryMatchers) {
      if (rule.test.test(q)) {
        totalWeight += 12;
        if (rule.match()) {
          earned += 12;
          reasons.push(rule.label);
        }
      }
    }

    // Direct token overlap fallback
    const tokens = q
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 4 && !["want", "something", "today", "food", "meal", "lunch", "dinner", "with", "that", "have", "please", "looking"].includes(t));
    if (tokens.length > 0) {
      totalWeight += 8;
      const hits = tokens.filter((token) => corpus.includes(token));
      if (hits.length > 0) {
        earned += 8;
        reasons.push(`Matches "${hits[0]}"`);
      }
    }
  }

  if (totalWeight === 0) {
    return { points: 14, reasons };
  }
  const normalized = Math.round((earned / totalWeight) * 20);
  return { points: Math.min(20, Math.max(0, normalized)), reasons };
}

function buildSafetyWarnings(
  menu: MenuItem,
  cafeteria: CafeteriaInfo | undefined,
  userAllergies: string[],
  strictMode: SurveyInput["profile"]["strictAllergenMode"]
): SafetyWarning[] {
  const warnings: SafetyWarning[] = [];

  if (menu.allergen_status === "UNKNOWN") {
    warnings.push({
      type: "unknown_allergen_status",
      message: "Allergen data for this dish is unverified/insufficient. Please confirm directly at the counter.",
    });
  } else if (menu.allergen_status === "ESTIMATED" || menu.allergen_status === "MIXED") {
    warnings.push({
      type: "estimated_allergens",
      message: "Some allergens are inferred from typical recipes (not officially listed on the menu).",
    });
  }

  if (strictMode === "confirmed_only" && userAllergies.length > 0) {
    const estimatedHits = userAllergies.filter((a) => (menu.estimated_allergens || []).includes(a));
    if (estimatedHits.length > 0) {
      const names = estimatedHits.map((a) => ALLERGEN_KO_TO_EN[a] || a).join(", ");
      warnings.push({
        type: "estimated_allergens",
        message: `Caution: May contain estimated ${names} from broth, sauce, or batter.`,
      });
    }
  }

  if (menu.meal_period === "UNKNOWN" || (cafeteria?.hours && cafeteria.hours.includes("미확인"))) {
    const hoursMessage =
      menu.cafeteria_id === "CAF06"
        ? "Operating hours: Weekdays 10:00 AM – 7:30 PM (until 6:00 PM during breaks), Sat 10:00 AM – 3:00 PM."
        : cafeteria?.hours_en
        ? `Operating hours: ${cafeteria.hours_en}`
        : "Operating hours: Weekdays 10:00 AM – 7:30 PM (until 6:00 PM during breaks), Sat 10:00 AM – 3:00 PM.";
    warnings.push({
      type: "unconfirmed_hours",
      message: hoursMessage,
    });
  }

  return warnings;
}

export function runDeterministicRecommender(
  dataset: DatasetBundle,
  input: SurveyInput,
  refinement?: RefinementInterpretation
): {
  cafeteriaFilteredCount: number;
  safeCandidates: RecommendedMenu[];
  excludedByAllergy: ExcludedMenuSummary[];
} {
  const cafMap = new Map(dataset.cafeterias.map((c) => [c.cafeteria_id, c]));
  const selectedSet = new Set(input.selectedCafeteriaIds);

  // 1. Filter by selected cafeterias + day/meal period
  const availabilityFiltered = dataset.menus.filter((menu) => {
    if (selectedSet.size > 0 && !selectedSet.has(menu.cafeteria_id)) {
      return false;
    }
    if (input.dayFilter !== "ALL") {
      const matchesDay =
        menu.menu_type === "FIXED" ||
        menu.day_of_week === input.dayFilter ||
        menu.available_days.includes(input.dayFilter) ||
        (menu.day_of_week === null && menu.available_days.length === 0);
      if (!matchesDay) return false;
    }
    if (input.mealPeriodFilter !== "ALL") {
      if (menu.meal_period !== input.mealPeriodFilter && menu.meal_period !== "UNKNOWN") {
        return false;
      }
    }
    return true;
  });

  // 2. Hard Allergy Gate
  const includeEstimated = input.profile.strictAllergenMode === "confirmed_and_estimated";
  const safeMenus: MenuItem[] = [];
  const excludedByAllergy: ExcludedMenuSummary[] = [];

  for (const menu of availabilityFiltered) {
    const matchedConfirmed: string[] = [];
    const matchedEstimated: string[] = [];

    for (const allergyKo of input.profile.allergies) {
      const hit = hasAllergen(menu, allergyKo, includeEstimated);
      if (hit === "confirmed") matchedConfirmed.push(allergyKo);
      else if (hit === "estimated") matchedEstimated.push(allergyKo);
    }

    if (matchedConfirmed.length > 0 || matchedEstimated.length > 0) {
      const caf = cafMap.get(menu.cafeteria_id);
      excludedByAllergy.push({
        menu_id: menu.menu_id,
        menu_name_en: menu.menu_name_en,
        menu_name_ko: menu.menu_name_ko,
        cafeteria_name_en: caf?.short_name_en || menu.cafeteria_name,
        matchedAllergens: [...matchedConfirmed, ...matchedEstimated].map((a) => ALLERGEN_KO_TO_EN[a] || a),
        matchedSource: matchedConfirmed.length > 0 ? "confirmed" : "estimated",
      });
      continue;
    }

    safeMenus.push(menu);
  }

  // 3. Apply explicit refinement price cap (if requested) after allergy gate
  const eligibleMenus =
    refinement?.maxPriceKrw !== undefined
      ? safeMenus.filter((menu) => menu.price_krw <= refinement.maxPriceKrw!)
      : safeMenus;

  // 4. Score eligible menus
  const scored: RecommendedMenu[] = eligibleMenus.map((menu) => {
    const cafeteria = cafMap.get(menu.cafeteria_id);
    const corpus = buildSearchCorpus(menu);
    const budgetRes = scoreBudget(menu, input.budgetPreference);
    const calorieRes = scoreCalories(menu, input.caloriePreference);
    const prefRes = scorePreferences(menu, input.profile.basePreferences);
    const cravingRes = scoreCravingAndQuery(menu, input.cravingTags, input.naturalLanguageRequest);

    let budgetPoints = budgetRes.points;
    let prefPoints = prefRes.points;
    let cravingPoints = cravingRes.points;
    const extraReasons: string[] = [];

    if (refinement?.maxPriceKrw !== undefined) {
      extraReasons.push(`Within ₩${refinement.maxPriceKrw.toLocaleString()} limit`);
    }

    if (refinement?.preferCheaper) {
      if (menu.price_krw <= 3000) {
        budgetPoints = 30;
        extraReasons.push(`Very affordable (₩${menu.price_krw.toLocaleString()})`);
      } else if (menu.price_krw <= 5500) {
        budgetPoints = Math.min(30, budgetPoints + 6);
      } else if (menu.price_krw >= 7500) {
        budgetPoints = Math.max(0, budgetPoints - 14);
      }
    }

    if (refinement?.switchedFoodStyle === "noodles") {
      if (SIGNALS.noodle.test(corpus)) {
        prefPoints = Math.min(25, prefPoints + 12);
        cravingPoints = Math.min(20, cravingPoints + 6);
        extraReasons.push("Noodle option");
      } else if (SIGNALS.rice.test(corpus)) {
        prefPoints = Math.max(0, prefPoints - 12);
      }
    } else if (refinement?.switchedFoodStyle === "rice") {
      if (SIGNALS.rice.test(corpus)) {
        prefPoints = Math.min(25, prefPoints + 12);
        cravingPoints = Math.min(20, cravingPoints + 6);
        extraReasons.push("Rice option");
      } else if (SIGNALS.noodle.test(corpus)) {
        prefPoints = Math.max(0, prefPoints - 12);
      }
    }

    if (refinement?.spiceOverride === "less_spicy" && SIGNALS.spicy.test(corpus)) {
      prefPoints = Math.max(0, prefPoints - 15);
      cravingPoints = Math.max(0, cravingPoints - 12);
    } else if (refinement?.spiceOverride === "more_spicy" && SIGNALS.spicy.test(corpus)) {
      cravingPoints = Math.min(20, cravingPoints + 8);
    }

    const score: ScoreBreakdown = {
      budget: budgetPoints,
      calories: calorieRes.points,
      preferences: prefPoints,
      cravingAndQuery: cravingPoints,
      total: Math.min(
        100,
        Math.max(0, budgetPoints + calorieRes.points + prefPoints + cravingPoints)
      ),
    };

    const matchReasons = Array.from(
      new Set(
        [
          ...extraReasons,
          budgetRes.reason,
          calorieRes.reason,
          ...prefRes.reasons,
          ...cravingRes.reasons,
        ].filter((r): r is string => Boolean(r))
      )
    ).slice(0, 4);

    if (matchReasons.length === 0) {
      matchReasons.push(
        input.profile.allergies.length > 0
          ? "Free of your selected allergens"
          : "Available at your selected cafeteria"
      );
    }

    return {
      menu,
      cafeteria,
      score,
      matchReasons,
      friendlyDescriptionEn: makeFriendlyEnglishDescription(menu),
      safetyWarnings: buildSafetyWarnings(
        menu,
        cafeteria,
        input.profile.allergies,
        input.profile.strictAllergenMode
      ),
    };
  });

  scored.sort((a, b) => {
    if (b.score.total !== a.score.total) return b.score.total - a.score.total;
    return a.menu.price_krw - b.menu.price_krw;
  });

  return {
    cafeteriaFilteredCount: availabilityFiltered.length,
    safeCandidates: scored,
    excludedByAllergy,
  };
}
