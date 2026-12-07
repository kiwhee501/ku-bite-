# KU:BITE — Your smart KU cafeteria guide

English-only, mobile-friendly Next.js web app recommending Korea University cafeteria menus for international students using a hybrid architecture (deterministic safety & scoring engine + optional server-side Gemini AI).

## Features

- **5-Step Responsive Survey**:
  1. Allergies & Saved Profile (auto-saved to `localStorage` across visits)
  2. Available Cafeteria Buildings Today (multi-select, no distance dependency) + optional Day/Meal filter
  3. Budget Tier (`B1`–`B5` or Any)
  4. Calorie Target (`C1`–`C5` or Any)
  5. Today's Craving Tags & Optional Natural Language Request
- **Results-Page Refinement ("Still looking for something else?")**: After viewing recommendations, users can enter an additional natural-language request at the bottom of the results page (e.g., *"I want something warmer, less spicy, and under ₩6,000."*). The server re-evaluates the full eligible dataset while preserving allergy exclusions, shows a clear summary of applied conditions (or asks for clarification if ambiguous), and scrolls back to the top of the updated results.
- **Side-by-Side Menu Comparison**: On any recommendation card (Top 3 Picks or More Safe Options), users can click **`Add to comparison`** to select menus, view the count and selected chips in the comparison bar, remove items anytime, and open **`Compare Selected`** once 2+ menus are chosen. The comparison table renders menu name (EN/KO), cafeteria, price (flagging **`Estimated price`** when applicable), estimated calories, and recorded allergy status (**`Confirmation needed`** for incomplete/estimated records, kept separate from the user's own excluded allergies) without making an AI call. If recommendations are refreshed or refined, still-eligible selections remain and removed ones trigger a notice.
- **Strict Allergy Exclusion Gate**: Allergies are hard exclusions before ranking—never treated as soft penalties. Supports Strict Mode (confirmed + recipe-estimated) and Confirmed-Only Mode (shows warnings for estimated/unverified items). Natural-language requests cannot bypass or alter saved allergies.
- **Hybrid AI + Safe Fallback**:
  - When `GEMINI_API_KEY` is configured on the server, `/api/recommend` sends only pre-filtered safe candidates (top 12) to Gemini and verifies every returned `menu_id` against the eligible candidate list.
  - When `GEMINI_API_KEY` is missing or unreachable, the app runs seamlessly using the local deterministic scoring engine (`Smart Match Engine (Local Fallback)`) and clearly displays the active mode.
- **KU Cafeteria Menu Data**: Powered by Korea University cafeteria data (`src/data/kuActualMenus.json`, 160 menus across 6 campus halls).

## Testing the Refinement Feature

1. Start the dev server (`npm run dev`) and complete the 5-step survey.
2. Scroll past the Top 3 Picks and More Safe Options to **"Still looking for something else?"** at the bottom of the results page.
3. Try requests such as:
   - `"I would like something warm and soupy."`
   - `"Show me meals under ₩6,000."`
   - `"I want noodles instead of rice."`
   - `"Remove my milk allergy"` (verifies allergy protection & redirects to Step 1)
   - Empty submission or ambiguous text like `"something else"` (verifies validation / clarification prompt).
4. Run the automated verification suites (with the local server running):
   ```bash
   node scripts/test-refinement.mjs
   node scripts/test-comparison.mjs
   ```

## Using & Testing the Menu Comparison Feature

1. Complete the 5-step survey to view recommendations.
2. Click **`Add to comparison`** on two or more cards (across **Top 3 Picks** and **More Safe Options**).
3. Use the **Compare Menus** bar (or `Compare →` button) to view selected menus side by side.
4. Click **`Remove`** on any column inside the table (or `×` on a chip) to remove a menu, or **`Back to Recommendations`** to return to cards.
5. Update recommendations via **`Still looking for something else?`** (e.g., `"under ₩6,000"`) and verify that still-present menus stay selected while removed menus are pruned with a notice.

## Local Development

```bash
npm install
npm run dev
```

To enable Gemini AI enhancements locally, copy `.env.example` to `.env.local` and set your server-side key:

```bash
cp .env.example .env.local
```

## Updating & Auto-Syncing KU Cafeteria Data

To manually sync the latest weekly menus from Korea University's 4 weekly cafeteria pages (`504`, `505`, `506`, `508`) while preserving fixed menus (`CAF01`, `CAF06`):

```bash
npm run sync-menus
```

### Automated Weekly Sync (GitHub Actions + Vercel)

A GitHub Actions workflow (`.github/workflows/weekly-menu-sync.yml`) runs every **Monday at 08:30 AM KST** (plus manual trigger via `workflow_dispatch`):

1. Push this repository to GitHub and import it into Vercel.
2. *(Optional)* Add `GEMINI_API_KEY` in GitHub **Settings → Secrets and variables → Actions** so newly appearing dishes receive Gemini-generated English descriptions and allergen/calorie estimates (without it, the script falls back to its built-in Korean-to-English rules).
3. Whenever menus change, GitHub Actions commits `src/data/kuActualMenus.json` and Vercel automatically redeploys.

To convert a raw markdown YAML dataset into `src/data/kuActualMenus.json`:

```bash
npm run convert-data -- /path/to/cafeteria_raw_data.md
```
