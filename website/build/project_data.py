"""Write public/data.json from validated results only. Fails if a validation did not pass or its input hash changed."""
import hashlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from common import PKG, article_record, load_cohort, resolve, sha256  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "data.json")
DATA_REL = "cache/datasets/summeval-annotations/model_annotations.aligned.jsonl"


def build():
    validations = [f for f in os.listdir(os.path.join(PKG, "results")) if f.endswith("-validation.json")]
    assert validations, "no validation results"
    for name in validations:
        rec = json.load(open(os.path.join(PKG, "results", name)))
        assert rec["passed"] is True, f"{name} did not pass"
        for rel, digest in rec["inputs"].items():
            assert sha256(resolve(rel)) == digest, f"{rel} changed after {name}"
    claims = json.load(open(os.path.join(PKG, "claims.json")))["claims"]
    ext = json.load(open(os.path.join(PKG, "results", "extension.json")))
    by_article = load_cohort(resolve(DATA_REL), ext["articles"])
    assert len(by_article) == ext["n_articles"], "cohort size differs from the sealed run"
    data = {
        "schema": 1,
        "package_version": "1.0.0",
        "claims": [{k: c[k] for k in ("id", "text", "display_values")} for c in claims],
        "source_sha256": ext["input_sha256"],
        "intervals": [
            {"key": "primary", "label": "Within-article delta, 60 articles", "value": ext["primary"]["value"], "ci95": ext["primary"]["ci95"], "claim": "C1"},
            {"key": "mechanism", "label": "Within-article method gap, all trait pairs", "value": ext["mechanism"]["value"], "ci95": ext["mechanism"]["ci95"], "claim": "C4"},
            {"key": "control", "label": "Control: system-level delta, same 60 articles", "value": ext["control"]["value"], "ci95": ext["control"]["ci95"], "claim": "C5"},
        ],
        "articles": [article_record(a, by_article[a]) for a in ext["articles"]],
    }
    return data


def main():
    data = build()
    body = json.dumps(data, sort_keys=True)
    data["data_sha256"] = hashlib.sha256(body.encode()).hexdigest()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump(data, f, indent=1)
    print("wrote", os.path.relpath(OUT, PKG))


if __name__ == "__main__":
    main()
