import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

function loadComparisonModule() {
  const projectRoot = process.cwd();
  const constantsSrc = fs.readFileSync(path.join(projectRoot, "src/lib/constants.ts"), "utf8");
  const comparisonSrc = fs.readFileSync(path.join(projectRoot, "src/lib/comparison.ts"), "utf8");

  const transpile = (code) =>
    ts.transpileModule(code, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    }).outputText;

  const constantsMod = { exports: {} };
  new Function("exports", "module", transpile(constantsSrc))(constantsMod.exports, constantsMod);

  const comparisonMod = { exports: {} };
  const customRequire = (id) => {
    if (id === "@/lib/constants") return constantsMod.exports;
    throw new Error(`Unexpected import: ${id}`);
  };
  new Function("exports", "require", "module", transpile(comparisonSrc))(
    comparisonMod.exports,
    customRequire,
    comparisonMod
  );
  return comparisonMod.exports;
}

async function postRecommend(payload) {
  const res = await fetch(`${BASE_URL}/api/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  assert.equal(res.status, 200, `Expected HTTP 200, got ${res.status}`);
  return await res.json();
}

async function main() {
  const { getMenuComparisonFields, reconcileComparisonSelection } = loadComparisonModule();

  const initialPayload = await postRecommend({
    datasetId: "ku_actual",
    profile: {
      allergies: ["우유"],
      strictAllergenMode: "confirmed_and_estimated",
      basePreferences: ["rice_bowl"],
    },
    selectedCafeteriaIds: ["CAF01", "CAF02", "CAF03", "CAF04", "CAF05", "CAF06"],
    dayFilter: "ALL",
    mealPeriodFilter: "ALL",
    budgetPreference: "ANY",
    caloriePreference: "ANY",
    cravingTags: [],
    naturalLanguageRequest: "",
  });

  const allInitial = [...initialPayload.topRecommendations, ...initialPayload.otherMatches];
  assert.ok(allInitial.length >= 6, "Expected >= 6 recommendations for comparison tests");

  // Query Sanhak Hall & Student Union explicitly to check estimated-price items (Case 5)
  const estPricePayload = await postRecommend({
    datasetId: "ku_actual",
    profile: {
      allergies: ["우유"],
      strictAllergenMode: "confirmed_and_estimated",
      basePreferences: [],
    },
    selectedCafeteriaIds: ["CAF04", "CAF05"],
    dayFilter: "ALL",
    mealPeriodFilter: "LUNCH",
    budgetPreference: "ANY",
    caloriePreference: "ANY",
    cravingTags: [],
    naturalLanguageRequest: "",
  });
  const estPriceCandidates = [...estPricePayload.topRecommendations, ...estPricePayload.otherMatches];
  const estPriceItem = estPriceCandidates.find(
    (item) => Array.isArray(item.menu.estimated_fields) && item.menu.estimated_fields.includes("price_krw")
  );
  assert.ok(estPriceItem, "Expected at least one menu with estimated price in CAF04/CAF05 lunch results");
  const estPriceFields = getMenuComparisonFields(estPriceItem);
  assert.equal(estPriceFields.price.isEstimated, true);
  assert.equal(estPriceFields.price.badge, "Estimated price");
  console.log(
    `[PASS] Estimated price formatting: ${estPriceItem.menu.menu_id} (${estPriceFields.menuNameEn}) -> ${estPriceFields.price.display} [${estPriceFields.price.badge}]`
  );

  // Check incomplete / estimated / unknown allergen info
  const incompleteAllergyItem = allInitial.find(
    (item) => item.menu.allergen_status === "UNKNOWN" || item.menu.allergen_status === "ESTIMATED"
  );
  assert.ok(incompleteAllergyItem, "Expected a menu with incomplete/estimated allergy info");
  const allergyFields = getMenuComparisonFields(incompleteAllergyItem);
  assert.equal(allergyFields.allergy.statusLabel, "Confirmation needed");
  assert.ok(
    !/allergy[- ]free/i.test(JSON.stringify(allergyFields)),
    "Comparison fields must never claim allergy-free"
  );
  console.log(
    `[PASS] Incomplete allergy formatting: ${incompleteAllergyItem.menu.menu_id} (status=${incompleteAllergyItem.menu.allergen_status}) -> "${allergyFields.allergy.statusLabel}"`
  );

  // Check missing/unavailable values do not invent data
  const missingFields = getMenuComparisonFields({
    ...allInitial[0],
    menu: {
      ...allInitial[0].menu,
      price_krw: 0,
      calories_kcal: 0,
      allergen_status: "UNKNOWN",
      allergens: [],
      confirmed_allergens: [],
      estimated_allergens: [],
    },
  });
  assert.equal(missingFields.price.display, "Information unavailable");
  assert.equal(missingFields.calories.display, "Information unavailable");
  assert.equal(missingFields.allergy.statusLabel, "Confirmation needed");
  console.log("[PASS] Missing value handling -> 'Information unavailable' (no guessed numbers)");

  // Check reconciliation when recommendations update (Case 7)
  const mixedPriceInitial = await postRecommend({
    datasetId: "ku_actual",
    profile: {
      allergies: ["우유"],
      strictAllergenMode: "confirmed_and_estimated",
      basePreferences: [],
    },
    selectedCafeteriaIds: ["CAF01", "CAF04", "CAF05"],
    dayFilter: "ALL",
    mealPeriodFilter: "ALL",
    budgetPreference: "B3",
    caloriePreference: "ANY",
    cravingTags: [],
    naturalLanguageRequest: "",
  });
  const mixedInitialList = [...mixedPriceInitial.topRecommendations, ...mixedPriceInitial.otherMatches];
  const highPriceItem = mixedInitialList.find((item) => item.menu.price_krw > 6000);
  const lowPriceItem = mixedInitialList.find((item) => item.menu.price_krw <= 6000);
  assert.ok(highPriceItem && lowPriceItem, "Expected both >6000 and <=6000 items in initial results");

  const refinedPayload = await postRecommend({
    datasetId: "ku_actual",
    profile: {
      allergies: ["우유"],
      strictAllergenMode: "confirmed_and_estimated",
      basePreferences: [],
    },
    selectedCafeteriaIds: ["CAF01", "CAF04", "CAF05"],
    dayFilter: "ALL",
    mealPeriodFilter: "ALL",
    budgetPreference: "B3",
    caloriePreference: "ANY",
    cravingTags: [],
    naturalLanguageRequest: "",
    refinementRequest: "Show me meals under ₩6,000.",
  });

  const refinedIds = new Set(
    [...refinedPayload.topRecommendations, ...refinedPayload.otherMatches].map((i) => i.menu.menu_id)
  );
  assert.ok(refinedIds.has(lowPriceItem.menu.menu_id));
  assert.ok(!refinedIds.has(highPriceItem.menu.menu_id));

  const reconciled = reconcileComparisonSelection(
    [lowPriceItem.menu.menu_id, highPriceItem.menu.menu_id],
    refinedPayload
  );
  assert.deepEqual(reconciled.keptIds, [lowPriceItem.menu.menu_id]);
  assert.equal(reconciled.removedCount, 1);
  assert.match(reconciled.changeNotice || "", /1 menu was removed/i);
  console.log(
    `[PASS] Update reconciliation: kept=${JSON.stringify(reconciled.keptIds)}, removed=${reconciled.removedCount}, notice="${reconciled.changeNotice}"`
  );
}

main().catch((err) => {
  console.error("COMPARISON TEST FAILED:", err);
  process.exit(1);
});
