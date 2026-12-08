# Feasibility

Checked 2026-12-05 on the CPU-only Apple laptop (arm64, macOS 26).

## Tools

- uv 0.11.31 (Homebrew), CPython 3.11.15.
- numpy 1.26.1, scipy 1.11.3, pytest 8.3.3, pinned in `environment/pyproject.toml` and locked in `environment/uv.lock` (sha256 5350edfd6c1213437887414e68fd202d45d1372c593fcaf962f94142b1e042bb). pandas is not used.

Install commands used:

```
cd environment
uv lock --python 3.11
UV_PROJECT_ENVIRONMENT=$PWD/.venv uv sync --frozen --python 3.11
```

The first sync took 1 minute 52 seconds to download numpy and scipy wheels.

## Inputs

| Input | Source | sha256 | License |
|---|---|---|---|
| model_annotations.aligned.jsonl (1,600 rows, 16 models by 100 articles) | https://storage.googleapis.com/sfr-summarization-repo-research/model_annotations.aligned.jsonl, linked from the SummEval README | f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab | MIT (SummEval LICENSE, sha256 277a0ce9704840854ff8d31b8a6adbc4af73f5688eb4a8820e372ed10fff850e) |
| Authors' bundled ratings, metric_scores_long.csv (1,700 rows, 17 models) | github.com/isle-dev/MetricEval at 7d3cb2e | not used by public code | none; private/ only, baseline replay only |

Both downloaded files sit in the shared cache under `datasets/summeval-annotations/`, outside the package.

## Preflight

- 1,600 of 1,600 public rows match the bundled file on all 12 expert ratings; the public file lacks the 17th model, M23_dynamicmix. The README's 17-model Google Drive link returned HTTP 404.
- `pytest -q tests`: 7 passed in 3.20 s.
- Baseline replay 1.75 s, public baseline 1.60 s, development power check 31.4 s (2,000 bootstrap draws at each of two levels), all from receipts in `results/receipts/`.
- The sealed extension is projected at about 1.5 minutes on 60 articles (scaled from the 20-article timing); not run.
