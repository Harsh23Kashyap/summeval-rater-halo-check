"""Check a rating-sheet export: provenance matches the shipped data, ratings match the article, taus and gap recompute.

Usage: python3 website/tools/check_export.py <export.json>   (run from the package folder or the website folder)
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "build"))
from common import sheet  # noqa: E402


def shipped():
    for rel in ("dist/data.json", "public/data.json"):
        path = os.path.join(HERE, "..", rel)
        if os.path.exists(path):
            return json.load(open(path))
    raise SystemExit("no shipped data.json found; run npm run build first")


def close(a, b):
    return (a is None and b is None) or (a is not None and b is not None and abs(a - b) < 1e-9)


def main(path):
    exp = json.load(open(path))
    data = shipped()
    problems = []
    if exp.get("data_sha256") != data["data_sha256"]:
        problems.append("data_sha256 does not match the shipped data")
    if exp.get("package_version") != data["package_version"]:
        problems.append("package_version differs")
    known = {c["id"] for c in data["claims"]}
    if not exp.get("claim_ids") or not set(exp["claim_ids"]) <= known:
        problems.append("claim_ids missing or unknown")
    by_id = {a["id"]: a for a in data["articles"]}
    cases = exp.get("articles", [])
    if not cases:
        problems.append("no articles in export")
    for case in cases:
        src = by_id.get(case.get("id"))
        if not src:
            problems.append(f"article {case.get('id')} is not in the evaluation cohort")
            continue
        if case.get("models") != src["models"] or case.get("ratings") != src["ratings"]:
            problems.append(f"{case['id']}: ratings differ from the shipped data")
            continue
        redo = sheet(case["ratings"])
        for key in ("same_trait", "same_expert"):
            got = case.get(key, [])
            if len(got) != len(redo[key]) or any(g.get("a") != r["a"] or g.get("b") != r["b"] or not close(g.get("tau"), r["tau"]) for g, r in zip(got, redo[key])):
                problems.append(f"{case['id']}: {key} taus do not recompute")
        if not close(case.get("gap"), redo["gap"]):
            problems.append(f"{case['id']}: gap does not recompute")
    for p in problems:
        print("FAIL", p)
    print("export check", "FAIL" if problems else "PASS", f"({len(cases)} article(s))")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
