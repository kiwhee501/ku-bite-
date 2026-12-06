import { BudgetCategory, CalorieCategory } from "@/types/cafeteria";

export interface AllergenOption {
  ko: string;
  en: string;
  emoji: string;
  category: "Common" | "Meat & Seafood" | "Nuts & Grains" | "Produce & Other";
}

export const ALLERGEN_OPTIONS: AllergenOption[] = [
  { ko: "난류", en: "Eggs", emoji: "🥚", category: "Common" },
  { ko: "우유", en: "Milk / Dairy", emoji: "🥛", category: "Common" },
  { ko: "밀", en: "Wheat / Gluten", emoji: "🌾", category: "Nuts & Grains" },
  { ko: "대두", en: "Soybeans", emoji: "🫘", category: "Nuts & Grains" },
  { ko: "땅콩", en: "Peanuts", emoji: "🥜", category: "Nuts & Grains" },
  { ko: "호두", en: "Walnuts", emoji: "🌰", category: "Nuts & Grains" },
  { ko: "잣", en: "Pine Nuts", emoji: "🌲", category: "Nuts & Grains" },
  { ko: "메밀", en: "Buckwheat", emoji: "🍝", category: "Nuts & Grains" },
  { ko: "새우", en: "Shrimp", emoji: "🦐", category: "Meat & Seafood" },
  { ko: "게", en: "Crab", emoji: "🦀", category: "Meat & Seafood" },
  { ko: "조개류", en: "Shellfish", emoji: "🦪", category: "Meat & Seafood" },
  { ko: "오징어", en: "Squid", emoji: "🦑", category: "Meat & Seafood" },
  { ko: "고등어", en: "Mackerel", emoji: "🐟", category: "Meat & Seafood" },
  { ko: "돼지고기", en: "Pork", emoji: "🐷", category: "Meat & Seafood" },
  { ko: "쇠고기", en: "Beef", emoji: "🐄", category: "Meat & Seafood" },
  { ko: "닭고기", en: "Chicken", emoji: "🍗", category: "Meat & Seafood" },
  { ko: "복숭아", en: "Peach", emoji: "🍑", category: "Produce & Other" },
  { ko: "토마토", en: "Tomato", emoji: "🍅", category: "Produce & Other" },
  { ko: "아황산류", en: "Sulfites", emoji: "🧪", category: "Produce & Other" },
];

export const ALLERGEN_KO_TO_EN: Record<string, string> = Object.fromEntries(
  ALLERGEN_OPTIONS.map((item) => [item.ko, item.en])
);

export const ALLERGEN_KO_TO_EMOJI: Record<string, string> = Object.fromEntries(
  ALLERGEN_OPTIONS.map((item) => [item.ko, item.emoji])
);

