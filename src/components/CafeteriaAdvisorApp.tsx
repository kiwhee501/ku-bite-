"use client";

import { useState, useSyncExternalStore } from "react";
import { Header } from "@/components/Header";
import { ResultsView } from "@/components/ResultsView";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { WizardStepper } from "@/components/WizardStepper";
import { StepAllergiesProfile } from "@/components/steps/StepAllergiesProfile";
import { StepBudget } from "@/components/steps/StepBudget";
import { StepCafeterias } from "@/components/steps/StepCafeterias";
import { StepCalories } from "@/components/steps/StepCalories";
import { StepCraving } from "@/components/steps/StepCraving";
import { getKuDataset } from "@/data/datasets";
import { reconcileComparisonSelection } from "@/lib/comparison";
import { PROFILE_STORAGE_KEY } from "@/lib/constants";
import {
  BudgetCategory,
  CalorieCategory,
  RecommendationApiResponse,
  SavedDietaryProfile,
} from "@/types/cafeteria";

const DEFAULT_PROFILE: SavedDietaryProfile = {
  allergies: [],
  strictAllergenMode: "confirmed_and_estimated",
  basePreferences: [],
};

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function loadInitialProfile(): { profile: SavedDietaryProfile; hasSaved: boolean } {
  try {
    const savedRaw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (savedRaw) {
      const parsed = JSON.parse(savedRaw) as SavedDietaryProfile;
      if (parsed && Array.isArray(parsed.allergies)) {
        return {
          profile: {
            allergies: parsed.allergies,
            strictAllergenMode:
              parsed.strictAllergenMode === "confirmed_only"
                ? "confirmed_only"
                : "confirmed_and_estimated",
            basePreferences: Array.isArray(parsed.basePreferences)
              ? parsed.basePreferences
              : [],
            updatedAt: parsed.updatedAt,
          },
          hasSaved: true,
        };
      }
    }
  } catch {
    // Ignore malformed localStorage
  }
  return { profile: DEFAULT_PROFILE, hasSaved: false };
}

