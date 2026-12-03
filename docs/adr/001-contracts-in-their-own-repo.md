# ADR-001: The shared data formats live in their own small repo
Status:   Accepted
Date:     2026-12-03
Deciders: P. Kadam

## Context
Three programs already exchange files: ProtoProbe writes a commissioning pack, the dashboard reads it, the edge agent and the HMI will read the same pack and the lease. Until now each repo kept its own copy of the golden fixture and a test said "must stay identical" (ProtoProbe CLAUDE.md rule 3). A fourth consumer (the on-prem HMI) makes copy-and-hope too fragile.

## Options
A. Keep copying fixtures between repos with a note in each CLAUDE.md — no new repo, depends on people remembering.
B. A small private repo that owns the fixtures and READMEs, pins them by hash, and can check every consumer's copy — one more repo to maintain.
C. Publish the formats as a package that each repo installs — strongest, but needs a registry and a release step we do not have.

## Decision
B. It gives one place to read and a command that says whether the copies match, with no registry. If a fifth consumer or an outside integrator appears, revisit C.

## Consequences
+ One documented place per format; a change cannot happen by accident (pins) or in one repo only (the consumer check).
+ A new consumer reads one README instead of three codebases.
- One more repo, and the other repos must still keep their own copy of each fixture for their tests, so a change is done in several PRs.
- The consumer check is run by hand until each repo's CI runs it; until then a drift is found late.
- `agent-config/1` and `agent-api/0` are not moved yet, so the picture is incomplete.

## Revisit when
A fifth consumer or an outside integrator needs the formats, or the same drift happens twice.
