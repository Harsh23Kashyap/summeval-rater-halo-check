# validate

`validate_extension.py <jsonl>`: an independent check of results/extension.json, written from PROTOCOL.md and the raw ratings without importing src/ or scripts/. It recomputes every endpoint with its own bootstrap, checks the cohort and input hash, and plants 8 corruptions that must each be rejected. Writes results/extension-validation.json (refuses to overwrite).
