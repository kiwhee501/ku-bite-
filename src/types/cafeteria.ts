export type DatasetSourceId = "ku_actual";

export type BudgetCategory = "B1" | "B2" | "B3" | "B4" | "B5";
export type CalorieCategory = "C1" | "C2" | "C3" | "C4" | "C5";
export type AllergenStatus = "CONFIRMED" | "ESTIMATED" | "MIXED" | "UNKNOWN";
export type MealPeriod = "BREAKFAST" | "LUNCH" | "DINNER" | "UNKNOWN";
export type AllergenStrictness = "confirmed_and_estimated" | "confirmed_only";

export interface CafeteriaInfo {
  cafeteria_id: string;
  cafeteria_name: string;
  cafeteria_name_en: string;
  short_name_en: string;
  menu_type: "FIXED" | "WEEKLY";
  count: number;
  location: string;
  location_en: string;
  campus_zone: string;
  hours: string;
  hours_en: string;
  source?: string;
}

export interface MenuItem {
  menu_id: string;
  menu_name_ko: string;
  menu_name_en: string;
  menu_name_zh?: string;
  description_en: string;
  description_zh?: string;
  price_krw: number;
  budget_category: BudgetCategory;
  cafeteria_id: string;
  cafeteria_name: string;
  location: string;
  menu_type: "FIXED" | "WEEKLY";
  serving_date: string | null;
  day_of_week: string | null;
  meal_period: MealPeriod;
  available_days: string[];
  meal_components: string[];
  calories_kcal: number;
  calorie_category: CalorieCategory;
  ingredients: string[];
  allergens: string[];
  confirmed_allergens: string[];
  estimated_allergens: string[];
  allergen_status: AllergenStatus;
  corner?: string;
  price_options_krw?: Record<string, number>;
  optional_sides?: string[];
  origin_notes?: string[];
  estimated_fields?: string[];
  estimation_comment?: string;
  source?: string;
}

export interface DatasetBundle {
  dataset_id: DatasetSourceId;
  dataset_label: string;
  is_sample: boolean;
  start_date: string | null;
  end_date: string | null;
  cafeterias: CafeteriaInfo[];
  menus: MenuItem[];
}

export interface SavedDietaryProfile {
  allergies: string[];
  strictAllergenMode: AllergenStrictness;
  basePreferences: string[];
  updatedAt?: string;
}

export interface SurveyInput {
  datasetId: DatasetSourceId;
  profile: SavedDietaryProfile;
  selectedCafeteriaIds: string[];
  dayFilter: "ALL" | "월" | "화" | "수" | "목" | "금";
  mealPeriodFilter: "ALL" | "BREAKFAST" | "LUNCH" | "DINNER";
  budgetPreference: BudgetCategory | "ANY";
  caloriePreference: CalorieCategory | "ANY";
  cravingTags: string[];
  naturalLanguageRequest: string;
  refinementRequest?: string;
}

export interface RefinementInterpretation {
  rawRequest: string;
  appliedSummary: string[];
  clarificationNeeded?: string;
  allergyRedirectNotice?: string;
  maxPriceKrw?: number;
  preferCheaper?: boolean;
  switchedFoodStyle?: "noodles" | "rice" | "soup" | null;
  spiceOverride?: "less_spicy" | "more_spicy" | null;
  isAmbiguous: boolean;
}

export interface ScoreBreakdown {
  budget: number;
  calories: number;
  preferences: number;
  cravingAndQuery: number;
  total: number;
}

export interface SafetyWarning {
  type: "estimated_allergens" | "unknown_allergen_status" | "unconfirmed_hours" | "estimated_nutrition";
  message: string;
}

export interface RecommendedMenu {
  menu: MenuItem;
  cafeteria: CafeteriaInfo | undefined;
  score: ScoreBreakdown;
  matchReasons: string[];
  aiReason?: string;
  friendlyDescriptionEn: string;
  orderingTip?: string;
  safetyWarnings: SafetyWarning[];
}

export interface ExcludedMenuSummary {
  menu_id: string;
  menu_name_en: string;
  menu_name_ko: string;
  cafeteria_name_en: string;
  matchedAllergens: string[];
  matchedSource: "confirmed" | "estimated";
}

export interface RecommendationApiResponse {
  mode: "hybrid_ai" | "algorithm_fallback";
  geminiModel?: string;
  fallbackReason?: string;
  summaryBanner: string;
  refinement?: RefinementInterpretation;
  datasetMeta: {
    dataset_id: DatasetSourceId;
    dataset_label: string;
    is_sample: boolean;
    totalMenusInDataset: number;
    cafeteriaFilteredCount: number;
    safeCandidateCount: number;
    excludedByAllergyCount: number;
  };
  topRecommendations: RecommendedMenu[];
  otherMatches: RecommendedMenu[];
  excludedByAllergy: ExcludedMenuSummary[];
}
