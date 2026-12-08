# Data and licenses

| Item | Source | License | In this package |
|---|---|---|---|
| SummEval expert annotations, `model_annotations.aligned.jsonl`, sha256 f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab | Fabbri et al. 2021, https://storage.googleapis.com/sfr-summarization-repo-research/model_annotations.aligned.jsonl | MIT (copyright 2021 Alex Fabbri and co-authors) | Not shipped. Downloaded to the shared cache and checked by hash. The site ships only the Coherence and Relevance scores of the 60 cohort articles in website/public/data.json, with no summary text. |
| Authors' code and bundled CSVs, github.com/isle-dev/MetricEval at commit 7d3cb2e | Paper authors | No license file | Not shipped. Used only to read the method and to replay the baseline locally. The statistics in src/ were written fresh. |
| Paper PDF | EMNLP 2023, https://aclanthology.org/2023.emnlp-main.676/ | Not stated in the PDF | Not shipped. Cited in SOURCES.md. |
| Our code (src/, scripts/, tests/, validate/, website/) | This study | MIT, see LICENSE | Shipped. |
| Python dependencies: numpy 1.26.1, scipy 1.11.3, pytest 8.3.3 | PyPI, pinned in environment/uv.lock | BSD-3-Clause, BSD-3-Clause, MIT | Installed by uv, not shipped. |
| Site build tools: Vite, TypeScript | npm, website/package.json | MIT, Apache-2.0 | Installed by npm, not shipped. |
