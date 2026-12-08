# scripts

- `run_extension.py <jsonl>`: the sealed extension on the 60-article cohort; writes results/extension.json (refuses to overwrite) and checks the seal first.
- `baseline_table1.py <ratings> <out.json> [--bundled]`: rebuilds Table 1 and compares it with the printed values in `table1_reported.json`.
- `dev_power.py`: the 20-article development check used to size the cohort before the seal.

Run each with `environment/.venv/bin/python` from the package folder. The `prt` toolkit must sit at `../../toolkit`.
