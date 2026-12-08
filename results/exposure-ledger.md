# Exposure ledger

What was computed on which articles before the seal. Articles are ranked by sha256 of the article id: ranks 1 to 20 are the development slice, ranks 21 to 80 the evaluation cohort, ranks 81 to 100 a reserve.

| Date | What | Articles | Level | Statistic seen |
|---|---|---|---|---|
| 2026-12-05 | Row match between public and bundled ratings | all 100 | raw ratings, equality only | match count |
| 2026-12-05 | Baseline Table 1, replay and public | all 100 | system (model means) | full 12 by 12 system-level table, alpha per column |
| 2026-12-05 | Correlation variant check (tau-c, Spearman, Pearson) | all 100 | system | cell differences from Table 1 |
| 2026-12-05 | Discriminating-power check | ranks 1 to 20 only | summary (within article) and system | delta, method gap, bootstrap intervals |

Consequence: the control (system-level delta) has been seen on a 100-article superset of the cohort; the primary endpoint (summary-level delta) and the mechanism check have not been computed on any cohort or reserve article.
