"""Independent validator for results/extension.json.

Written from PROTOCOL.md and the raw SummEval ratings only; it does not import src/mtmm.py
or scripts/run_extension.py. Recomputes the primary endpoint, the mechanism check, the
system-level control and the undefined-tau count, checks the cohort split and the input hash,
then plants corruptions and confirms each one is rejected.

Usage: python validate/validate_extension.py <model_annotations.aligned.jsonl>
Writes results/extension-validation.json (refuses to overwrite).
"""
import copy
import hashlib
import itertools
import json
import os
import sys

import numpy as np
from scipy.stats import kendalltau

PKG = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
RECORD = os.path.join(PKG, "results", "extension.json")
OUT = os.path.join(PKG, "results", "extension-validation.json")
DATA_SHA256 = "f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab"
TRAITS = ["coherence", "consistency", "fluency", "relevance"]
EXPERTS = 3
TOL_POINT = 1e-9
TOL_CI = 0.01  # own bootstrap, different draws: interval ends must agree within 0.01
EQUIV = 0.05


def sha256(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def load(path):
    rows = [json.loads(line) for line in open(path) if line.strip()]
    ratings = {}
    for r in rows:
        ratings.setdefault(r["id"], {})[r["model_id"]] = [
            [a[t] for t in TRAITS] for a in r["expert_annotations"]]
    return ratings


def cohort_split(article_ids):
    ranked = sorted(article_ids, key=lambda a: hashlib.sha256(a.encode()).hexdigest())
    return ranked[:20], ranked[20:80], ranked[80:]


def col(e, t):
    return e * len(TRAITS) + t


def build_cube(ratings, arts):
    models = sorted(ratings[arts[0]])
    cube = np.array([[np.array(ratings[a][m], float).reshape(-1) for m in models] for a in arts])
    return cube, models  # articles x models x 12 columns


PAIRS = list(itertools.combinations(range(EXPERTS * len(TRAITS)), 2))
C, R = TRAITS.index("coherence"), TRAITS.index("relevance")
MONO = [(col(i, t), col(j, t)) for t in (C, R) for i, j in itertools.combinations(range(EXPERTS), 2)]
SAME_CR = [(col(e, C), col(e, R)) for e in range(EXPERTS)]
SAME_HET = [(col(e, a), col(e, b)) for e in range(EXPERTS) for a, b in itertools.combinations(range(4), 2)]
DIFF_HET = [tuple(sorted((col(i, a), col(j, b)))) for i, j in itertools.permutations(range(EXPERTS), 2)
            for a, b in itertools.combinations(range(4), 2)]


def tau(x, y):
    if np.all(x == x[0]) or np.all(y == y[0]):
        return np.nan
    return kendalltau(x, y, variant="b").statistic


def per_article(cube):
    return {p: np.array([tau(cube[k, :, p[0]], cube[k, :, p[1]]) for k in range(cube.shape[0])]) for p in PAIRS}


def contrasts(pair_tau):
    m = lambda ps: float(np.mean([pair_tau[p] for p in ps]))
    return m(MONO) - m(SAME_CR), m(SAME_HET) - m(DIFF_HET)


def summary_stats(per, ix):
    return contrasts({p: float(np.nanmean(v[ix])) for p, v in per.items()})


def system_stats(cube, mix):
    means = cube[:, mix, :].mean(axis=0)
    return contrasts({p: tau(means[:, p[0]], means[:, p[1]]) for p in PAIRS})


def boot(fn, n, reps, seed):
    rng = np.random.default_rng(seed + 7919)
    return np.array([fn(rng.integers(0, n, n)) for _ in range(reps)])


def ci(x):
    x = x[~np.isnan(x)]
    return float(np.percentile(x, 2.5)), float(np.percentile(x, 97.5))


def classify(lo, hi):
    if hi < 0:
        return "A"
    if lo > 0:
        return "B"
    if lo >= -EQUIV and hi <= EQUIV:
        return "tie"
    return "inconclusive"


def recompute(ratings, reps, seed):
    _, cohort, _ = cohort_split(sorted(ratings))
    cube, models = build_cube(ratings, cohort)
    per = per_article(cube)
    p = summary_stats(per, np.arange(len(cohort)))
    s = system_stats(cube, np.arange(len(models)))
    draws = boot(lambda ix: summary_stats(per, ix), len(cohort), reps, seed)
    sdraws = boot(lambda ix: system_stats(cube, ix), len(models), reps, seed)
    return {
        "cohort": cohort, "n_models": len(models),
        "delta": p[0], "delta_ci": ci(draws[:, 0]), "gap": p[1], "gap_ci": ci(draws[:, 1]),
        "sys_delta": s[0], "sys_delta_ci": ci(sdraws[:, 0]), "sys_gap": s[1],
        "nan": int(sum(int(np.isnan(v).sum()) for v in per.values())),
    }


def check(rec, rc, data_hash):
    out = []
    add = lambda name, ok, detail: out.append({"name": name, "ok": bool(ok), "detail": detail})
    add("input hash", rec["input_sha256"] == DATA_SHA256 == data_hash, f"record {rec['input_sha256'][:12]}, file {data_hash[:12]}")
    add("cohort membership and order", rec["articles"] == sorted(rc["cohort"]),
        f"{len(rec['articles'])} recorded vs {len(rc['cohort'])} recomputed (ranks 21 to 80)")
    add("counts", rec["n_articles"] == 60 and rec["n_models"] == rc["n_models"] == 16 and rec["reps"] == 2000
        and rec["seed"] == 20261205, f"articles {rec['n_articles']}, models {rec['n_models']}, reps {rec['reps']}")
    add("primary delta", abs(rec["primary"]["value"] - rc["delta"]) < TOL_POINT, f"{rec['primary']['value']} vs {rc['delta']}")
    lo, hi = rec["primary"]["ci95"]
    add("primary interval", max(abs(lo - rc["delta_ci"][0]), abs(hi - rc["delta_ci"][1])) < TOL_CI, f"{[lo, hi]} vs {list(rc['delta_ci'])}")
    add("halfwidth identity", abs(rec["primary"]["halfwidth"] - (hi - lo) / 2) < 1e-12, "halfwidth = (hi - lo) / 2")
    add("outcome label", rec["primary"]["outcome"].split(":")[0] == classify(lo, hi), f"{rec['primary']['outcome']} from {[lo, hi]}")
    add("halfwidth floor", rec["primary"]["halfwidth"] <= 0.035, f"{rec['primary']['halfwidth']:.4f} <= 0.035")
    add("mechanism gap", abs(rec["mechanism"]["value"] - rc["gap"]) < TOL_POINT, f"{rec['mechanism']['value']} vs {rc['gap']}")
    mlo, mhi = rec["mechanism"]["ci95"]
    add("mechanism interval", max(abs(mlo - rc["gap_ci"][0]), abs(mhi - rc["gap_ci"][1])) < TOL_CI, f"{[mlo, mhi]} vs {list(rc['gap_ci'])}")
    add("control delta", abs(rec["control"]["value"] - rc["sys_delta"]) < TOL_POINT, f"{rec['control']['value']} vs {rc['sys_delta']}")
    clo, chi = rec["control"]["ci95"]
    add("control interval", max(abs(clo - rc["sys_delta_ci"][0]), abs(chi - rc["sys_delta_ci"][1])) < 0.03,
        f"{[clo, chi]} vs {list(rc['sys_delta_ci'])} (tolerance 0.03, 16-model bootstrap)")
    add("control method gap", abs(rec["control"]["method_gap"] - rc["sys_gap"]) < TOL_POINT, f"{rec['control']['method_gap']} vs {rc['sys_gap']}")
    add("undefined tau count", rec["nan_article_taus"] == rc["nan"], f"{rec['nan_article_taus']} vs {rc['nan']} of {60 * len(PAIRS)} cells")
    add("pair counts", (len(MONO), len(SAME_CR), len(SAME_HET), len(set(DIFF_HET))) == (6, 3, 18, 36), "6, 3, 18, 36 pairs")
    return out


def main(src):
    if os.path.exists(OUT):
        raise SystemExit("results/extension-validation.json exists; refusing to overwrite")
    data_hash = sha256(src)
    ratings = load(src)
    rec = json.load(open(RECORD))
    rc = recompute(ratings, rec["reps"], rec["seed"])
    checks = check(rec, rc, data_hash)
    passed = all(c["ok"] for c in checks)

    tests = []

    def rejected(name, bad_rec=None, bad_ratings=None):
        r = bad_rec if bad_rec is not None else rec
        c = rc if bad_ratings is None else recompute(bad_ratings, 200, rec["seed"])
        failed = [x["name"] for x in check(r, c, data_hash) if not x["ok"]]
        tests.append({"name": name, "rejected": bool(failed), "failed_checks": failed})

    bad = copy.deepcopy(rec); bad["articles"][0], bad["articles"][1] = bad["articles"][1], bad["articles"][0]
    rejected("reorder: swap two cohort articles in the record", bad)
    bad = copy.deepcopy(rec); bad["primary"]["value"] += 0.01
    rejected("score change: primary delta plus 0.01", bad)
    bad = copy.deepcopy(rec); bad["mechanism"]["value"] -= 0.005
    rejected("score change: mechanism gap minus 0.005", bad)
    reserve = cohort_split(sorted(ratings))[2]
    bad = copy.deepcopy(rec); bad["articles"][5] = reserve[0]
    rejected("membership change: one cohort article replaced by a reserve article", bad)
    bad = copy.deepcopy(rec); bad["primary"]["outcome"] = "A: rater halo"
    rejected("label flip: outcome tie to A", bad)
    bad = copy.deepcopy(rec); bad["nan_article_taus"] += 1
    rejected("count change: undefined taus plus 1", bad)
    cohort = rc["cohort"]
    br = copy.deepcopy(ratings)
    for a in cohort:
        for m, ex in br[a].items():
            ex[0][C], ex[1][C] = ex[1][C], ex[0][C]
    rejected("raw data: swap expert 1 and 2 Coherence columns", bad_ratings=br)
    br = copy.deepcopy(ratings)
    ms = sorted(br[cohort[3]])
    vals = [br[cohort[3]][m] for m in ms]
    rot = vals[1:] + vals[:1]
    for m, v in zip(ms, rot):
        br[cohort[3]][m] = [list(v[0]), v[1], v[2]]
    br[cohort[3]][ms[0]][0][R] = br[cohort[3]][ms[0]][0][R] % 5 + 1
    rejected("raw data: rotate models within one article and change one Relevance score", bad_ratings=br)

    result = {
        "validator": "validate/validate_extension.py",
        "inputs": {"results/extension.json": sha256(RECORD),
                   "cache/datasets/summeval-annotations/model_annotations.aligned.jsonl": data_hash,
                   "PROTOCOL.md": sha256(os.path.join(PKG, "PROTOCOL.md"))},
        "passed": passed and all(t["rejected"] for t in tests),
        "checks": checks,
        "corruption_tests": tests,
        "recomputed": {"primary_endpoint": rc["delta"], "primary_ci95_own_bootstrap": list(rc["delta_ci"]),
                       "mechanism_gap": rc["gap"], "mechanism_ci95_own_bootstrap": list(rc["gap_ci"]),
                       "control_system_delta": rc["sys_delta"], "control_ci95_own_bootstrap": list(rc["sys_delta_ci"]),
                       "control_method_gap": rc["sys_gap"], "nan_article_taus": rc["nan"]},
        "notes": "Point values must match to 1e-9. Intervals come from this validator's own bootstrap "
                 "(different random draws, same 2,000 reps), so ends are compared within 0.01 (0.03 for the 16-model control).",
    }
    with open(OUT, "x") as f:
        json.dump(result, f, indent=1)
        f.write("\n")
    print(json.dumps({"passed": result["passed"], "failed": [c["name"] for c in checks if not c["ok"]],
                      "not_rejected": [t["name"] for t in tests if not t["rejected"]]}))


if __name__ == "__main__":
    main(sys.argv[1])
