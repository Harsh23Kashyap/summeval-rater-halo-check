# website

Static Vite and TypeScript site for the study.

- `build/project_data.py` projects claims.json, results/extension.json and the 60 cohort articles' Coherence and Relevance ratings into `public/data.json` (scores only, no summary text). `build/check_projection.py` recomputes every projected value.
- `tools/check_export.py <export.json>` checks an exported rating sheet against the shipped data.
- `npm ci`, `npm run build` (writes `dist/`), `npm run check`, `npm run preview` (binds 127.0.0.1). `SITE_BASE` sets the base path.
- Design notes: UI-SPEC.md, palette.json, UNSLOP_REVIEW.md.
