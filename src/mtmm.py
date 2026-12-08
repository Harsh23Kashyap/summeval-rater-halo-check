"""MTMM statistics for SummEval expert ratings, reimplemented from the paper's definitions (Xiao et al., EMNLP 2023).

System level: Kendall tau-b between model means (Table 1 off-diagonal); coefficient alpha with articles as items
and models as respondents (Table 1 diagonal). Summary level: Kendall tau-b across the models within one article,
averaged over articles.
"""
import csv
import hashlib
import json
import math

import numpy as np
from scipy.stats import kendalltau

TRAITS = ("COH", "CON", "FLU", "REL")
FULL = {"COH": "coherence", "CON": "consistency", "FLU": "fluency", "REL": "relevance"}
EXPERTS = (1, 2, 3)
COLUMNS = tuple(f"Expert.{e}.{t}" for t in TRAITS for e in EXPERTS)


def load_summeval(path):
    """Rows of {article, model, Expert.e.TRAIT} from SummEval model_annotations.aligned.jsonl."""
    rows = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            rec = json.loads(line)
            row = {"article": rec["id"], "model": rec["model_id"]}
            for i, ann in enumerate(rec["expert_annotations"]):
                for t in TRAITS:
                    row[f"Expert.{i + 1}.{t}"] = float(ann[FULL[t]])
            rows.append(row)
    return rows


def load_bundled_csv(path):
    """Rows from the bundled long CSV (test_id, model_id, Expert.e.TRAIT, ...)."""
    rows = []
    with open(path, encoding="utf-8") as f:
        for rec in csv.DictReader(f):
            row = {"article": rec["test_id"], "model": rec["model_id"]}
            for c in COLUMNS:
                row[c] = float(rec[c])
            rows.append(row)
    return rows


def cube(rows, articles=None):
    """Array [column, model, article] plus the sorted model and article ids. Every cell must be present."""
    if articles is not None:
        keep = set(articles)
        rows = [r for r in rows if r["article"] in keep]
    models = sorted({r["model"] for r in rows})
    arts = sorted({r["article"] for r in rows})
    mi = {m: i for i, m in enumerate(models)}
    ai = {a: i for i, a in enumerate(arts)}
    out = np.full((len(COLUMNS), len(models), len(arts)), np.nan)
    for r in rows:
        for c, col in enumerate(COLUMNS):
            out[c, mi[r["model"]], ai[r["article"]]] = r[col]
    if np.isnan(out).any():
        raise ValueError("incomplete model by article grid")
    return out, models, arts


def tau(x, y):
    t = kendalltau(x, y).statistic
    return float(t) if t is not None and not math.isnan(t) else float("nan")


def coefficient_alpha(mat):
    """Alpha with columns as items and rows as respondents: n/(n-1) * (1 - trace(C)/sum(C))."""
    c = np.cov(mat, rowvar=False)
    n = c.shape[0]
    return float(n / (n - 1) * (1 - np.trace(c) / c.sum()))


def system_table(data):
    """12 by 12 matrix: tau-b over model means off the diagonal, coefficient alpha on it."""
    means = data.mean(axis=2)
    k = len(COLUMNS)
    out = np.zeros((k, k))
    for i in range(k):
        out[i, i] = coefficient_alpha(data[i])
        for j in range(i + 1, k):
            out[i, j] = out[j, i] = tau(means[i], means[j])
    return out


def summary_table(data):
    """12 by 12 matrix of per-article tau-b across models, averaged over articles (NaN articles skipped)."""
    k = len(COLUMNS)
    per = per_article_taus(data)
    out = np.eye(k)
    for (i, j), v in per.items():
        out[i, j] = out[j, i] = float(np.nanmean(v))
    return out


def per_article_taus(data):
    """{(i, j): array over articles of tau-b across models}, for i < j."""
    k, _, n_art = data.shape
    res = {}
    for i in range(k):
        for j in range(i + 1, k):
            res[(i, j)] = np.array([tau(data[i, :, a], data[j, :, a]) for a in range(n_art)])
    return res


def idx(expert, trait):
    return COLUMNS.index(f"Expert.{expert}.{trait}")


def same_trait_pairs(traits=("COH", "REL")):
    return [(idx(a, t), idx(b, t)) for t in traits for a, b in ((1, 2), (1, 3), (2, 3))]


def same_expert_pairs(t1="COH", t2="REL"):
    return [(idx(e, t1), idx(e, t2)) for e in EXPERTS]


def hetero_pairs():
    """(monomethod, heteromethod) heterotrait pairs: same expert different trait, different experts different trait."""
    mono, hetero = [], []
    for a in range(len(TRAITS)):
        for b in range(a + 1, len(TRAITS)):
            for e1 in EXPERTS:
                for e2 in EXPERTS:
                    pair = tuple(sorted((idx(e1, TRAITS[a]), idx(e2, TRAITS[b]))))
                    (mono if e1 == e2 else hetero).append(pair)
    return mono, hetero


def _key(i, j):
    return (i, j) if i < j else (j, i)


def delta_from_matrix(m):
    """Mean cross-expert same-trait tau (COH, REL) minus mean same-expert COH-REL tau."""
    a = np.mean([m[_key(i, j)] for i, j in same_trait_pairs()])
    b = np.mean([m[_key(i, j)] for i, j in same_expert_pairs()])
    return float(a - b)


def method_gap_from_matrix(m):
    mono, hetero = hetero_pairs()
    return float(np.mean([m[p] for p in mono]) - np.mean([m[p] for p in hetero]))


def summary_stats(per, art_index):
    """Primary endpoint and mechanism check from per-article taus restricted to a resample of article indices."""
    m = {k: float(np.nanmean(v[art_index])) for k, v in per.items()}
    return delta_from_matrix(m), method_gap_from_matrix(m)


def system_stats(data, model_index):
    means = data[:, model_index, :].mean(axis=2)
    m = {}
    k = len(COLUMNS)
    for i in range(k):
        for j in range(i + 1, k):
            m[(i, j)] = tau(means[i], means[j])
    return delta_from_matrix(m), method_gap_from_matrix(m)


def bootstrap(fn, n_units, reps, seed):
    rng = np.random.default_rng(seed)
    draws = [fn(rng.integers(0, n_units, n_units)) for _ in range(reps)]
    return np.array(draws)


def percentile_ci(draws, level=0.95):
    lo, hi = np.nanpercentile(draws, [(1 - level) / 2 * 100, (1 + level) / 2 * 100])
    return float(lo), float(hi)


def split_articles(articles, dev_size=20):
    """Development slice: the dev_size articles with the smallest sha256(article id); the rest is held out."""
    ranked = sorted(articles, key=lambda a: hashlib.sha256(a.encode()).hexdigest())
    return sorted(ranked[:dev_size]), sorted(ranked[dev_size:])


def evaluation_cohort(articles, dev_size=20, cohort_size=60):
    """Sealed cohort: the next cohort_size articles in sha256 order after the development slice."""
    ranked = sorted(articles, key=lambda a: hashlib.sha256(a.encode()).hexdigest())
    return sorted(ranked[dev_size:dev_size + cohort_size])