function AdvisorContent() {
  const dataset = getKuDataset();

  const [initialSaved] = useState(loadInitialProfile);
  const [profile, setProfile] = useState<SavedDietaryProfile>(initialSaved.profile);
  const [hasSavedProfile, setHasSavedProfile] = useState<boolean>(initialSaved.hasSaved);

  const [selectedCafeteriaIds, setSelectedCafeteriaIds] = useState<string[]>(() =>
    dataset.cafeterias.map((c) => c.cafeteria_id)
  );
  const [dayFilter, setDayFilter] = useState<"ALL" | "월" | "화" | "수" | "목" | "금">("ALL");
  const [mealPeriodFilter, setMealPeriodFilter] = useState<
    "ALL" | "BREAKFAST" | "LUNCH" | "DINNER"
  >("ALL");
  const [budgetPreference, setBudgetPreference] = useState<BudgetCategory | "ANY">("ANY");
  const [caloriePreference, setCaloriePreference] = useState<CalorieCategory | "ANY">("ANY");
  const [cravingTags, setCravingTags] = useState<string[]>([]);
  const [naturalLanguageRequest, setNaturalLanguageRequest] = useState("");

  const [hasStarted, setHasStarted] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [results, setResults] = useState<RecommendationApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refinementText, setRefinementText] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [refineSequence, setRefineSequence] = useState(0);
  const [selectedComparisonIds, setSelectedComparisonIds] = useState<string[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonChangeNotice, setComparisonChangeNotice] = useState<string | null>(null);

  const handleProfileChange = (next: SavedDietaryProfile) => {
    const stamped: SavedDietaryProfile = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    setProfile(stamped);
    setHasSavedProfile(true);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleResetProfile = () => {
    setProfile(DEFAULT_PROFILE);
    setHasSavedProfile(false);
    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const fetchRecommendations = async (activeRefinement?: string) => {
    if (isLoading || isRefining) return;
    setIsLoading(true);
    setErrorMessage(null);
    setRefineError(null);
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetId: "ku_actual",
          profile,
          selectedCafeteriaIds,
          dayFilter,
          mealPeriodFilter,
          budgetPreference,
          caloriePreference,
          cravingTags,
          naturalLanguageRequest,
          ...(activeRefinement ? { refinementRequest: activeRefinement } : {}),
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }

      const payload = (await response.json()) as RecommendationApiResponse;
      const reconciled = reconcileComparisonSelection(selectedComparisonIds, payload);
      setSelectedComparisonIds(reconciled.keptIds);
      setComparisonChangeNotice(reconciled.changeNotice);
      setResults(payload);
    } catch {
      setErrorMessage("Could not generate recommendations right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefineRecommendations = async (requestText: string) => {
    if (isRefining || isLoading) return;
    setIsRefining(true);
    setRefineError(null);
    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetId: "ku_actual",
          profile,
          selectedCafeteriaIds,
          dayFilter,
          mealPeriodFilter,
          budgetPreference,
          caloriePreference,
          cravingTags,
          naturalLanguageRequest,
          refinementRequest: requestText,
        }),
      });

      if (!response.ok) {
        throw new Error(`Refinement failed (${response.status})`);
      }

      const payload = (await response.json()) as RecommendationApiResponse;
      const reconciled = reconcileComparisonSelection(selectedComparisonIds, payload);
      setSelectedComparisonIds(reconciled.keptIds);
      setComparisonChangeNotice(reconciled.changeNotice);
      setResults(payload);
      setRefinementText("");
      setRefineSequence((seq) => seq + 1);
    } catch {
      setRefineError(
        "Could not update recommendations right now. Your request was kept—please try again."
      );
    } finally {
      setIsRefining(false);
    }
  };

  const handleToggleCompare = (menuId: string) => {
    setComparisonChangeNotice(null);
    setSelectedComparisonIds((prev) =>
      prev.includes(menuId) ? prev.filter((id) => id !== menuId) : [...prev, menuId]
    );
  };

  const handleRemoveCompare = (menuId: string) => {
    setSelectedComparisonIds((prev) => prev.filter((id) => id !== menuId));
  };

  const handleSelectStep = (step: number) => {
    setResults(null);
    setIsComparing(false);
    setCurrentStep(step);
  };

  const handleGoHome = () => {
    setResults(null);
    setIsComparing(false);
    setHasStarted(false);
  };

  const weekLabel =
    dataset.start_date && dataset.end_date
      ? `${dataset.start_date.slice(5).replace("-", "/")}–${dataset.end_date
          .slice(5)
          .replace("-", "/")}`
      : undefined;

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Header
        onGoHome={handleGoHome}
        cafeteriaCount={dataset.cafeterias.length}
        menuCount={dataset.menus.length}
        weekLabel={weekLabel}
      />

      <main className="mx-auto w-full min-w-0 max-w-4xl flex-1 px-3.5 py-5 sm:px-6 sm:py-8">
        {hasStarted && (
          <WizardStepper
            currentStep={currentStep}
            isShowingResults={Boolean(results)}
            onSelectStep={handleSelectStep}
          />
        )}

        {errorMessage && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {errorMessage}
          </div>
        )}

        {!hasStarted ? (
          <WelcomeScreen
            hasSavedProfile={hasSavedProfile}
            savedAllergyCount={profile.allergies.length}
            menuCount={dataset.menus.length}
            cafeteriaCount={dataset.cafeterias.length}
            onStart={() => {
              setResults(null);
              setCurrentStep(1);
              setHasStarted(true);
            }}
          />
        ) : results ? (
          <ResultsView
            data={results}
            userAllergies={profile.allergies}
            refinementText={refinementText}
            isRefining={isRefining}
            refineError={refineError}
            refineSequence={refineSequence}
            selectedComparisonIds={selectedComparisonIds}
            isComparing={isComparing}
            comparisonChangeNotice={comparisonChangeNotice}
            onChangeRefinementText={setRefinementText}
            onRefine={handleRefineRecommendations}
            onToggleCompare={handleToggleCompare}
            onRemoveCompare={handleRemoveCompare}
            onClearCompare={() => {
              setSelectedComparisonIds([]);
              setComparisonChangeNotice(null);
            }}
            onOpenComparison={() => setIsComparing(true)}
            onCloseComparison={() => setIsComparing(false)}
            onDismissComparisonNotice={() => setComparisonChangeNotice(null)}
            onEditSurvey={(step = 1) => {
              setResults(null);
              setIsComparing(false);
              setCurrentStep(step);
            }}
            onRerun={() => fetchRecommendations(results.refinement?.rawRequest)}
          />
        ) : (
          <>
            {currentStep === 1 && (
              <StepAllergiesProfile
                profile={profile}
                hasSavedProfile={hasSavedProfile}
                onChange={handleProfileChange}
                onResetProfile={handleResetProfile}
                onNext={() => setCurrentStep(2)}
              />
            )}
            {currentStep === 2 && (
              <StepCafeterias
                cafeterias={dataset.cafeterias}
                selectedIds={selectedCafeteriaIds}
                dayFilter={dayFilter}
                mealPeriodFilter={mealPeriodFilter}
                onChangeSelectedIds={setSelectedCafeteriaIds}
                onChangeDayFilter={setDayFilter}
                onChangeMealPeriodFilter={setMealPeriodFilter}
                onBack={() => setCurrentStep(1)}
                onNext={() => setCurrentStep(3)}
              />
            )}
            {currentStep === 3 && (
              <StepBudget
                value={budgetPreference}
                onChange={setBudgetPreference}
                onBack={() => setCurrentStep(2)}
                onNext={() => setCurrentStep(4)}
              />
            )}
            {currentStep === 4 && (
              <StepCalories
                value={caloriePreference}
                onChange={setCaloriePreference}
                onBack={() => setCurrentStep(3)}
                onNext={() => setCurrentStep(5)}
              />
            )}
            {currentStep === 5 && (
              <StepCraving
                cravingTags={cravingTags}
                naturalLanguageRequest={naturalLanguageRequest}
                isLoading={isLoading}
                onChangeCravingTags={setCravingTags}
                onChangeNaturalLanguageRequest={setNaturalLanguageRequest}
                onBack={() => setCurrentStep(4)}
                onSubmit={() => fetchRecommendations()}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white py-4 text-center text-xs text-stone-500">
        KU:BITE · Your smart KU cafeteria guide · Always verify severe allergies on-site
      </footer>
    </div>
  );
}

export function CafeteriaAdvisorApp() {
  const isClient = useIsClient();

  if (!isClient) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF9F5] p-6 text-center">
        <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold text-stone-700">
            Loading KU:BITE...
          </p>
        </div>
      </div>
    );
  }

  return <AdvisorContent />;
}
