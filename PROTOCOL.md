# Protocol: is the Coherence and Relevance conflation a rater halo?

## Status at registration

UNRUN; locally frozen on 2026-12-05 by `python3 -m prt seal`. The baseline and a 20-article development check ran before the seal (BASELINE_FIDELITY.md, `results/dev-power.json`, `results/exposure-ledger.md`). The extension below has not run.

## Question

Xiao et al. (EMNLP 2023, Table 1) find that one expert's Coherence and Relevance ratings correlate nearly as highly across models as two experts' ratings of the same trait. Inside a single article, across the models that summarised it, do an expert's own Coherence and Relevance scores agree more than two experts' ratings of the same trait agree (a rater halo), or less (the traits are separated, and the system-level conflation comes from models that are good at both)?

## Hypothesis

Rater halo: one overall impression of a summary drives both of an expert's Coherence and Relevance scores. Prediction: the summary-level delta (defined under Primary endpoint) is below 0, and the mechanism check (same-expert heterotrait minus different-expert heterotrait tau, all trait pairs) is above 0.

## Data

SummEval expert annotations, `model_annotations.aligned.jsonl`, sha256 f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab, MIT license: 1,600 summaries from 16 models on 100 CNN/DailyMail test articles, each rated by 3 experts on Coherence, Consistency, Fluency and Relevance (1 to 5). The runner refuses any other hash. Crowd ratings in the same file are not used.

## Evaluation cohort

Articles are ranked by sha256 of the article id. Ranks 1 to 20 are the development slice (used before the seal). The evaluation cohort is ranks 21 to 80: 60 articles, 960 summaries. Ranks 81 to 100 are a reserve that this protocol never reads.

Cohort size from the discriminating-power check on the development slice (`results/dev-power.json`): the article-bootstrap standard error of delta was 0.0273 on 20 articles, giving projected 95% half-widths of 0.038 at 40 articles, 0.031 at 60 and 0.027 at 80. The precision floor is a half-width of at most 0.035 (the half-width at which a true delta of 0.05 would be detected with about 80% power at two-sided 0.05: 0.05 times 1.96 over 2.80). 60 is the smallest size tried that clears it. The first plan used all 80 held-out articles; it was cut to 60 at this check to keep a reserve.

## Methods

For each article, for each pair of the 12 rating columns (3 experts by 4 traits), Kendall tau-b across the 16 models (scipy 1.11.3). A pair whose ratings are constant within an article gives an undefined tau and is skipped in that pair's mean over articles (153 of 1,320 article-pair cells on the development slice). Each pair's tau is averaged over the cohort's articles. Code: `src/mtmm.py`, runner `scripts/run_extension.py`.

## Control

The paper's own analysis on the same cohort: the system-level delta, with tau-b between model means over the 60 cohort articles and a 95% bootstrap over the 16 models. It uses the same ratings and the same pairs, so the only difference is the level of aggregation.

## Primary endpoint

delta = (mean of the 6 cross-expert same-trait taus: Coherence and Relevance, expert pairs 1-2, 1-3, 2-3) minus (mean of the 3 same-expert Coherence with Relevance taus), summary level, on the 60-article cohort. Reported with a 95% percentile interval from 2,000 article-bootstrap draws, seed 20261205.

Numerical target (decision rule):
- A, halo: upper bound below 0.
- B, traits separated: lower bound above 0.
- Tie: interval inside plus or minus 0.05.
- Otherwise inconclusive.

## Analysis plan

- Independent unit: the article (ratings of the 16 summaries of one article share the source text). Clustering is handled by resampling whole articles.
- Minimum detectable effect: 0.05 in delta at about 80% power, given the projected half-width of 0.031 at 60 articles.
- Discordant-pair floor: not applicable; the endpoint is a mean of correlations, not a paired win rate.
- Equivalence margin for a tie: plus or minus 0.05.
- Method: percentile bootstrap, 2,000 draws, seed 20261205, for the primary endpoint, the mechanism check and the control.
- Inconclusive: any interval that fits none of A, B or tie, or a half-width above 0.035. An inconclusive result is reported as such and not rerun on the reserve.

## Secondary measures

- Mechanism check: summary-level method gap = mean same-expert heterotrait tau (6 trait pairs by 3 experts, 18 pairs) minus mean different-expert heterotrait tau (6 trait pairs by 6 ordered expert pairs, 36 pairs), with its interval. A halo predicts a gap above 0.
- System-level method gap on the cohort (reported, no decision rule).
- Count of undefined per-article taus.

## Costs

CPU only. The 20-article development check took 31.4 s; the cohort run is projected at about 1.5 minutes. No network after the data download, no model inference.

## Rerun tolerance

A clean rerun in a fresh environment from `uv.lock` must reproduce every number in `results/extension.json` exactly (same seed, same draw order), except `seconds`. Any difference is a non-match and is reported, not retried.

## Failure handling

The runner stops if the seal is broken, the input hash differs, or `results/extension.json` exists. A crash keeps its receipt and partial output in `results/failed/` and is fixed only through `AMENDMENT-1.md` and a new run directory. The reserve articles are never used to rescue an inconclusive result.

## Validation scope

A separate validator, written by a different agent from raw ratings and this protocol without importing `src/mtmm.py`, recomputes delta and the method gap on the cohort and runs corruption tests (swap two experts' Coherence columns; shuffle models within one article). Not written yet.

## Unrun

- The extension: `cd <workspace>/toolkit && python3 -m prt heavy -- ./environment/.venv/bin/python ./scripts/run_extension.py <workspace>/cache/datasets/summeval-annotations/model_annotations.aligned.jsonl`
- The validator and the clean rerun.
- Any literature search for prior work on within-article MTMM contrasts.
