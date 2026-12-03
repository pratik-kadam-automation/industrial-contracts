# CLAUDE.md: read this first (industrial-contracts)

Rules and state for anyone working in this repo, by hand or with an assistant. Owner: P. Kadam. Keep it current in the same pull request as any change.

## What this is
The shared data formats (contracts) of ProtoProbe, the edge agent, `industrial-backend` and the HMI: one synthetic fixture and one README each, pinned by SHA-256, plus a check that the copies in the other repos are identical.

## Standing rules
1. **Private repo, synthetic data only.** Clients are `acme`, gateways `GW_ACME_001_000001`, addresses 127.0.0.1 or documentation ranges. No real names, IPs, tags, tokens or keys. The lease fixture is signed by a TEST key whose private half was discarded; production keys never go in any repo.
2. **A contract change is deliberate.** Change the fixture AND its README AND re-pin (`npm run pin`) in the same pull request, say what changed in `docs/CHANGELOG.md`, and open the matching PRs in every consumer repo (`consumers.json`). Never change a contract in a consumer first.
3. **A breaking change gets a new version folder** (`.../2/`), not an edit of `/1/`. Old versions stay until no consumer reads them.
4. Everything goes through a pull request from a branch. No force-push. The owner merges and pushes tags.
5. **Report honestly** what was tested: the copies were compared on the owner's clones; nothing here ran against a real PLC or server.
6. Fixtures are LF files (`.gitattributes`); the comparison ignores line endings so a Windows checkout does not break it.

## Checks before a PR
    node scripts/check.js
    npm test
    node scripts/check-consumer.js protoprobe=<path> industrial-backend=<path>     # when you changed a fixture

## State on 2026-12-03
Created. Four contracts with fixtures taken from the identical copies in ProtoProbe and `industrial-backend` (compared: all eight copies match). `agent-config/1` and `agent-api/0` still live in `industrial-edge-agent` and are NOT moved yet. `site-model/1` has a proposed v1 fixture and validator (no program produces or reads it yet, the owner must review its README decisions); `screen/1` has a proposed v1 fixture and validator too (checked against the site-model fixture; nothing produces or reads it yet).
Not done: the consumer repos do not yet run `check-consumer` in their CI; the field-by-field READMEs are short; no JSON Schema files yet (shape checks only).
