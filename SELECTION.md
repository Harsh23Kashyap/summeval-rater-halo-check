# Paper selection


Gate: CPU-only Apple laptop, free tools, pip or npm code, public data, primary experiment plus its clean rerun under 30 minutes, no LLM generation, no paid API.

## Candidate 1: Evaluating Evaluation Metrics: A Framework for Analyzing NLG Evaluation Metrics using Measurement Theory

- Venue and year: EMNLP 2023 (main), pages 10967 to 10982, DOI 10.18653/v1/2023.emnlp-main.676
- Authors: Ziang Xiao (equal contribution, first author; Johns Hopkins University and Microsoft Research Montréal), Susu Zhang (equal contribution; University of Illinois Urbana-Champaign), Vivian Lai (Visa Research), Q. Vera Liao (Microsoft Research Montréal). Verified from the paper's title block and the ACL Anthology BibTeX.
- Open-access URL: https://aclanthology.org/2023.emnlp-main.676/ (PDF sha256 2bff0abf281819a16976aa38108a46df439aba451d90d932bfc84f73286e6bf6); arXiv 2305.14889
- Code: https://github.com/isle-dev/MetricEval at commit 7d3cb2e7554954b126dd9934940f96beda5d6412. License: none. The repository has no LICENSE file, setup.py declares no license, and the PyPI package metric-eval 1.0.2 lists no license field or license classifier. So the code is used only inside private/ and the mechanism is reimplemented for any public file.
- Data: the repository bundles metric_eval/data/metric_scores_long.csv (1,700 rows: 17 models by 100 CNN/DailyMail test articles, 12 expert rating columns plus normalized automatic metric scores) and a second-run file. These bundled CSVs carry no license either. The expert annotations originate in SummEval (Fabbri et al., 2021), released under the MIT License at https://github.com/Yale-LILY/SummEval, so a public reproduction can rebuild the expert-rating table from the SummEval release.
- Feasibility gate:
  - Authorship: pass (first author, Johns Hopkins affiliation on the paper).
  - Access: pass (open PDF on ACL Anthology).
  - Artifact: pass with a constraint (pip-installable pure-Python code using numpy, pandas and scipy; unlicensed, so private use and reimplementation only).
  - Data: pass (1,700 rows, under 15 MB; MIT-licensed upstream source for the expert ratings).
  - Compute fit: pass. The primary result is Table 1, the multitrait-multimethod table of 12 expert-rating columns: Kendall's tau over 17 model-level means and coefficient alpha over 100 articles per column. That is a few thousand arithmetic operations; estimated well under 1 minute per run on a CPU, rerun included. Estimate from reading the code path, not timed.
  - Scale: full scale. The whole released dataset fits, so no downscaling is needed.
  - No LLM generation and no paid API on this path. The G-Eval columns are precomputed scores in the CSV and are not needed for Table 1.
- Substance scores:
  - Scientific value 24/30: the paper argues that human ratings used as the gold standard for summarization metrics have a conflated Coherence and Relevance structure; that claim can be checked and stressed with classical statistics.
  - Centrality 23/25: first-author paper on measurement validity of NLG evaluation, the professor's stated area of human-centered model evaluation.
  - Headroom 15/20: the conclusions rest on 17 models, and Kendall's tau on 17 points has wide sampling error; the paper reports no intervals for Table 1.
  - Scale invariance 15/15: full data, no reduction.
  - Application and fit 8/10: fits a CPU laptop and a plain statistics pipeline.
  - Total 85/100.
- Result: passes the gate.

## Candidate 2: Can We Trust Item Response Theory for AI Evaluation?

- Venue and year: NeurIPS 2026 (per the professor's publication list); arXiv 2607.15190, dated 2026-07-16
- Authors (arXiv metadata): Han Jiang, Sunbeom Kwon, Jinwen Luo, Ziang Xiao, Susu Zhang. Affiliations were not checked.
- Topic from the abstract: simulation study comparing four IRT estimators on response matrices built from six LLM benchmarks.
- Code, data and license: not checked. Gate not run, because candidate 1 passed first.

## Chosen paper

Chosen paper: Evaluating Evaluation Metrics: A Framework for Analyzing NLG Evaluation Metrics using Measurement Theory (Xiao, Zhang, Lai and Liao, EMNLP 2023).

Why it won: it was the first candidate to pass the gate. Its primary result (Table 1, MTMM of SummEval expert ratings) is a classical-statistics analysis of a released human-annotation dataset, matching the field hint, and it runs at full scale in seconds. The constraint carried forward: the upstream code and its bundled CSVs have no license, so they stay in private/ and the public pipeline must reimplement the statistics and source expert ratings from the MIT-licensed SummEval release.
