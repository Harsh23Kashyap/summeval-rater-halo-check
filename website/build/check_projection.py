"""Compare every field in dist/data.json back to claims.json, results/ and the raw ratings. Exit 1 on any difference."""
import hashlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from project_data import build  # noqa: E402

DIST = os.path.join(os.path.dirname(__file__), "..", "dist", "data.json")


def main():
    shown = json.load(open(DIST))
    expected = build()
    problems = []
    digest = shown.pop("data_sha256", None)
    if hashlib.sha256(json.dumps(shown, sort_keys=True).encode()).hexdigest() != digest:
        problems.append("data_sha256 does not match the shipped body")
    for key in sorted(set(expected) | set(shown)):
        if expected.get(key) != shown.get(key):
            problems.append(f"field {key} differs from its source")
    for p in problems:
        print("FAIL", p)
    print("projection check", "FAIL" if problems else "PASS", f"({len(shown.get('articles', []))} articles, {len(shown.get('claims', []))} claims)")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
