# Plan: withdraw `assertImportGraph` (#50, #102)

Checked against `main` at 9412542 on 2026-12-27.

## Where it stands

`20-contract.md` declares `assertImportGraph`, `ModuleName`, `ModuleImport` and three error codes.
None is implemented. `tests/content/import-graph.test.ts` enforces the import rules through a test
helper, and its 54 tests pass.

## Decision needed

**A (recommended): withdraw the declaration.** The rules are already enforced, with tests showing each
one can fail. A second implementation would add a public surface that only a test would call.

**B: implement it** (what #50 asks for) and move the helper's rules onto it.

## Steps for A

1. Contract: remove the signature, the two types and the three error codes, and point `V16` at the test
   file as what enforces it. Check the rules `V16` lists against the test one by one, and add any missing.
2. Fix the contract's note that lists these as a scaffold awaiting implementation.
3. Decision-log entry. Close #50 and #102.

## Done when

Every rule under `V16` names a test that fails on a planted import.
