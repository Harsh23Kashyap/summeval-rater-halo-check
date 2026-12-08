# Rater halo inside one article: a check of the SummEval MTMM table

An independent study of "Evaluating Evaluation Metrics: A Framework for Analyzing NLG Evaluation Metrics using Measurement Theory" (Xiao, Zhang, Lai and Liao, EMNLP 2023); not affiliated with or endorsed by its authors.

## Question

The paper's Table 1 is a multitrait-multimethod table of the SummEval expert ratings. At the level of model means, one expert's Coherence and Relevance ratings agree almost as well as two experts' ratings of the same trait. This study asks the same question inside a single article: across the 16 models that summarised it, do an expert's own Coherence and Relevance scores agree more than two experts' scores on one trait (a rater halo)?

## Finding

- Primary: on a 60-article cohort (960 summaries, 16 models), the summary-level delta was 0.007, 95% interval -0.026 to 0.042 over 2,000 article-bootstrap draws. The interval is inside plus or minus 0.05, so under the rule sealed before the run the outcome is a tie. The halo prediction (upper bound below 0) was not met.
- Control: the paper's system-level analysis on the same 60 articles gave a delta of 0.114, 95% interval -0.033 to 0.325, about 5 times wider than the primary interval and including 0.
- Mechanism check: across all 6 trait pairs, same-expert cross-trait taus beat different-expert ones by 0.031 (0.019 to 0.044), a small shared-rater effect that shows up on every trait, not only on Coherence and Relevance.

Full write-up: FINDINGS.md. Every sentence used on the site, with its evidence pointer: CLAIMS.md and claims.json.

## What was reproduced, extended and built

- Reproduced (released-output replay): Table 1 from the authors' released 17-model ratings with our own implementation of the statistics. Coefficient alpha matched 12 of 12 diagonal cells within 0.01; Kendall tau matched only 8 of 66 cells within 0.01 (mean absolute difference 0.052, largest 0.17), cause unknown. The paper's ordering reproduced on the public 16-model data (0.750 against 0.632).
- Extended and measured (actual local execution): the within-article contrast above, sealed in PROTOCOL.md before it ran.
- Application: a static page where you pick one of the 60 cohort articles, see the three experts' Coherence and Relevance marks for each model, the 9 taus and the gap, compare a second article and export the sheet as JSON. Only scores are shown, no summary text.

## Install, test, validate, rerun

Python 3.11 with uv:

```
cd environment
UV_PROJECT_ENVIRONMENT=$PWD/.venv uv sync --frozen --python 3.11
cd ..
environment/.venv/bin/python -m pytest -q tests
```

Data: download the SummEval file and check its hash (see environment/README.md; expected sha256 f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab). Place it at `../../cache/datasets/summeval-annotations/model_annotations.aligned.jsonl` relative to this folder, or at `cache/datasets/summeval-annotations/` inside it.

- Extension: `environment/.venv/bin/python scripts/run_extension.py <path to the jsonl>` writes results/extension.json and refuses to overwrite an existing one. The script imports the `prt` toolkit for seal checks.
- Validator: `environment/.venv/bin/python validate/validate_extension.py <path to the jsonl>` writes results/extension-validation.json.
- Rerun: copy PROTOCOL.md, environment/, src/, scripts/, tests/ and results/freeze.json into a new directory and run the extension there; results/rerun.json records the fields compared.

## Site

```
cd website
npm ci
npm run build
npm run check
npm run preview
```

`SITE_BASE` sets the base path (default `./`). The preview binds 127.0.0.1. Check an export with `python3 website/tools/check_export.py <export.json>`.

## Evidence labels

actual local execution (extension, mechanism, control); released-output replay (Table 1 baseline); separately implemented local validation (15 of 15 checks, 8 of 8 planted corruptions rejected); clean rerun (23 of 23 fields matched, same locked environment); locally QA checked (39 of 39 site checks); unrun (fresh environment build from uv.lock); awaiting deployment (the site).

## Limits

- 16 models, not 17: the public SummEval file lacks M23_dynamicmix.
- 369 of 3,960 per-article taus were undefined (a constant rating column within an article) and skipped.
- One dataset (CNN/DailyMail summaries) and 3 experts.
- A tie rules out differences larger than 0.05 only.
- No literature search for prior within-article MTMM contrasts, so novelty is unchecked.
- The tau mismatch in the baseline is a setup difference we could not identify, not a claimed error in the paper.

## Licenses and credits

Our code: MIT (LICENSE). SummEval annotations: Fabbri et al. 2021, MIT. Details in DATA_AND_LICENSES.md and THIRD_PARTY_NOTICES.md. The authors' repository has no license, so none of its code or files are included here; the statistics were written fresh.

Built by Harsh Kashyap.

## Running the scripts from this repository

The scripts import one helper module, prt.integrity (file hashes and run receipts), which is included in vendor/prt/. Run them from the repository root with PYTHONPATH=vendor, for example `PYTHONPATH=vendor python3 -B scripts/<script>.py`. Where a command above sets PYTHONPATH=../../toolkit, use PYTHONPATH=vendor instead.
