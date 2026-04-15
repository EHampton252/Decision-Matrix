# Decision Matrix

A customizable weighted decision matrix built with React + Vite. Use it to compare multiple options across weighted criteria and surface the best choice quantitatively.

## Features

- **Editable title** — click the heading to rename your matrix
- **Add / remove criteria** — customize the rows (e.g. Cost, Location, Quality)
- **Weights** — assign each criterion an importance weight from 1–10
- **Add / remove options** — add as many decision columns as you need and rename them inline
- **Scores** — rate each option on each criterion from 1–10
- **Live weighted totals** — scores × weights are calculated instantly; a bar chart and "Best" badge highlight the winner
- **Summary line** — shows which option scored highest and by how much

## Getting started

```bash
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

## How weighted scoring works

Each cell score is multiplied by the criterion weight:

```
Weighted score = score × weight
Total for option = Σ (score × weight) across all criteria
```

Higher totals indicate a better fit given your priorities.

## Tech stack

- [React 19](https://react.dev/)
- [Vite](https://vite.dev/)
