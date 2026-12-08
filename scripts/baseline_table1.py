"""Baseline: rebuild Table 1 from released ratings and compare it with the printed table.

Usage: python scripts/baseline_table1.py <ratings file> <out.json> [--bundled]
  default input: SummEval model_annotations.aligned.jsonl; --bundled: the authors' long CSV.
Refuses to overwrite an existing output.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import mtmm  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))


def reported_matrix():
    with open(os.path.join(HERE, "table1_reported.json")) as f:
        rep = json.load(f)
    k = len(rep["columns"])
    m = np.full((k, k), np.nan)
    for i, row in enumerate(rep["upper_triangle_rows"]):
        for off, v in enumerate(row):
            m[i, i + off] = m[i + off, i] = v
    return m


def main(argv):
    src, out = argv[1], argv[2]
    bundled = "--bundled" in argv
    rows = mtmm.load_bundled_csv(src) if bundled else mtmm.load_summeval(src)
    data, models, arts = mtmm.cube(rows)
    ours = mtmm.system_table(data)
    rep = reported_matrix()
    k = len(mtmm.COLUMNS)
    cells = []
    for i in range(k):
        for j in range(i, k):
            cells.append({"row": mtmm.COLUMNS[i], "col": mtmm.COLUMNS[j], "kind": "alpha" if i == j else "tau",
                          "reported": rep[i, j], "ours": round(float(ours[i, j]), 4),
                          "abs_diff_rounded": round(abs(round(float(ours[i, j]), 2) - rep[i, j]), 4)})
    taus = [c for c in cells if c["kind"] == "tau"]
    alphas = [c for c in cells if c["kind"] == "alpha"]
    cross = float(np.mean([ours[i, j] for i, j in mtmm.same_trait_pairs()]))
    same = float(np.mean([ours[i, j] for i, j in mtmm.same_expert_pairs()]))
    record = {
        "input": os.path.basename(src), "input_kind": "bundled CSV" if bundled else "SummEval jsonl",
        "n_models": len(models), "n_articles": len(arts), "models": models,
        "cells": cells,
        "max_abs_diff_tau": max(c["abs_diff_rounded"] for c in taus),
        "max_abs_diff_alpha": max(c["abs_diff_rounded"] for c in alphas),
        "cells_within_0.01": int(sum(c["abs_diff_rounded"] <= 0.0100001 for c in cells)), "cells_total": len(cells),
        "ordering": {"mean_cross_expert_same_trait_COH_REL": round(cross, 4),
                     "mean_same_expert_COH_REL": round(same, 4),
                     "cross_exceeds_same": cross > same, "both_at_least_0.5": min(cross, same) >= 0.5},
    }
    with open(out, "x") as f:
        json.dump(record, f, indent=1)
        f.write("\n")
    print(json.dumps({k2: record[k2] for k2 in ("n_models", "max_abs_diff_tau", "max_abs_diff_alpha",
                                                "cells_within_0.01", "cells_total", "ordering")}))


if __name__ == "__main__":
    main(sys.argv)
