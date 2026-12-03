# commissioning-pack/1

What an engineer found and confirmed on site.

- **Made by:** ProtoProbe (`commissioning.py`)
- **Read by:** the dashboard's Commissioning page (`industrial-backend`), the HMI
- **Sample (`fixture.json`):** synthetic client `acme`, gateway `GW_ACME_001_000001`. It is the golden file: each repo's tests read an identical copy (`consumers.json`).
- **Rules:** do not edit `fixture.json` here without re-pinning and changing every consumer in the same round (`docs/HOW-TO-CHANGE.md`). A breaking change is a new version folder.
- **Field meanings:** see the producer's code and docs for now; filling this section field by field is open work.
