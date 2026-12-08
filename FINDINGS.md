# Findings

Source paper: Xiao, Zhang, Lai and Liao, "Evaluating Evaluation Metrics: A Framework for Analyzing NLG Evaluation Metrics using Measurement Theory" (EMNLP 2023), Table 1. Data: the public SummEval expert ratings (Fabbri et al. 2021, MIT license), 16 models.

## Primary result

Question: inside one article, across the 16 models that summarised it, do an expert's own Coherence and Relevance scores agree more than two experts' scores on the same trait (a rater halo)?

On the 60-article evaluation cohort (960 summaries, 16 models), the summary-level delta was 0.007, with a 95% interval from -0.026 to 0.042 over 2,000 article-bootstrap draws (half-width 0.034, under the sealed precision floor of 0.035). Delta is the mean cross-expert same-trait tau for Coherence and Relevance minus the mean same-expert Coherence with Relevance tau. The interval sits inside plus or minus 0.05, so under the sealed rule the outcome is a tie. Within an article, an expert's Coherence and Relevance scores agree with each other about as well as two experts' scores on one trait do. The halo prediction (upper bound below 0) was not met. Label: actual local execution.

Mechanism check: across all 6 trait pairs, same-expert cross-trait taus beat different-expert cross-trait taus by 0.031 (95% interval 0.019 to 0.044). That gap is above 0, which points to a small shared-rater effect spread over all traits, not one confined to Coherence and Relevance.

## Control beside it

The control is the paper's own analysis on the same cohort: tau between model means over the 60 articles, bootstrapped over the 16 models. The system-level delta was 0.114 (95% interval -0.033 to 0.325) and the system-level method gap was -0.004. With only 16 models, that interval is about 5 times wider than the summary-level one and includes 0, so the system-level view cannot tell a halo from separated traits on this cohort.

## Checks on the result

- Separately implemented local validation: a validator written from the protocol and the raw ratings, without importing the analysis code, passed 15 of 15 checks. Its point values matched to 1e-9 and its own bootstrap intervals matched within 0.01. It rejected 8 of 8 planted corruptions.
- Clean rerun: 23 of 23 compared fields matched exactly, in a new directory using the same locked environment.

## What failed

- Baseline tau cells did not reproduce. We fed the authors' released 17-model ratings through our reimplementation: coefficient alpha matched in 12 of 12 diagonal cells within 0.01, but only 8 of 66 Kendall tau cells matched within 0.01 (mean absolute difference 0.052, largest 0.17). Tau-c, Spearman and Pearson fit no better. We did not find the code that produced the printed tau values, so the cause is unknown. Our setup may differ from the authors' in some step we could not see.
- The paper's ordering did reproduce. On the public 16-model data the mean cross-expert same-trait tau for Coherence and Relevance was 0.750 against 0.632 for the same-expert Coherence with Relevance tau.
- The first baseline attempt crashed on JSON serialisation of a numpy integer. We fixed it and reran, and the crashed attempt is kept.

## Limits

- 16 models, not 17. The public SummEval file lacks M23_dynamicmix, and the 17-model link in the upstream README returned HTTP 404.
- 369 of 3,960 per-article taus were undefined because one rating column was constant within an article. Those taus were skipped in each pair's mean.
- One dataset (CNN/DailyMail summaries) with 3 experts. The result may not carry over to other tasks or rater pools.
- A tie is equivalence within the 0.05 margin we chose. Smaller differences are not ruled out.
- No literature search for prior within-article multitrait-multimethod contrasts was done, so novelty is unchecked.

## Unrun

- A fresh environment build from uv.lock. The clean rerun reused the existing locked venv. To run it: `uv sync --frozen` into a new directory, then the rerun command recorded in results/rerun.json.
- The 20 reserve articles (ranks 81 to 100) were never read, by design.
