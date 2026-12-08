import os
import subprocess
import sys

import numpy as np
import pytest

PKG = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(PKG, "src"))
import mtmm  # noqa: E402


def test_alpha_parallel_items_is_one():
    x = np.arange(10, dtype=float)[:, None] * np.ones((1, 5))
    assert mtmm.coefficient_alpha(x) == pytest.approx(1.0)


def test_alpha_independent_items_near_zero():
    rng = np.random.default_rng(0)
    assert abs(mtmm.coefficient_alpha(rng.normal(size=(2000, 10)))) < 0.05


def test_tau_constant_is_nan():
    assert np.isnan(mtmm.tau([1, 1, 1], [1, 2, 3]))


def test_split_and_cohort_disjoint_and_deterministic():
    arts = [f"a{i}" for i in range(100)]
    dev, held = mtmm.split_articles(arts)
    cohort = mtmm.evaluation_cohort(arts)
    assert len(dev) == 20 and len(held) == 80 and len(cohort) == 60
    assert not set(dev) & set(cohort) and set(cohort) <= set(held)
    assert cohort == mtmm.evaluation_cohort(list(reversed(arts)))


def test_delta_sign_on_constructed_matrix():
    m = {}
    k = len(mtmm.COLUMNS)
    for i in range(k):
        for j in range(i + 1, k):
            m[(i, j)] = 0.0
    for p in mtmm.same_trait_pairs():
        m[tuple(sorted(p))] = 0.8
    for p in mtmm.same_expert_pairs():
        m[tuple(sorted(p))] = 0.5
    assert mtmm.delta_from_matrix(m) == pytest.approx(0.3)


def test_cube_rejects_missing_cells():
    row = {"article": "a", "model": "m"}
    row.update({c: 1.0 for c in mtmm.COLUMNS})
    other = dict(row, article="b", model="n")
    with pytest.raises(ValueError):
        mtmm.cube([row, other])


def test_runner_refuses_without_valid_seal(tmp_path):
    fake = tmp_path / "x.jsonl"
    fake.write_text("")
    res = subprocess.run([sys.executable, os.path.join(PKG, "scripts", "run_extension.py"), str(fake)],
                         capture_output=True, text=True)
    assert res.returncode != 0
    assert any(s in res.stderr for s in ("no seal", "seal broken", "refusing to overwrite", "does not match"))
