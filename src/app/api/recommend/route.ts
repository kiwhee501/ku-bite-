import { NextRequest, NextResponse } from "next/server";
import { getKuDataset } from "@/data/datasets";
import { enhanceRecommendationsWithGemini } from "@/lib/gemini";
import { runDeterministicRecommender } from "@/lib/recommender";
import { RecommendationApiResponse, SurveyInput } from "@/types/cafeteria";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<SurveyInput>;
    const dataset = getKuDataset();

    const sanitizedInput: SurveyInput = {
      datasetId: "ku_actual",
      profile: {
        allergies: Array.isArray(body.profile?.allergies) ? body.profile.allergies : [],
        strictAllergenMode:
          body.profile?.strictAllergenMode === "confirmed_only"
            ? "confirmed_only"
            : "confirmed_and_estimated",
        basePreferences: Array.isArray(body.profile?.basePreferences)
          ? body.profile.basePreferences
          : [],
      },
      selectedCafeteriaIds: Array.isArray(body.selectedCafeteriaIds)
        ? body.selectedCafeteriaIds
        : [],
      dayFilter: body.dayFilter ?? "ALL",
      mealPeriodFilter: body.mealPeriodFilter ?? "ALL",
      budgetPreference: body.budgetPreference ?? "ANY",
      caloriePreference: body.caloriePreference ?? "ANY",
      cravingTags: Array.isArray(body.cravingTags) ? body.cravingTags : [],
      naturalLanguageRequest:
        typeof body.naturalLanguageRequest === "string"
          ? body.naturalLanguageRequest.slice(0, 500)
          : "",
    };

    const deterministic = runDeterministicRecommender(dataset, sanitizedInput);
    const aiResult = await enhanceRecommendationsWithGemini(
      deterministic.safeCandidates,
      sanitizedInput
    );

    const allRanked = aiResult.recommendations;
    const topRecommendations = allRanked.slice(0, 3);
    const otherMatches = allRanked.slice(3, 18);

    const defaultBanner =
      topRecommendations.length > 0
        ? `Found ${deterministic.safeCandidates.length} allergy-safe options across your selected cafeterias.`
        : "No menus matched all your filters—try expanding your cafeteria selection or relaxing budget/calorie filters.";

    const responsePayload: RecommendationApiResponse = {
      mode: aiResult.usedGemini ? "hybrid_ai" : "algorithm_fallback",
      geminiModel: aiResult.model,
      fallbackReason: aiResult.fallbackReason,
      summaryBanner: aiResult.summaryBanner || defaultBanner,
      datasetMeta: {
        dataset_id: dataset.dataset_id,
        dataset_label: dataset.dataset_label,
        is_sample: false,
        totalMenusInDataset: dataset.menus.length,
        cafeteriaFilteredCount: deterministic.cafeteriaFilteredCount,
        safeCandidateCount: deterministic.safeCandidates.length,
        excludedByAllergyCount: deterministic.excludedByAllergy.length,
      },
      topRecommendations,
      otherMatches,
      excludedByAllergy: deterministic.excludedByAllergy,
    };

    return NextResponse.json(responsePayload);
  } catch (error) {
    console.error("Recommendation API error:", error);
    return NextResponse.json(
      { error: "Failed to process cafeteria recommendation request." },
      { status: 400 }
    );
  }
}