export interface PreferenceOption {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

export const BASE_PREFERENCE_OPTIONS: PreferenceOption[] = [
  {
    id: "rice_bowl",
    label: "Rice & Bowls",
    emoji: "🍚",
    description: "Bibimbap, rice bowls & sets",
  },
  {
    id: "noodles",
    label: "Noodles & Pasta",
    emoji: "🍜",
    description: "Ramen, udon, jjamppong",
  },
  {
    id: "soup_stew",
    label: "Soups & Stews",
    emoji: "🍲",
    description: "Warm broths, jjigae, gukbap",
  },
  {
    id: "mild_friendly",
    label: "Mild / Non-Spicy",
    emoji: "😌",
    description: "Gentle, zero-heat flavors",
  },
  {
    id: "spicy_friendly",
    label: "Love Spicy",
    emoji: "🌶️",
    description: "Kimchi stew, chili broths",
  },
  {
    id: "crispy_fried",
    label: "Crispy & Cutlets",
    emoji: "🍤",
    description: "Donkatsu, fried chicken",
  },
  {
    id: "no_pork",
    label: "Avoid Pork",
    emoji: "🚫",
    description: "Pork-free / halal-conscious",
  },
  {
    id: "no_beef",
    label: "Avoid Beef",
    emoji: "🌿",
    description: "Chicken, seafood, or plant",
  },
  {
    id: "seafood_lover",
    label: "Seafood Friendly",
    emoji: "🦐",
    description: "Fish, shrimp, squid, clams",
  },
  {
    id: "light_healthy",
    label: "Light & Fresh",
    emoji: "🥗",
    description: "Lower-cal & clean bowls",
  },
];

export interface BudgetOption {
  value: BudgetCategory | "ANY";
  label: string;
  emoji: string;
  range: string;
  hint: string;
}

export const BUDGET_OPTIONS: BudgetOption[] = [
  {
    value: "ANY",
    label: "Any Budget",
    emoji: "✨",
    range: "No limit",
    hint: "Best match at any price",
  },
  {
    value: "B1",
    label: "Ultra Budget",
    emoji: "🪙",
    range: "< ₩3,000",
    hint: "₩1,000 breakfast & snacks",
  },
  {
    value: "B2",
    label: "Student Standard",
    emoji: "💵",
    range: "₩3,000 – 4,999",
    hint: "Daily campus & dorm meals",
  },
  {
    value: "B3",
    label: "Mid-Range",
    emoji: "🍱",
    range: "₩5,000 – 6,999",
    hint: "Specials, cutlets & Alumni Hall",
  },
  {
    value: "B4",
    label: "Hearty / Premium",
    emoji: "🥩",
    range: "₩7,000 – 9,999",
    hint: "Big sets & faculty plates",
  },
  {
    value: "B5",
    label: "Special Dining",
    emoji: "🥂",
    range: "₩10,000+",
    hint: "Songrim courses & specialty",
  },
];

export interface CalorieOption {
  value: CalorieCategory | "ANY";
  label: string;
  emoji: string;
  range: string;
  hint: string;
}

export const CALORIE_OPTIONS: CalorieOption[] = [
  {
    value: "ANY",
    label: "Any Calories",
    emoji: "🌈",
    range: "Flexible",
    hint: "No calorie goal today",
  },
  {
    value: "C1",
    label: "Light Bite",
    emoji: "🥗",
    range: "< 400 kcal",
    hint: "Quick snack or light breakfast",
  },
  {
    value: "C2",
    label: "Moderate",
    emoji: "🥣",
    range: "400 – 599 kcal",
    hint: "Clean & class-friendly",
  },
  {
    value: "C3",
    label: "Balanced Meal",
    emoji: "🍽️",
    range: "600 – 799 kcal",
    hint: "Standard full lunch/dinner",
  },
  {
    value: "C4",
    label: "Hearty & Filling",
    emoji: "🍛",
    range: "800 – 999 kcal",
    hint: "Cutlets, rich stews & sets",
  },
  {
    value: "C5",
    label: "High Energy",
    emoji: "🔥",
    range: "1,000+ kcal",
    hint: "Big plates & full courses",
  },
];

export interface CravingOption {
  id: string;
  label: string;
  emoji: string;
  hint: string;
}

export const CRAVING_OPTIONS: CravingOption[] = [
  { id: "warm_soup", label: "Warm & Soupy", emoji: "🍲", hint: "Cozy broth for today" },
  { id: "not_spicy", label: "Gentle & Mild", emoji: "🥛", hint: "Easy on the stomach" },
  { id: "spicy_kick", label: "Spicy Kick", emoji: "🌶️", hint: "Bold Korean heat" },
  { id: "high_protein", label: "Protein-Rich", emoji: "🍗", hint: "Meat, egg, or tofu" },
  { id: "quick_bite", label: "Quick & Easy", emoji: "⚡", hint: "Fast counter pick" },
  { id: "korean_classic", label: "Korean Classic", emoji: "🇰🇷", hint: "Stews, bulgogi, bibimbap" },
  { id: "crispy_comfort", label: "Crispy Comfort", emoji: "🍤", hint: "Cutlets & rich sauces" },
  { id: "light_fresh", label: "Light & Clean", emoji: "🌿", hint: "Fresh, not greasy" },
];

export const DAY_OPTIONS: Array<{ value: "ALL" | "월" | "화" | "수" | "목" | "금"; label: string }> = [
  { value: "ALL", label: "All Week" },
  { value: "월", label: "Mon" },
  { value: "화", label: "Tue" },
  { value: "수", label: "Wed" },
  { value: "목", label: "Thu" },
  { value: "금", label: "Fri" },
];

export const MEAL_PERIOD_OPTIONS: Array<{
  value: "ALL" | "BREAKFAST" | "LUNCH" | "DINNER";
  label: string;
}> = [
  { value: "ALL", label: "Any Time" },
  { value: "BREAKFAST", label: "🌅 Breakfast" },
  { value: "LUNCH", label: "☀️ Lunch" },
  { value: "DINNER", label: "🌙 Dinner" },
];

export const EXAMPLE_NL_PROMPTS: string[] = [
  "Warm, non-spicy soup with rice under ₩6,000",
  "Quick & light breakfast under 550 kcal",
  "Crispy comfort food or noodles for lunch",
  "Classic Korean dish for a first-timer!",
];

export const PROFILE_STORAGE_KEY = "ku_cafeteria_saved_profile_v1";
