# PulseFuel — Calories, Macros & Vitamins Tracker

A self-contained, zero-dependency nutrition and fitness web app designed for active college students and young adults. Track daily calories, protein, carbs, fats, fiber, hydration, and 11 key vitamins & minerals — with zero backend, zero sign-up, and 100% browser-local privacy.

## Features

- **Today Dashboard**: Interactive SVG calorie ring, macro progress bars (Protein, Carbs, Fat, Fiber), workout calorie burn adjustment, hydration quick-tracker, 1-tap favorites, and meal-by-meal logging.
- **Vitamins & Micros**: Tracks 5 vitamins (A, C, D, B12, Folate) and 6 minerals/electrolytes (Iron, Calcium, Potassium, Magnesium, Zinc, Sodium) with % Daily Value progress and 1-click high-source food suggestions.
- **Food Library & Custom Meals**: 115+ built-in everyday foods & specific cooking ingredients (including an `Ingredients & Sauces` category for oils, sauces, condiments, flours, and seeds) with full macro + micronutrient profiles, search/category filtering, favorites pinning, and a custom food creator.
- **First-Time Guided Tour**: Interactive step-by-step walkthrough on first launch (and replayable anytime via the `?` button).
- **Goals & Trends**: Diet presets (*Lean Cut*, *Lean Bulk*, *Athletic Recomp*, *Low-Carb / Keto*, *Plant-Powered*, *Custom*), Mifflin-St Jeor BMR/TDEE calculator, 7-day calorie trend chart, dark/light mode, and JSON export/import backup.

## Run Locally

Because PulseFuel uses pure HTML, CSS, and vanilla JavaScript with no build step:

- **Option 1**: Double-click `index.html` to open it directly in any browser.
- **Option 2**: Serve locally via Python:
  ```bash
  python3 -m http.server 8000
  ```
  Then open `http://localhost:8000`.

## Host Online for Free

PulseFuel is 100% static and ready to deploy on any free static host:

1. **Netlify Drop (Fastest, 30 seconds)**: Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag-and-drop this project folder.
2. **GitHub Pages**: Push this folder to a GitHub repository, then go to **Settings → Pages → Deploy from branch (`main` / root)**.
3. **Cloudflare Pages / Vercel**: Connect your repository (or upload the folder via CLI) with **no build command** and output directory set to `.` (root).
