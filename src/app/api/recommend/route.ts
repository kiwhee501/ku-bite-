import { NextRequest, NextResponse } from "next/server";
import { getKuDataset } from "@/data/datasets";
import { enhanceRecommendationsWithGemini } from "@/lib/gemini";
import { runDeterministicRecommender } from "@/lib/recommender";
import { applyRefinementToSurvey } from "@/lib/refinement";
import { RecommendationApiResponse, SurveyInput } from "@/types/cafeteria";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<SurveyInput>;
    const dataset = getKuDataset();

    const baseInput: SurveyInput = {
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
      refinementRequest:
        typeof body.refinementRequest === "string"
          ? body.refinementRequest.slice(0, 500)
          : undefined,
    };

    const hasRefinement = typeof baseInput.refinementRequest === "string";
    const refinementPlan = hasRefinement
      ? applyRefinementToSurvey(baseInput, baseInput.refinementRequest ?? "")
      : null;

    const effectiveInput = refinementPlan ? refinementPlan.effectiveInput : baseInput;
    const interpretation = refinementPlan ? refinementPlan.interpretation : undefined;

    const deterministic = runDeterministicRecommender(
      dataset,
      effectiveInput,
      interpretation
    );

    const aiResult = await enhanceRecommendationsWithGemini(
      deterministic.safeCandidates,
      effectiveInput
    );

    // Ensure ambiguous fallback requests still surface clarification cleanly
    let finalInterpretation = interpretation;
    if (
      finalInterpretation &&
      finalInterpretation.isAmbiguous &&
      aiResult.usedGemini
    ) {
      finalInterpretation = {
        ...finalInterpretation,
        isAmbiguous: false,
        clarificationNeeded: undefined,
        appliedSummary: [`Analyzed by ${aiResult.model || "Gemini"}: "${finalInterpretation.rawRequest}"`],
      };
    }

    const allRanked = aiResult.recommendations;
    const topRecommendations = allRanked.slice(0, 3);
    const otherMatches = allRanked.slice(3, 18);

    const defaultBanner =
      topRecommendations.length > 0
        ? hasRefinement && finalInterpretation?.appliedSummary.length
          ? `Updated picks (${finalInterpretation.appliedSummary.join(" · ")}) — ${deterministic.safeCandidates.length} allergy-safe matches.`
          : `Found ${deterministic.safeCandidates.length} allergy-safe options across your selected cafeterias.`
        : "No menus matched all your conditions—try adjusting your request or survey filters.";

    const responsePayload: RecommendationApiResponse = {
      mode: aiResult.usedGemini ? "hybrid_ai" : "algorithm_fallback",
      geminiModel: aiResult.model,
      fallbackReason: aiResult.fallbackReason,
      summaryBanner: aiResult.summaryBanner || defaultBanner,
      refinement: finalInterpretation,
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
