"""Sealed extension run: summary-level Coherence and Relevance discriminant gap on the evaluation cohort.

Usage: python scripts/run_extension.py <model_annotations.aligned.jsonl>
Refuses to start if the seal is broken or results/extension.json already exists.
"""
import hashlib
import json
import os
import sys
import time

import numpy as np

PKG = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
sys.path.insert(0, os.path.join(PKG, "src"))
sys.path.insert(0, os.path.join(PKG, "..", "..", "toolkit"))
import mtmm  # noqa: E402
from prt import integrity  # noqa: E402

SEED = 20261205
REPS = 2000
DATA_SHA256 = "f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab"
OUT = os.path.join(PKG, "results", "extension.json")
PROGRESS = os.path.join(PKG, "results", "extension-progress.jsonl")
EQUIV = 0.05


def classify(ci):
    lo, hi = ci
    if hi < 0:
        return "A: rater halo (same-expert COH-REL exceeds cross-expert agreement)"
    if lo > 0:
        return "B: traits separated at summary level"
    if lo >= -EQUIV and hi <= EQUIV:
        return "tie: equivalent within 0.05"
    return "inconclusive"


def preflight(src):
    if not os.path.exists(os.path.join(PKG, "results", "freeze.json")):
        raise SystemExit("no seal: results/freeze.json missing")
    broken = integrity.check_seal(PKG)
    if broken:
        raise SystemExit(f"seal broken: {broken}")
    if os.path.exists(OUT):
        raise SystemExit("results/extension.json exists; refusing to overwrite")
    with open(src, "rb") as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    if digest != DATA_SHA256:
        raise SystemExit(f"input sha256 {digest} does not match the sealed value")


def main(src):
    preflight(src)
    started = time.time()
    rows = mtmm.load_summeval(src)
    cohort = mtmm.evaluation_cohort(sorted({r["article"] for r in rows}))
    data, models, arts = mtmm.cube(rows, cohort)
    per = mtmm.per_article_taus(data)
    integrity.append_progress(PROGRESS, {"step": "per-article taus", "articles": len(arts), "t": round(time.time() - started, 2)})
    point = mtmm.summary_stats(per, np.arange(len(arts)))
    draws = mtmm.bootstrap(lambda ix: mtmm.summary_stats(per, ix), len(arts), REPS, SEED)
    integrity.append_progress(PROGRESS, {"step": "summary bootstrap", "reps": REPS, "t": round(time.time() - started, 2)})
    sys_point = mtmm.system_stats(data, np.arange(len(models)))
    sys_draws = mtmm.bootstrap(lambda ix: mtmm.system_stats(data, ix), len(models), REPS, SEED)
    integrity.append_progress(PROGRESS, {"step": "system bootstrap", "reps": REPS, "t": round(time.time() - started, 2)})
    ci = mtmm.percentile_ci(draws[:, 0])
    rec = {
        "label": "actual local execution", "input_sha256": DATA_SHA256, "seed": SEED, "reps": REPS,
        "n_articles": len(arts), "n_models": len(models), "articles": arts,
        "primary": {"name": "summary-level delta", "value": point[0], "ci95": list(ci),
                    "halfwidth": (ci[1] - ci[0]) / 2, "outcome": classify(ci)},
        "mechanism": {"name": "summary-level method gap", "value": point[1], "ci95": list(mtmm.percentile_ci(draws[:, 1]))},
        "control": {"name": "system-level delta", "value": sys_point[0], "ci95": list(mtmm.percentile_ci(sys_draws[:, 0])),
                    "method_gap": sys_point[1]},
        "nan_article_taus": int(sum(int(np.isnan(v).sum()) for v in per.values())),
        "seconds": round(time.time() - started, 2),
    }
    with integrity.open_new(OUT) as f:
        json.dump(rec, f, indent=1)
        f.write("\n")
    print(json.dumps(rec["primary"]))


if __name__ == "__main__":
    main(sys.argv[1])
