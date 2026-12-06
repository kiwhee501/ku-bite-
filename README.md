# KU:BITE — Your smart KU cafeteria guide

English-only, mobile-friendly Next.js web app recommending Korea University cafeteria menus for international students using a hybrid architecture (deterministic safety & scoring engine + optional server-side Gemini AI).

## Features

- **5-Step Responsive Survey**:
  1. Allergies & Saved Profile (auto-saved to `localStorage` across visits)
  2. Available Cafeteria Buildings Today (multi-select, no distance dependency) + optional Day/Meal filter
  3. Budget Tier (`B1`–`B5` or Any)
  4. Calorie Target (`C1`–`C5` or Any)
  5. Today's Craving Tags & Optional Natural Language Request
- **Strict Allergy Exclusion Gate**: Allergies are hard exclusions before ranking—never treated as soft penalties. Supports Strict Mode (confirmed + recipe-estimated) and Confirmed-Only Mode (shows warnings for estimated/unverified items).
- **Hybrid AI + Safe Fallback**:
  - When `GEMINI_API_KEY` is configured on the server, `/api/recommend` sends only pre-filtered safe candidates to Gemini for natural-language ranking, personalized explanations, and international-student-friendly English descriptions.
  - When `GEMINI_API_KEY` is missing or unreachable, the app runs seamlessly using the local deterministic scoring engine.
- **KU Cafeteria Menu Data**: Powered by Korea University cafeteria data (`src/data/kuActualMenus.json`, 161 menus across 6 campus halls).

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
