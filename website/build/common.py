"""Shared helpers for the build and its projection check: file paths, pure-Python Kendall tau-b, the per-article sheet."""
import hashlib
import json
import math
import os

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TRAITS = ("coherence", "relevance")
EXPERTS = (1, 2, 3)


def resolve(rel):
    """Inputs live in the package, or in the shared cache two levels above it."""
    for root in (PKG, os.path.abspath(os.path.join(PKG, "..", ".."))):
        path = os.path.join(root, rel)
        if os.path.exists(path):
            return path
    raise FileNotFoundError(rel)


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def tau_b(x, y):
    """Kendall tau-b; None when either column is constant (matches scipy returning NaN)."""
    n = len(x)
    conc = disc = tx = ty = 0
    for i in range(n):
        for j in range(i + 1, n):
            dx, dy = x[i] - x[j], y[i] - y[j]
            if dx == 0 and dy == 0:
                continue
            if dx == 0:
                tx += 1
            elif dy == 0:
                ty += 1
            elif (dx > 0) == (dy > 0):
                conc += 1
            else:
                disc += 1
    denom = math.sqrt((conc + disc + tx) * (conc + disc + ty))
    return None if denom == 0 else (conc - disc) / denom


def pairs():
    """The 9 pairs behind the primary delta: 6 cross-expert same-trait, 3 same-expert Coherence with Relevance."""
    same_trait = [(f"{t}.{a}", f"{t}.{b}") for t in TRAITS for a, b in ((1, 2), (1, 3), (2, 3))]
    same_expert = [(f"coherence.{e}", f"relevance.{e}") for e in EXPERTS]
    return same_trait, same_expert


def sheet(ratings):
    """ratings: {"coherence.1": [16 scores], ...}. Returns the 9 taus and this article's gap."""
    same_trait, same_expert = pairs()
    def taus(ps):
        return [{"a": a, "b": b, "tau": tau_b(ratings[a], ratings[b])} for a, b in ps]
    st, se = taus(same_trait), taus(same_expert)
    def mean(rows):
        vals = [r["tau"] for r in rows if r["tau"] is not None]
        return sum(vals) / len(vals) if vals else None
    a, b = mean(st), mean(se)
    return {"same_trait": st, "same_expert": se, "mean_same_trait": a, "mean_same_expert": b,
            "gap": None if a is None or b is None else a - b}


def load_cohort(data_path, articles):
    keep = set(articles)
    by_article = {}
    with open(data_path, encoding="utf-8") as f:
        for line in f:
            rec = json.loads(line)
            if rec["id"] in keep:
                by_article.setdefault(rec["id"], {})[rec["model_id"]] = rec["expert_annotations"]
    return by_article


def article_record(article, by_model):
    models = sorted(by_model, key=lambda m: int(m[1:]))
    ratings = {f"{t}.{e}": [by_model[m][e - 1][t] for m in models] for t in TRAITS for e in EXPERTS}
    return {"id": article, "models": models, "ratings": ratings, **sheet(ratings)}
