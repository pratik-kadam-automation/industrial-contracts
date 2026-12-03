# Changelog (newest first)

## 2026-12-03 — site-model/1: proposed v1 (fixture, README, validator)
- New contract `site-model/1`: one document for a whole site: assets (ISA-95 levels), devices, machines with tags, OEE mapping, revision, provenance. Built from the fields of `commissioning-pack/1` and the roles of ProtoProbe. `scripts/siteModel.js` checks structure, unique ids, that every reference resolves, that no field is named like a secret and that nothing can be written. No consumer copies it yet (`consumers.json` entry is empty). The old draft page for it is removed; `screen/1` stays a draft.
- Owner still has to: review the decisions in `contracts/site-model/1/README.md` ("Decisions made in this proposal"). Roll back: revert the PR.

## 2026-12-03 — repo created
- Four contracts with fixtures taken from ProtoProbe and industrial-backend (all eight copies compared: identical), pins, consumer check, CI. `site-model/1` and `screen/1` are drafts only. Roll back: delete the repo (nothing depends on it yet).
