# Jantungku

Jantungku is an Indonesian-language expert system that uses the Certainty Factor (CF) method to assess answers about exercise-induced chest pain, total cholesterol, maximum heart rate, and resting blood pressure. It reports which of its two rule-based classifications, **Jantung Normal** or **Jantung Abnormal**, has the higher score. The scores represent support from the app's rules and should only be used for educational purposes.

## Features

- Answer a questionnaire with nine confidence levels and see the resulting assessment and suggestions.
- Review your saved assessments and visualize them in a history chart.
- Use the admin dashboard to manage symptom records and view assessment history stored in the current browser.

## Run locally

Use Node.js 24 LTS and npm.

```bash
git clone https://github.com/ITakora/jantungku.git
cd jantungku
npm ci
npm run dev
```

Open the local URL printed by Vite.

Accounts, symptom records, and assessment history live in IndexedDB through Dexie. The app stores the active session in local storage. Each browser profile and site origin has its own data.

## How scoring works

1. Each answer has a confidence value from −1 to 1.
2. For each of the 15 seeded decision-tree rules, the app takes the lowest confidence among its conditions. A rule contributes when that value is positive.
3. The app multiplies that value by the rule weight and combines contributions separately for the Normal and Abnormal classifications. Ties resolve to Abnormal.

The rule definitions live in [`src/db/db.jsx`](src/db/db.jsx), and the scoring logic lives in [`src/utils/CalculateCF.js`](src/utils/CalculateCF.js).

## Stack and commands

The frontend uses React, Vite, React Router, and Tailwind CSS. Dexie provides IndexedDB access, and Recharts renders the history chart.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Preview the production build locally |
