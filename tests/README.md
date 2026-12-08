# tests

`test_mtmm.py`: 7 unit tests for src/mtmm.py and the runner: alpha on parallel and independent items, NaN for a constant column, a disjoint and deterministic cohort split, the delta sign on a constructed matrix, refusal of missing cells, and the runner refusing to start without a valid seal. Run from the package folder:

```
environment/.venv/bin/python -m pytest -q tests
```
