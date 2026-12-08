"""Discriminating-power check on the development slice only (20 articles, chosen by sha256 of the article id).

Usage: python scripts/dev_power.py <model_annotations.aligned.jsonl> <out.json>
"""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import mtmm  # noqa: E402

SEED = 20261205
REPS = 2000


def main(src, out):
    rows = mtmm.load_summeval(src)
    articles = sorted({r["article"] for r in rows})
    dev, held = mtmm.split_articles(articles)
    data, models, arts = mtmm.cube(rows, dev)
    per = mtmm.per_article_taus(data)
    n_art, n_mod = len(arts), len(models)
    point = mtmm.summary_stats(per, np.arange(n_art))
    draws = mtmm.bootstrap(lambda ix: mtmm.summary_stats(per, ix), n_art, REPS, SEED)
    sys_point = mtmm.system_stats(data, np.arange(n_mod))
    sys_draws = mtmm.bootstrap(lambda ix: mtmm.system_stats(data, ix), n_mod, REPS, SEED)
    se = float(np.nanstd(draws[:, 0], ddof=1))
    hw = {}
    for n in (20, 40, 60, 80):
        hw[str(n)] = round(1.96 * se * math.sqrt(n_art / n), 4)
    rec = {
        "slice": "development", "n_articles": n_art, "n_models": n_mod, "dev_articles": dev,
        "held_out_articles": len(held), "seed": SEED, "reps": REPS,
        "summary_level": {"delta": round(point[0], 4), "delta_ci95": [round(v, 4) for v in mtmm.percentile_ci(draws[:, 0])],
                          "delta_boot_se": round(se, 4), "method_gap": round(point[1], 4),
                          "method_gap_ci95": [round(v, 4) for v in mtmm.percentile_ci(draws[:, 1])]},
        "system_level": {"delta": round(sys_point[0], 4), "delta_ci95": [round(v, 4) for v in mtmm.percentile_ci(sys_draws[:, 0])],
                         "method_gap": round(sys_point[1], 4)},
        "projected_halfwidth_by_articles": hw,
        "nan_article_taus": int(sum(int(np.isnan(v).sum()) for v in per.values())),
        "article_tau_cells": int(sum(v.size for v in per.values())),
    }
    with open(out, "x") as f:
        json.dump(rec, f, indent=1)
        f.write("\n")
    print(json.dumps({k: rec[k] for k in ("summary_level", "system_level", "projected_halfwidth_by_articles",
                                          "nan_article_taus", "article_tau_cells")}))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
