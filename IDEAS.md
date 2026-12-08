# Ideas

## Candidates

1. Summary-level MTMM split (chosen). Compute Table 1's key contrast inside each article, across the 16 models, then average over articles. This removes the article effect and lets a rater halo show apart from model-level quality.
2. Interval estimates for Table 1. Model-level bootstrap and jackknife intervals for every system-level cell, to show which of the paper's orderings 16 or 17 models can support.
3. Crowd against expert MTMM. Repeat Table 1 with the 5 crowd workers per summary in the same file and test whether the Coherence and Relevance conflation is larger for crowd raters.
4. Rater-specific halo index. For each expert, the partial correlation of Coherence and Relevance after removing the other two experts' mean ratings of the same summary.

## Novelty check

Not searched (quick depth). The closest paper met in the reading is SummEval (Fabbri et al., 2021, https://aclanthology.org/2021.tacl-1.24/), cited by the paper for the ratings and their dimensions. SummEval itself was not read in this stage, so whether it or later work already reports a within-article same-expert against cross-expert contrast is unchecked. The chosen idea is unverified as new.

## Chosen hypothesis

Mechanism: a rater halo. When one expert reads a summary, a single overall impression drives both the Coherence and the Relevance score, so that expert's two scores agree more than two experts' ratings of the same trait agree.

Endpoint: delta = mean cross-expert same-trait Kendall tau-b for Coherence and Relevance (6 expert pairs) minus mean same-expert Coherence with Relevance tau-b (3 experts), with tau-b computed across the 16 models inside each article and averaged over articles. 95% article-bootstrap interval.

Outcomes that can be told apart:
- A, halo: interval entirely below 0.
- B, traits separated within articles: interval entirely above 0; the system-level conflation then comes from between-model quality, not the raters.
- Tie: interval inside plus or minus 0.05.
- Otherwise inconclusive.

Mechanism check: if a halo is the cause, it should also show across all trait pairs: same-expert heterotrait correlations exceed different-expert heterotrait correlations (MTMM method variance), with an interval above 0.
