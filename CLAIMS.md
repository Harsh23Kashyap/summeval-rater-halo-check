# Claims

Every sentence and number intended for the site or the email. Machine-readable copy with evidence pointers: claims.json.

| ID | Claim | Label | Evidence |
|---|---|---|---|
| C1 | On 60 SummEval articles (960 summaries, 16 models), the summary-level delta was 0.007, 95% interval -0.026 to 0.042 over 2,000 article-bootstrap draws. | actual local execution | results/extension.json /primary |
| C2 | The interval sits inside plus or minus 0.05, so under the sealed rule the outcome is a tie, and the halo prediction (upper bound below 0) was not met. | actual local execution | results/extension.json /primary/outcome; PROTOCOL.md |
| C3 | The interval half-width was 0.034, under the sealed precision floor of 0.035. | actual local execution | results/extension.json /primary/halfwidth |
| C4 | Across all 6 trait pairs, same-expert cross-trait taus beat different-expert cross-trait taus by 0.031 (95% interval 0.019 to 0.044). | actual local execution | results/extension.json /mechanism |
| C5 | The control, the paper's system-level analysis on the same cohort, gave a delta of 0.114 (95% interval -0.033 to 0.325) and a method gap of -0.004. | actual local execution | results/extension.json /control |
| C6 | The system-level interval is about 5 times wider than the summary-level one and includes 0. | actual local execution | results/extension.json /control/ci95, /primary/ci95 |
| C7 | A validator written without importing the analysis code passed 15 of 15 checks, matched point values to 1e-9 and intervals within 0.01, and rejected 8 of 8 planted corruptions. | separately implemented local validation | results/extension-validation.json |
| C8 | A clean rerun in a new directory with the same locked environment matched 23 of 23 compared fields exactly. | clean rerun | results/rerun.json |
| C9 | On the authors' released 17-model ratings, coefficient alpha matched 12 of 12 diagonal cells within 0.01, but only 8 of 66 Kendall tau cells matched within 0.01 (mean absolute difference 0.052, largest 0.17), and the cause is unknown. | released-output replay | results/baseline-replay.json; BASELINE_FIDELITY.md |
| C10 | The paper's ordering reproduced on the public 16-model data: mean cross-expert same-trait tau for Coherence and Relevance 0.750 against 0.632 for the same-expert Coherence with Relevance tau. | actual local execution | results/baseline-public16.json /ordering |
| C11 | 369 of 3,960 per-article taus were undefined because a rating column was constant within an article, and were skipped. | actual local execution | results/extension.json /nan_article_taus |
| C12 | The public SummEval file has 16 models, not 17; M23_dynamicmix is missing. | actual local execution | BASELINE_FIDELITY.md |
| C13 | A fresh environment build from uv.lock is unrun; the 20 reserve articles were never read. | unrun | results/rerun.json; PROTOCOL.md |

The tau cell mismatch in C9 is framed as a difference in setup we could not identify, not as an error in the paper.
