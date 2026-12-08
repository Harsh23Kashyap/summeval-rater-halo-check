# Gap

## Demonstrated

Xiao, Zhang, Lai and Liao (EMNLP 2023) apply classical test theory to NLG metrics. On SummEval expert ratings (17 models by 100 CNN/DailyMail articles, 3 experts, 4 traits on a 5-point scale), Table 1 reports Kendall's tau between model-level mean ratings and coefficient alpha per rating column. Same-expert Coherence with Relevance correlations (0.71, 0.65, 0.65) are nearly as high as cross-expert correlations on the same trait (0.69 to 0.81), and an ordinal four-factor model (Appendix A.4) gives a high Coherence and Relevance factor correlation. The paper reads this as a conflated validity structure in the expert ratings. Assumptions: model means over 100 articles are the unit, and 17 models are enough to rank the correlations.

## Reproducible here

- Coefficient alpha: all 12 diagonal cells of Table 1 reproduce within 0.01 from the authors' released ratings (`results/baseline-replay.json`).
- Tau cells: 8 of 66 reproduce within 0.01 with tau-b on model means; mean absolute difference 0.052, largest 0.17. The paper's qualitative ordering does reproduce: mean cross-expert same-trait tau for Coherence and Relevance 0.73 against a same-expert Coherence with Relevance mean of 0.66 (17 models); 0.75 against 0.63 on the public 16-model SummEval file. See BASELINE_FIDELITY.md.
- All inputs are public: the SummEval annotation file (MIT) matches the authors' bundled ratings on 1,600 of 1,600 shared rows.

## Weakness

1. Every Table 1 correlation rests on n = 17 model means and no interval is reported. On a 20-article development slice with 16 models, the system-level gap between cross-expert and same-expert correlations was 0.026 with a model-bootstrap 95% interval of (-0.12, 0.19): the system-level table cannot tell "nearly as high" from "much lower".
2. System-level correlations mix two sources: systems that are good at both traits (between-model quality) and raters who let one impression drive both scores (halo). Table 1 cannot separate them, yet only the second one is a fault of the rating process, which is what the paper's remedies (revise guidelines, retrain raters) target.

## Prior work

- SummEval (Fabbri et al., 2021, TACL, https://aclanthology.org/2021.tacl-1.24/) is the source of the ratings. It was not read in this stage, so whether it reports a within-article MTMM contrast is unchecked.
- The paper's own CFA (Appendix A.4) estimates factor correlations over all ratings; it does not split between-model from within-article variance.
- No literature search was run at quick depth, so later work that may have done this is not checked.

## Outcomes

- Useful: a summary-level gap whose 95% interval excludes 0 in either direction, which says whether the conflation lives in the raters (halo) or in the systems.
- Tie: the interval lies inside plus or minus 0.05: same-expert Coherence with Relevance agreement matches cross-expert agreement within the margin.
- Failure: an interval wider than the precision floor (half-width over 0.035), or one that straddles 0 and a margin bound, which is reported as inconclusive.
