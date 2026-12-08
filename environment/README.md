# Environment

Python 3.11 with numpy 1.26.1, scipy 1.11.3 and pytest 8.3.3, locked in `uv.lock`.

On a fresh machine with uv installed:

```
cd environment
UV_PROJECT_ENVIRONMENT=$PWD/.venv uv sync --frozen --python 3.11
cd ..
environment/.venv/bin/python -m pytest -q tests
```

Data: download the SummEval expert annotations and check the hash before any run:

```
curl -L -o model_annotations.aligned.jsonl https://storage.googleapis.com/sfr-summarization-repo-research/model_annotations.aligned.jsonl
shasum -a 256 model_annotations.aligned.jsonl
# expect f0d4166e0cdeb439b387c4449634b067b7e9f721b9ef4c2b722f6b7550d3d6ab
```

No GPU, no credentials and no network access are needed after the download.
