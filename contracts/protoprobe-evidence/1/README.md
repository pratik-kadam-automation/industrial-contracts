# protoprobe-evidence/1

The redacted evidence file for the dashboard's AI review: aliased tags (T001..), no names, IPs, e-mails or URLs.

- **Made by:** ProtoProbe (`evidence.py`)
- **Read by:** the dashboard backend (`validateEvidence`, the AI review)
- **Sample (`fixture.json`):** synthetic tags. It is the golden file: each repo's tests read an identical copy (`consumers.json`).
- **Rules:** do not edit `fixture.json` here without re-pinning and changing every consumer in the same round (`docs/HOW-TO-CHANGE.md`). A breaking change is a new version folder.
- **Field meanings:** see the producer's code and docs for now; filling this section field by field is open work.
