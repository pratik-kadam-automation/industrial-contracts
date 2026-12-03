# plc-catalog/1

The PLC types we support: key, label, driver, protocol name used in the pack, Python packages a deployment must install, default port, address areas.

- **Made by:** ProtoProbe (`plc_catalog.export_contract()`)
- **Read by:** the dashboard backend (chooses the communication package for a PLC), the HMI
- **Sample (`fixture.json`):** no customer data. It is the golden file: each repo's tests read an identical copy (`consumers.json`).
- **Rules:** do not edit `fixture.json` here without re-pinning and changing every consumer in the same round (`docs/HOW-TO-CHANGE.md`). A breaking change is a new version folder.
- **Field meanings:** see the producer's code and docs for now; filling this section field by field is open work.
