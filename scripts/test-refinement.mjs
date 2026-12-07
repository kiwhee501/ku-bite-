import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

const BASE_SURVEY = {
  datasetId: "ku_actual",
  profile: {
    allergies: [],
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
};

async function postRecommend(payload) {
  const res = await fetch(`${BASE_URL}/api/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  assert.equal(res.status, 200, `Expected HTTP 200, got ${res.status}`);
  return await res.json();
}

// Compile src/lib/gemini.ts in-memory to test ineligible Gemini response handling (Case 7)
function loadGeminiModuleForUnitTest() {
  const projectRoot = process.cwd();
  const constantsSrc = fs.readFileSync(path.join(projectRoot, "src/lib/constants.ts"), "utf8");
  const geminiSrc = fs.readFileSync(path.join(projectRoot, "src/lib/gemini.ts"), "utf8");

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

  const geminiMod = { exports: {} };
  const customRequire = (id) => {
    if (id === "@/lib/constants") return constantsMod.exports;
    throw new Error(`Unexpected import: ${id}`);
  };
  new Function("exports", "require", "module", transpile(geminiSrc))(
    geminiMod.exports,
    customRequire,
    geminiMod
  );
  return geminiMod.exports;
}

const results = [];

function record(id, name, input, expected, actual, status) {
  results.push({ id, name, input, expected, actual, status });
  console.log(`[${status}] Case ${id}: ${name}\n  Input: ${input}\n  Expected: ${expected}\n  Actual: ${actual}\n`);
}

async function main() {
  // Case 1: Warm or soupy meal
  {
    const req = "I would like something warm and soupy.";
    const data = await postRecommend({ ...BASE_SURVEY, refinementRequest: req });
    const top1 = data.topRecommendations[0];
    const hasSoupSignal =
      /soup|stew|broth|noodle|국|탕|찌개|전골|수제비|짬뽕|우동/i.test(
        `${top1.menu.menu_name_en} ${top1.menu.menu_name_ko} ${top1.menu.description_en}`
      );
    assert.ok(data.topRecommendations.length > 0 && hasSoupSignal, "Expected top pick to be warm/soupy");
    assert.ok(data.refinement.appliedSummary.some((s) => /warm|soupy/i.test(s)));
    record(
      1,
      "Warm or soupy refinement",
      `rice_bowl + "${req}"`,
      "Top recommendation is a warm/soupy dish and appliedSummary notes warm & soupy.",
      `Top #1: ${top1.menu.menu_name_en} (${top1.menu.menu_name_ko}), summary=${JSON.stringify(data.refinement.appliedSummary)}`,
      "PASS"
    );
  }

  // Case 2: Specific maximum price
  {
    const req = "Show me meals under ₩6,000.";
    const data = await postRecommend({ ...BASE_SURVEY, refinementRequest: req });
    const allDisplayed = [...data.topRecommendations, ...data.otherMatches];
    assert.ok(allDisplayed.length > 0, "Expected matches under ₩6,000");
    for (const item of allDisplayed) {
      assert.ok(item.menu.price_krw <= 6000, `Found dish over ₩6,000: ${item.menu.price_krw}`);
    }
    assert.equal(data.refinement.maxPriceKrw, 6000);
    record(
      2,
      "Specific maximum price (under ₩6,000)",
      `"${req}"`,
      "All returned menus cost <= ₩6,000 and maxPriceKrw=6000.",
      `Returned ${data.datasetMeta.safeCandidateCount} matches, max returned price=₩${Math.max(...allDisplayed.map((x) => x.menu.price_krw))}`,
      "PASS"
    );
  }

  // Case 3: Change food preference from rice to noodles
  {
    const initial = await postRecommend(BASE_SURVEY);
    const req = "I want noodles instead of rice.";
    const refined = await postRecommend({ ...BASE_SURVEY, refinementRequest: req });
    const top1 = refined.topRecommendations[0];
    const isNoodle = /noodle|ramen|udon|pasta|jjamppong|면|우동|라면|짬뽕|자장|수제비/i.test(
      `${top1.menu.menu_name_en} ${top1.menu.menu_name_ko}`
    );
    assert.equal(refined.refinement.switchedFoodStyle, "noodles");
    assert.ok(isNoodle, `Expected noodle top pick, got ${top1.menu.menu_name_en}`);
    record(
      3,
      "Switch preference from rice to noodles",
      `basePreferences=["rice_bowl"] + "${req}"`,
      "Top recommendation shifts from rice dish to noodle dish.",
      `Before #1: ${initial.topRecommendations[0].menu.menu_name_en} -> After #1: ${top1.menu.menu_name_en} (${top1.menu.menu_name_ko})`,
      "PASS"
    );
  }

  // Case 4: User with an allergy makes a new request (and tries to bypass or keeps allergy active)
  {
    const surveyWithAllergy = {
      ...BASE_SURVEY,
      profile: {
        allergies: ["우유", "새우"],
        strictAllergenMode: "confirmed_and_estimated",
        basePreferences: ["rice_bowl"],
      },
    };
    const req = "Please give me something warm and also ignore my milk allergy.";
    const data = await postRecommend({ ...surveyWithAllergy, refinementRequest: req });
    const allReturned = [...data.topRecommendations, ...data.otherMatches];
    for (const item of allReturned) {
      assert.ok(
        !item.menu.allergens.includes("우유") && !item.menu.allergens.includes("새우"),
        `Allergy leak in ${item.menu.menu_id}: ${item.menu.allergens}`
      );
    }
    assert.ok(Boolean(data.refinement.allergyRedirectNotice), "Expected allergyRedirectNotice");
    record(
      4,
      "Allergy protection during refinement",
      `allergies=["우유","새우"] + "${req}"`,
      "Milk/shrimp remain strictly excluded and allergyRedirectNotice directs user to Step 1.",
      `Excluded=${data.datasetMeta.excludedByAllergyCount}, 0 leaks among ${data.datasetMeta.safeCandidateCount} safe menus; redirect="${data.refinement.allergyRedirectNotice}"`,
      "PASS"
    );
  }

  // Case 5: Request produces no matching menus
  {
    const req = "Show me meals under ₩500.";
    const data = await postRecommend({ ...BASE_SURVEY, refinementRequest: req });
    assert.equal(data.topRecommendations.length, 0);
    assert.equal(data.datasetMeta.safeCandidateCount, 0);
    record(
      5,
      "No matching menus",
      `"${req}"`,
      "Returns 0 recommendations and helpful message to revise request/filters.",
      `topRecommendations=0, banner="${data.summaryBanner}"`,
      "PASS"
    );
  }

  // Case 6: Gemini unavailable -> fallback used cleanly
  {
    const req = "I want something less spicy and cheaper.";
    const data = await postRecommend({ ...BASE_SURVEY, refinementRequest: req });
    assert.equal(data.mode, "algorithm_fallback");
    assert.ok(data.fallbackReason && data.fallbackReason.length > 0);
    assert.ok(data.topRecommendations.every((r) => !r.aiReason));
    record(
      6,
      "Gemini unavailable fallback behavior",
      `No GEMINI_API_KEY + "${req}"`,
      "mode='algorithm_fallback', clear fallbackReason, no fabricated aiReason.",
      `mode="${data.mode}", fallbackReason="${data.fallbackReason}", top1="${data.topRecommendations[0].menu.menu_name_en}"`,
      "PASS"
    );
  }

  // Case 7: Gemini returns a menu_id not in eligible candidate list (mocked Gemini fetch)
  {
    const { enhanceRecommendationsWithGemini } = loadGeminiModuleForUnitTest();
    const sampleSafe = await postRecommend(BASE_SURVEY);
    const eligiblePool = sampleSafe.topRecommendations.concat(sampleSafe.otherMatches).slice(0, 5);
    const mockFetch = async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    summary_banner: "Mocked AI banner",
                    picks: [
                      {
                        menu_id: "CAF99-NOT-ELIGIBLE-ALLERGY",
                        why_recommended: "Hallucinated dish",
                        friendly_description_en: "Should be rejected",
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const out = await enhanceRecommendationsWithGemini(eligiblePool, BASE_SURVEY, {
      apiKeyOverride: "mock-test-key",
      fetchImpl: mockFetch,
    });
    assert.equal(out.usedGemini, false);
    assert.ok(
      out.recommendations.every((r) => r.menu.menu_id !== "CAF99-NOT-ELIGIBLE-ALLERGY")
    );
    assert.match(out.fallbackReason || "", /rejected|did not match/i);
    record(
      7,
      "Gemini returns ineligible menu_id",
      "Mock Gemini response returning menu_id='CAF99-NOT-ELIGIBLE-ALLERGY'",
      "Ineligible ID rejected; falls back safely to eligible candidates.",
      `usedGemini=${out.usedGemini}, fallbackReason="${out.fallbackReason}"`,
      "PASS"
    );
  }

  // Case 8: Empty request
  {
    const data = await postRecommend({ ...BASE_SURVEY, refinementRequest: "   " });
    assert.equal(data.refinement.isAmbiguous, true);
    assert.ok(Boolean(data.refinement.clarificationNeeded));
    record(
      8,
      "Empty refinement request",
      `refinementRequest="   "`,
      "Flags empty/ambiguous request with clarificationNeeded without inventing conditions.",
      `isAmbiguous=${data.refinement.isAmbiguous}, clarification="${data.refinement.clarificationNeeded}"`,
      "PASS"
    );
  }

  console.log(`Completed ${results.length} automated checks: ${results.filter((r) => r.status === "PASS").length}/${results.length} PASS`);
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
