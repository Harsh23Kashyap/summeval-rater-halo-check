# Baseline fidelity: Table 1 (MTMM of expert ratings)

Written on 2026-12-05 before any baseline code ran. The Verdict section is added after the run.

## Reported

Table 1 on page 9 of Xiao, Zhang, Lai and Liao (EMNLP 2023): a 12 by 12 multitrait-multimethod table over 4 traits (Coherence, Consistency, Fluency, Relevance) by 3 experts. Off-diagonal cells are Kendall's tau between model-level mean ratings over 17 models; diagonal cells are coefficient alpha with the 100 articles as items. All 78 upper-triangle cells and 12 diagonal cells are transcribed into `scripts/table1_reported.json` from the page text, checked against a render of page 9.

The ordering the paper draws from it (Section 4.2): same-trait correlations across experts run 0.40 to 0.81, and the same-expert Coherence with Relevance correlations (0.71, 0.65, 0.65) are nearly as high as the cross-expert Coherence or Relevance correlations (0.69 to 0.81).

## Ours

Two checks, both reimplemented in `src/mtmm.py` from the paper's definitions (the upstream code has no license and is not imported):

1. Released-data replay. The authors' bundled file (`metric_scores_long.csv`, 1,700 rows, 17 models by 100 articles, kept in private/ because it has no license) is fed through our statistics. This checks our pipeline against their released inputs and their printed table. No retraining is involved; Table 1 is arithmetic on ratings.
2. Public data. The MIT-licensed SummEval release (`model_annotations.aligned.jsonl`, sha256 f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab) has 1,600 rows: 16 models by 100 articles. It lacks the 17th model, `M23_dynamicmix`. A preflight on 2026-12-05 matched all 1,600 shared rows: every one of the 12 expert ratings is identical between the public file and the bundled file (1,600 of 1,600 rows, 0 mismatches). The README link to a 17-model file on Google Drive returned HTTP 404.

Setting differences: check 2 uses 16 models, not 17, so its tau cells are expected to move; Kendall tau-b from scipy 1.11.3 (pandas `corr(method="kendall")` in the upstream code also calls tau-b); alpha uses the plain covariance because no cell is missing.

## Tolerance

- Check 1 (replay, 17 models): every one of the 78 cells (66 tau, 12 alpha), rounded to 2 decimals, equals the printed value within 0.01 (allowing one rounding step). Any cell further off is a discrepancy to explain before the extension is designed on top of it.
- Check 2 (public, 16 models): no per-cell tolerance, because a model is missing. The pass condition is the paper's ordering: the mean cross-expert same-trait tau for Coherence and Relevance (6 cells) exceeds the mean same-expert Coherence with Relevance tau (3 cells), and both are at least 0.5. Diagonal alphas are reported and expected within 0.02 of the printed values, since alpha depends little on one model of 17.

## Verdict

Run on 2026-12-05 (receipts `results/receipts/baseline-replay.json.gz` and `baseline-public16.json.gz`; a first attempt crashed on JSON serialisation of a numpy integer and is kept in `results/failed/attempt-1/`).

- Check 1, replay on the authors' 17-model ratings: coefficient alpha is within tolerance, 12 of 12 diagonal cells within 0.01. Kendall tau is outside tolerance: 8 of 66 off-diagonal cells within 0.01, mean absolute difference 0.052, largest 0.17 (Expert 2 with Expert 3 Consistency: printed 0.68, ours 0.85). Tau-c, Spearman and Pearson on the same model means fit no better (8, 0 and 1 of 66 cells within 0.01). The upstream Python `MTMM` function computes tau on model means as we do; the case-study R script has no Table 1 code, so the source of the printed values was not found.
- Check 2, public 16-model data: ordering reproduced. Mean cross-expert same-trait tau for Coherence and Relevance 0.750 against same-expert Coherence with Relevance 0.632, both at least 0.5. 11 of 12 alphas lie within 0.02 of the printed values; Expert 3 Relevance is 0.876 against 0.91. Largest tau cell difference 0.20 (Expert 3 Coherence with Expert 3 Fluency: printed 0.38, ours 0.58).

Discrepancy decision: the tau cells do not reproduce, and the cause is unknown. A pooled summary-level variant was not tried, because it would read summary-level statistics on the held-out articles before the seal. The extension does not depend on the printed tau values: it uses our own statistics on public data, and the paper's qualitative ordering that motivates it does reproduce on both inputs. We proceed and label the baseline as alpha reproduced, tau ordering reproduced, tau cell values not reproduced.
