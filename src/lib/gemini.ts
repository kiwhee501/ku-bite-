import { ALLERGEN_KO_TO_EN } from "@/lib/constants";
import { RecommendedMenu, SurveyInput } from "@/types/cafeteria";

interface GeminiPick {
  menu_id: string;
  why_recommended: string;
  friendly_description_en: string;
  ordering_tip?: string;
}

interface GeminiPayload {
  summary_banner?: string;
  picks?: GeminiPick[];
}

export interface GeminiEnhanceResult {
  usedGemini: boolean;
  model?: string;
  fallbackReason?: string;
  summaryBanner?: string;
  recommendations: RecommendedMenu[];
}

export async function enhanceRecommendationsWithGemini(
  candidates: RecommendedMenu[],
  input: SurveyInput
): Promise<GeminiEnhanceResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    return {
      usedGemini: false,
      fallbackReason: "GEMINI_API_KEY is not set on the server. Running Smart Local Scoring.",
      recommendations: candidates,
    };
  }

  if (candidates.length === 0) {
    return {
      usedGemini: false,
      fallbackReason: "No safe candidates available to send to Gemini.",
      recommendations: candidates,
    };
  }

  const topPool = candidates.slice(0, 12);
  const candidateMap = new Map(topPool.map((item) => [item.menu.menu_id, item]));

  const compactCandidates = topPool.map((item) => ({
    menu_id: item.menu.menu_id,
    menu_name_en: item.menu.menu_name_en,
    menu_name_ko: item.menu.menu_name_ko,
    cafeteria: item.cafeteria?.short_name_en || item.menu.cafeteria_name,
    price_krw: item.menu.price_krw,
    calories_kcal: item.menu.calories_kcal,
    meal_period: item.menu.meal_period,
    corner: item.menu.corner || "",
    components: item.menu.meal_components,
    ingredients: item.menu.ingredients,
    raw_description: item.menu.description_en,
    algorithm_score: item.score.total,
  }));

  const allergyNamesEn = input.profile.allergies.map((a) => ALLERGEN_KO_TO_EN[a] || a);

  const systemInstruction = [
    "You are a helpful Korea University cafeteria advisor for international students.",
    "ALL candidate menus provided to you have ALREADY passed strict allergen filtering.",
    "You MUST ONLY select menu_id values from the provided candidates array. Never invent a menu_id.",
    "Write strictly in clear, welcoming English suitable for an international student unfamiliar with Korean dishes.",
    "Return valid JSON only matching this shape:",
    '{ "summary_banner": string, "picks": [{ "menu_id": string, "why_recommended": string, "friendly_description_en": string, "ordering_tip": string }] }',
  ].join(" ");

  const userPrompt = JSON.stringify({
    student_survey: {
      excluded_allergies: allergyNamesEn,
      base_food_preferences: input.profile.basePreferences,
      budget_tier: input.budgetPreference,
      calorie_tier: input.caloriePreference,
      todays_cravings: input.cravingTags,
      natural_language_request: input.naturalLanguageRequest || "(none provided)",
      day_filter: input.dayFilter,
      meal_period_filter: input.mealPeriodFilter,
    },
    safe_candidates: compactCandidates,
    task: "Pick the best 3 menus (or fewer if fewer than 3 candidates exist). Prioritize the student's natural language request, cravings, budget, and calorie target. Explain each dish simply in English (flavor, spice level, key components) and give a concise ordering tip.",
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        usedGemini: false,
        fallbackReason: `Gemini API returned HTTP ${res.status}. Switched to Smart Local Scoring.${errText ? "" : ""}`,
        recommendations: candidates,
      };
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return {
        usedGemini: false,
        fallbackReason: "Gemini returned an empty response. Switched to Smart Local Scoring.",
        recommendations: candidates,
      };
    }

    const parsed = JSON.parse(rawText) as GeminiPayload;
    const validPicks = (parsed.picks || []).filter(
      (pick) => pick && typeof pick.menu_id === "string" && candidateMap.has(pick.menu_id)
    );

    if (validPicks.length === 0) {
      return {
        usedGemini: false,
        fallbackReason: "Gemini output did not match safe candidates. Switched to Smart Local Scoring.",
        recommendations: candidates,
      };
    }

    const pickedIds = new Set<string>();
    const promoted: RecommendedMenu[] = [];

    for (const pick of validPicks) {
      if (pickedIds.has(pick.menu_id)) continue;
      const baseItem = candidateMap.get(pick.menu_id);
      if (!baseItem) continue;
      pickedIds.add(pick.menu_id);
      promoted.push({
        ...baseItem,
        aiReason: pick.why_recommended?.trim() || undefined,
        friendlyDescriptionEn: pick.friendly_description_en?.trim() || baseItem.friendlyDescriptionEn,
        orderingTip: pick.ordering_tip?.trim() || undefined,
      });
    }

    const remaining = candidates.filter((item) => !pickedIds.has(item.menu.menu_id));
    return {
      usedGemini: true,
      model,
      summaryBanner: parsed.summary_banner?.trim() || undefined,
      recommendations: [...promoted, ...remaining],
    };
  } catch (err) {
    const message = err instanceof Error && err.name === "AbortError"
      ? "Gemini request timed out. Switched to Smart Local Scoring."
      : "Could not reach Gemini API. Switched to Smart Local Scoring.";
    return {
      usedGemini: false,
      fallbackReason: message,
      recommendations: candidates,
    };
  } finally {
    clearTimeout(timeout);
  }
}
